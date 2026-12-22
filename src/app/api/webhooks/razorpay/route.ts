import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { verifyRazorpayWebhookSignature } from "@/services/payments/razorpay";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (!process.env.RAZORPAY_WEBHOOK_SECRET?.trim()) {
    return NextResponse.json(
      {
        accepted: false,
        error: "RAZORPAY_WEBHOOK_SECRET is not configured.",
      },
      { status: 503 },
    );
  }

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { accepted: false, error: "Invalid webhook signature." },
      { status: 401 },
    );
  }

  let event: {
    event?: string;
    payload?: {
      payment?: { entity?: { id?: string; order_id?: string } };
      order?: { entity?: { id?: string } };
    };
  };

  try {
    event = JSON.parse(rawBody) as typeof event;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json(
      { error: "Supabase service role key not configured." },
      { status: 500 },
    );
  }

  const adminClient = createSupabaseAdmin(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const paymentEntity = event.payload?.payment?.entity;
  const orderId =
    paymentEntity?.order_id ?? event.payload?.order?.entity?.id ?? null;
  const paymentId = paymentEntity?.id ?? null;

  if (!orderId) {
    return NextResponse.json({ accepted: true, ignored: "No order_id" });
  }

  if (event.event === "payment.captured" || event.event === "order.paid") {
    const invoiceNumber = `SN-${Date.now().toString(36).toUpperCase()}`;
    const { data: orderRow } = await adminClient
      .from("payment_orders")
      .update({
        status: "paid",
        provider_payment_id: paymentId,
        invoice_number: invoiceNumber,
        paid_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("provider_order_id", orderId)
      .eq("status", "pending_payment")
      .select("id, business_user_id, creator_user_id, gross_amount_inr")
      .maybeSingle();

    if (orderRow) {
      await adminClient.from("notifications").insert([
        {
          user_id: orderRow.business_user_id,
          title: "Campaign Payment Confirmed",
          message: `Payment of ₹${orderRow.gross_amount_inr} (plus applicable fees) confirmed. Invoice ${invoiceNumber} generated.`,
          category: "payment",
        },
        {
          user_id: orderRow.creator_user_id,
          title: "Collaboration Funded",
          message: `Business payment for your collaboration has been confirmed. Payout becomes eligible upon deliverable approval.`,
          category: "payment",
        },
      ]);
    }
  } else if (event.event === "payment.failed") {
    await adminClient
      .from("payment_orders")
      .update({
        status: "failed",
        provider_payment_id: paymentId,
        updated_at: new Date().toISOString(),
      })
      .eq("provider_order_id", orderId)
      .eq("status", "pending_payment");
  }

  return NextResponse.json({ accepted: true, event: event.event ?? "unknown" });
}
