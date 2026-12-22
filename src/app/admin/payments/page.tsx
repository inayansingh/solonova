import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  AdminPaymentsManager,
  type AdminPaymentOrderRow,
  type AdminPayoutRow,
} from "@/components/admin/payments-manager";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import { getActiveCommissionConfig } from "@/app/actions/payments";
import { getPaymentGatewayStatus } from "@/services/payments/razorpay";

export const metadata: Metadata = {
  title: "Admin Payments & Commissions",
  description: "Manage SoloNova platform commissions, payment orders, and creator payouts.",
};

export default async function AdminPaymentsPage() {
  const profile = await requireRole(["admin"]);
  const supabase = await createClient();
  const config = await getActiveCommissionConfig();
  const gateway = getPaymentGatewayStatus();

  const [{ data: orders }, { data: payouts }] = await Promise.all([
    supabase
      .from("payment_orders")
      .select("id, gross_amount_inr, platform_commission_inr, business_total_inr, creator_net_inr, status, provider_order_id, invoice_number, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("payout_requests")
      .select("id, creator_user_id, amount_inr, destination_type, destination_masked, status, provider_payout_id, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return (
    <AppShell
      role={profile.role}
      email={profile.email}
      title="Payments & Commission Management"
      subtitle="Platform revenue configuration, transaction ledger, and creator settlements"
      navItems={[
        { label: "Overview", href: "/admin" },
        { label: "Verification Queues", href: "/admin/verifications" },
        { label: "Users", href: "/admin/users" },
        { label: "Campaigns", href: "/admin/campaigns" },
        { label: "Payments", href: "/admin/payments" },
        { label: "Settings & Audit", href: "/admin/settings" },
      ]}
    >
      <div className="max-w-5xl">
        <AdminPaymentsManager
          config={config}
          orders={(orders ?? []) as AdminPaymentOrderRow[]}
          payouts={(payouts ?? []) as AdminPayoutRow[]}
          gatewayConfigured={gateway.isConfigured}
          gatewayMessage={gateway.statusMessage}
        />
      </div>
    </AppShell>
  );
}
