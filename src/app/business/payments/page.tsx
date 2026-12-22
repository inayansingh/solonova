import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  BusinessPaymentsPanel,
  type BusinessCollaborationPaymentItem,
} from "@/components/payments/business-payments-panel";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import { getActiveCommissionConfig } from "@/app/actions/payments";
import { calculateCommissionBreakdown } from "@/services/payments/commission-engine";
import { getPaymentGatewayStatus } from "@/services/payments/razorpay";

export const metadata: Metadata = {
  title: "Business Payments & Invoices",
  description: "Manage campaign payments, platform fees, and invoices on SoloNova.",
};

export default async function BusinessPaymentsPage() {
  const profile = await requireRole(["business", "admin"]);
  const supabase = await createClient();
  const config = await getActiveCommissionConfig();
  const gateway = getPaymentGatewayStatus();

  const [{ data: collabs }, { data: orders }] = await Promise.all([
    supabase
      .from("campaign_collaborations")
      .select("id, campaign_id, agreed_price, deliverable_status")
      .eq("business_user_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("payment_orders")
      .select("collaboration_id, status, invoice_number")
      .eq("business_user_id", profile.id),
  ]);

  const campaignIds = (collabs ?? []).map((c) => c.campaign_id);
  const { data: campaigns } =
    campaignIds.length > 0
      ? await supabase.from("campaigns").select("id, title").in("id", campaignIds)
      : { data: [] };

  const campaignMap = new Map((campaigns ?? []).map((c) => [c.id, c.title]));
  const orderMap = new Map(
    (orders ?? []).map((o) => [o.collaboration_id, o]),
  );

  const items: BusinessCollaborationPaymentItem[] = (collabs ?? [])
    .filter((c) => (c.agreed_price ?? 0) > 0)
    .map((c) => {
      const breakdown = calculateCommissionBreakdown(c.agreed_price ?? 0, config);
      const order = orderMap.get(c.id);
      return {
        collaborationId: c.id,
        campaignTitle: campaignMap.get(c.campaign_id) ?? "Campaign Collaboration",
        agreedPrice: c.agreed_price ?? 0,
        deliverableStatus: c.deliverable_status ?? "not_started",
        businessFeeInr: breakdown.businessFeeInr,
        gstOnFeeInr: breakdown.gstOnPlatformFeeInr,
        businessTotalInr: breakdown.businessTotalPayableInr,
        orderStatus: order?.status ?? null,
        invoiceNumber: order?.invoice_number ?? null,
      };
    });

  return (
    <AppShell
      role={profile.role}
      email={profile.email}
      title="Payments & Invoices"
      subtitle="Campaign funding, transparent platform fees, and transaction records"
      navItems={[
        { label: "Dashboard", href: "/business" },
        { label: "Campaigns", href: "/campaigns" },
        { label: "Collaborations", href: "/collaborations" },
        { label: "Notifications", href: "/notifications" },
      ]}
    >
      <div className="max-w-5xl">
        <BusinessPaymentsPanel
          items={items}
          isGatewayConfigured={gateway.isConfigured}
          isLiveApproved={config.isLivePaymentsApproved}
          gatewayMessage={gateway.statusMessage}
        />
      </div>
    </AppShell>
  );
}
