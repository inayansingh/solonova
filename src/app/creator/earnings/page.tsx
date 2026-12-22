import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  CreatorEarningsPanel,
  type CreatorOrderRow,
} from "@/components/payments/creator-earnings-panel";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import { getActiveCommissionConfig } from "@/app/actions/payments";

export const metadata: Metadata = {
  title: "Creator Earnings & Payouts",
  description: "Track your SoloNova campaign earnings, commission deductions, and payout requests.",
};

export default async function CreatorEarningsPage() {
  const profile = await requireRole(["creator", "admin"]);
  const supabase = await createClient();
  const config = await getActiveCommissionConfig();

  const [{ data: orders }, { data: payouts }] = await Promise.all([
    supabase
      .from("payment_orders")
      .select("id, collaboration_id, campaign_id, gross_amount_inr, creator_deduction_inr, tds_amount_inr, creator_net_inr, status, invoice_number, paid_at, created_at")
      .eq("creator_user_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("payout_requests")
      .select("payment_order_id, status")
      .eq("creator_user_id", profile.id),
  ]);

  const payoutByOrder = new Map<string, string>();
  for (const p of payouts ?? []) {
    payoutByOrder.set(p.payment_order_id, p.status);
  }

  const collabIds = (orders ?? []).map((o) => o.collaboration_id);
  const campaignIds = (orders ?? []).map((o) => o.campaign_id);

  const [{ data: collabs }, { data: campaigns }] = await Promise.all([
    collabIds.length > 0
      ? supabase
          .from("campaign_collaborations")
          .select("id, deliverable_status")
          .in("id", collabIds)
      : Promise.resolve({ data: [] }),
    campaignIds.length > 0
      ? supabase.from("campaigns").select("id, title").in("id", campaignIds)
      : Promise.resolve({ data: [] }),
  ]);

  const collabMap = new Map((collabs ?? []).map((c) => [c.id, c.deliverable_status]));
  const campaignMap = new Map((campaigns ?? []).map((c) => [c.id, c.title]));

  const rows: CreatorOrderRow[] = (orders ?? []).map((o) => ({
    ...o,
    deliverable_status: collabMap.get(o.collaboration_id) ?? "not_started",
    campaign_title: campaignMap.get(o.campaign_id) ?? "Campaign Collaboration",
    payout_status: payoutByOrder.get(o.id) ?? null,
  }));

  return (
    <AppShell
      role={profile.role}
      email={profile.email}
      title="Earnings & Payouts"
      subtitle="Transparent commission breakdown and payout eligibility"
      navItems={[
        { label: "Dashboard", href: "/creator" },
        { label: "Campaigns", href: "/campaigns" },
        { label: "Collaborations", href: "/collaborations" },
        { label: "Notifications", href: "/notifications" },
      ]}
    >
      <div className="max-w-5xl">
        <CreatorEarningsPanel
          orders={rows}
          minPayoutInr={config.minPayoutInr}
          creatorCommissionPct={config.creatorCommissionPct}
        />
      </div>
    </AppShell>
  );
}
