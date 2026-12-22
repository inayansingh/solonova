"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedProfile, requireRole } from "@/lib/supabase/auth";
import {
  calculateCommissionBreakdown,
  DEFAULT_ILLUSTRATIVE_COMMISSION_CONFIG,
  type CommissionConfig,
} from "@/services/payments/commission-engine";
import {
  createRazorpayOrder,
  getPaymentGatewayStatus,
} from "@/services/payments/razorpay";

export async function getActiveCommissionConfig(): Promise<CommissionConfig> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("commission_configs")
    .select("*")
    .eq("config_name", "default")
    .maybeSingle();

  if (!data) {
    return DEFAULT_ILLUSTRATIVE_COMMISSION_CONFIG;
  }

  return {
    businessFeePct: Number(data.business_fee_pct ?? 5),
    creatorCommissionPct: Number(data.creator_commission_pct ?? 10),
    fixedPlatformFeeInr: Number(data.fixed_platform_fee_inr ?? 0),
    minPayoutInr: Number(data.min_payout_inr ?? 500),
    gstRatePct: Number(data.gst_rate_pct ?? 18),
    tdsRatePct: Number(data.tds_rate_pct ?? 0),
    isLivePaymentsApproved: Boolean(data.is_live_payments_approved),
  };
}

export async function initiateCollaborationPaymentAction(
  collaborationId: string,
): Promise<{
  ok: boolean;
  error?: string;
  orderId?: string;
  providerOrderId?: string;
  amountInr?: number;
}> {
  const profile = await requireRole(["business", "admin"]);
  const supabase = await createClient();

  const { data: collab } = await supabase
    .from("campaign_collaborations")
    .select("id, campaign_id, business_user_id, creator_user_id, agreed_price")
    .eq("id", collaborationId)
    .maybeSingle();

  if (!collab) {
    return { ok: false, error: "Collaboration not found." };
  }

  if (profile.role !== "admin" && collab.business_user_id !== profile.id) {
    return { ok: false, error: "Only the campaign owner can initiate payment." };
  }

  if (!collab.agreed_price || collab.agreed_price <= 0) {
    return {
      ok: false,
      error: "Collaboration does not have a valid agreed compensation amount.",
    };
  }

  const config = await getActiveCommissionConfig();
  if (!config.isLivePaymentsApproved) {
    return {
      ok: false,
      error:
        "Live payment collection is awaiting owner commercial approval in Admin → Payments.",
    };
  }

  const gateway = getPaymentGatewayStatus();
  if (!gateway.isConfigured) {
    return { ok: false, error: gateway.statusMessage };
  }

  const breakdown = calculateCommissionBreakdown(collab.agreed_price, config);
  const rzOrder = await createRazorpayOrder({
    amountInr: breakdown.businessTotalPayableInr,
    receipt: `collab_${collab.id.slice(0, 24)}`,
    notes: {
      collaborationId: collab.id,
      campaignId: collab.campaign_id,
    },
  });

  if (!rzOrder.ok) {
    return { ok: false, error: rzOrder.error };
  }

  const { data: inserted, error } = await supabase
    .from("payment_orders")
    .insert({
      collaboration_id: collab.id,
      campaign_id: collab.campaign_id,
      business_user_id: collab.business_user_id,
      creator_user_id: collab.creator_user_id,
      gross_amount_inr: breakdown.grossAmountInr,
      business_fee_inr: breakdown.businessFeeInr,
      creator_deduction_inr: breakdown.creatorDeductionInr,
      fixed_fee_inr: breakdown.fixedPlatformFeeInr,
      platform_commission_inr: breakdown.totalPlatformCommissionInr,
      gst_amount_inr: breakdown.gstOnPlatformFeeInr,
      tds_amount_inr: breakdown.tdsAmountInr,
      business_total_inr: breakdown.businessTotalPayableInr,
      creator_net_inr: breakdown.creatorNetPayoutInr,
      provider: "razorpay",
      provider_order_id: rzOrder.orderId,
      status: "pending_payment",
    })
    .select("id")
    .single();

  if (error || !inserted) {
    return { ok: false, error: "Unable to record payment order." };
  }

  revalidatePath(`/collaborations/${collaborationId}`);
  revalidatePath("/business/payments");
  return {
    ok: true,
    orderId: inserted.id,
    providerOrderId: rzOrder.orderId,
    amountInr: breakdown.businessTotalPayableInr,
  };
}

const payoutRequestSchema = z.object({
  paymentOrderId: z.string().uuid(),
  destinationType: z.enum(["upi", "bank_transfer"]),
  destinationMasked: z.string().trim().min(4).max(80),
});

export async function requestCreatorPayoutAction(input: {
  paymentOrderId: string;
  destinationType: "upi" | "bank_transfer";
  destinationMasked: string;
}): Promise<{ ok: boolean; error?: string }> {
  const profile = await requireRole(["creator", "admin"]);
  const parsed = payoutRequestSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please provide valid payout destination details." };
  }

  const supabase = await createClient();
  const config = await getActiveCommissionConfig();

  const { data: order } = await supabase
    .from("payment_orders")
    .select("id, creator_user_id, collaboration_id, creator_net_inr, status")
    .eq("id", parsed.data.paymentOrderId)
    .maybeSingle();

  if (!order) {
    return { ok: false, error: "Payment order not found." };
  }
  if (profile.role !== "admin" && order.creator_user_id !== profile.id) {
    return { ok: false, error: "Access denied for this payment order." };
  }
  if (order.status !== "paid") {
    return {
      ok: false,
      error: "Payout can only be requested after business payment is confirmed.",
    };
  }
  if (order.creator_net_inr < config.minPayoutInr) {
    return {
      ok: false,
      error: `Minimum payout threshold is ₹${config.minPayoutInr}.`,
    };
  }

  const { data: collab } = await supabase
    .from("campaign_collaborations")
    .select("deliverable_status")
    .eq("id", order.collaboration_id)
    .maybeSingle();

  if (
    !collab ||
    !["approved", "published", "completed"].includes(collab.deliverable_status)
  ) {
    return {
      ok: false,
      error:
        "Deliverables must be approved by the business before requesting payout.",
    };
  }

  const { error } = await supabase.from("payout_requests").insert({
    creator_user_id: order.creator_user_id,
    payment_order_id: order.id,
    amount_inr: order.creator_net_inr,
    destination_type: parsed.data.destinationType,
    destination_masked: parsed.data.destinationMasked,
    status: "requested",
  });

  if (error) {
    return {
      ok: false,
      error: "A payout request already exists or could not be created.",
    };
  }

  revalidatePath("/creator/earnings");
  revalidatePath("/admin/payments");
  return { ok: true };
}

const refundRequestSchema = z.object({
  paymentOrderId: z.string().uuid(),
  reason: z.string().trim().min(10).max(500),
});

export async function requestRefundAction(input: {
  paymentOrderId: string;
  reason: string;
}): Promise<{ ok: boolean; error?: string }> {
  const profile = await requireAuthenticatedProfile();
  const parsed = refundRequestSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please provide a clear refund reason (at least 10 characters)." };
  }

  const supabase = await createClient();
  const { data: order } = await supabase
    .from("payment_orders")
    .select("id, business_user_id, business_total_inr, status")
    .eq("id", parsed.data.paymentOrderId)
    .maybeSingle();

  if (!order || (order.business_user_id !== profile.id && profile.role !== "admin")) {
    return { ok: false, error: "Payment order not found." };
  }
  if (order.status !== "paid") {
    return { ok: false, error: "Only paid orders can be requested for refund." };
  }

  const { error } = await supabase.from("refund_requests").insert({
    payment_order_id: order.id,
    requested_by: profile.id,
    amount_inr: order.business_total_inr,
    reason: parsed.data.reason,
    status: "requested",
  });

  if (error) {
    return { ok: false, error: "Unable to submit refund request." };
  }

  revalidatePath("/business/payments");
  revalidatePath("/admin/payments");
  return { ok: true };
}

const commissionUpdateSchema = z.object({
  businessFeePct: z.number().min(0).max(50),
  creatorCommissionPct: z.number().min(0).max(50),
  fixedPlatformFeeInr: z.number().int().min(0).max(100000),
  minPayoutInr: z.number().int().min(100).max(50000),
  gstRatePct: z.number().min(0).max(28),
  tdsRatePct: z.number().min(0).max(30),
  isLivePaymentsApproved: z.boolean(),
  notes: z.string().max(500).optional(),
});

export async function adminUpdateCommissionConfigAction(
  input: z.infer<typeof commissionUpdateSchema>,
): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireRole(["admin"]);
  const parsed = commissionUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid commission configuration values." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("commission_configs")
    .update({
      business_fee_pct: parsed.data.businessFeePct,
      creator_commission_pct: parsed.data.creatorCommissionPct,
      fixed_platform_fee_inr: parsed.data.fixedPlatformFeeInr,
      min_payout_inr: parsed.data.minPayoutInr,
      gst_rate_pct: parsed.data.gstRatePct,
      tds_rate_pct: parsed.data.tdsRatePct,
      is_live_payments_approved: parsed.data.isLivePaymentsApproved,
      notes: parsed.data.notes ?? null,
      updated_by: admin.id,
      updated_at: new Date().toISOString(),
    })
    .eq("config_name", "default");

  if (error) {
    return { ok: false, error: "Could not update commission configuration." };
  }

  await supabase.from("admin_audit_logs").insert({
    actor_admin_id: admin.id,
    action_type: "commission_config_updated",
    target_entity: "commission_configs",
    target_id: "default",
    summary: `Updated commission: Business ${parsed.data.businessFeePct}%, Creator ${parsed.data.creatorCommissionPct}%, Live Approved=${parsed.data.isLivePaymentsApproved}`,
    metadata: parsed.data,
  });

  revalidatePath("/admin/payments");
  return { ok: true };
}

export async function adminProcessPayoutAction(input: {
  payoutId: string;
  status: "processing" | "settled" | "rejected";
  providerPayoutId?: string;
  adminNotes?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireRole(["admin"]);
  const supabase = await createClient();

  const { data: updated, error } = await supabase
    .from("payout_requests")
    .update({
      status: input.status,
      provider_payout_id: input.providerPayoutId?.trim() || null,
      admin_notes: input.adminNotes?.trim() || null,
      processed_by: admin.id,
      processed_at: new Date().toISOString(),
    })
    .eq("id", input.payoutId)
    .select("id, creator_user_id, amount_inr")
    .maybeSingle();

  if (error || !updated) {
    return { ok: false, error: "Could not update payout request." };
  }

  await supabase.from("admin_audit_logs").insert({
    actor_admin_id: admin.id,
    action_type: `payout_${input.status}`,
    target_entity: "payout_requests",
    target_id: updated.id,
    summary: `Marked creator payout of ₹${updated.amount_inr} as ${input.status}`,
    metadata: { providerPayoutId: input.providerPayoutId ?? null },
  });

  await supabase.from("notifications").insert({
    user_id: updated.creator_user_id,
    title: `Payout ${input.status.charAt(0).toUpperCase() + input.status.slice(1)}`,
    message: `Your payout request of ₹${updated.amount_inr} is now ${input.status}.`,
    category: "payout",
  });

  revalidatePath("/admin/payments");
  revalidatePath("/creator/earnings");
  return { ok: true };
}
