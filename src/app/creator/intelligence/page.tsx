import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  CreatorIntelligenceManager,
  type CollaborationRow,
  type IntelligenceSummaryRow,
  type SocialAccountRow,
  type SocialMetricsRow,
} from "@/components/creator/intelligence-manager";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import { getSocialDataProviderStatus } from "@/services/social";

export const metadata: Metadata = {
  title: "Creator Social & Intelligence",
  description:
    "Manage connected social accounts, source-attributed metrics, and SoloNova creator intelligence.",
};

export default async function CreatorIntelligencePage() {
  const profile = await requireRole(["creator", "admin"]);
  const supabase = await createClient();
  const providerStatus = getSocialDataProviderStatus();

  const [
    { data: accounts },
    { data: metrics },
    { data: intelligence },
    { data: collaborations },
  ] = await Promise.all([
    supabase
      .from("creator_social_accounts")
      .select(
        "id, platform, username, profile_url, connection_status, data_source, metrics_connected, last_synced_at",
      )
      .eq("user_id", profile.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("creator_social_metrics")
      .select("*")
      .eq("user_id", profile.id)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("creator_intelligence_summaries")
      .select("*")
      .eq("user_id", profile.id)
      .maybeSingle(),
    supabase
      .from("creator_collaborations")
      .select(
        "id, brand_name, campaign_title, deliverable_type, collaboration_year, outcome_summary, proof_url, is_platform_verified",
      )
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <AppShell
      role={profile.role}
      email={profile.email}
      title="Social &amp; Intelligence Profile"
      subtitle="Source-attributed social metrics, data completeness, and performance intelligence."
      navItems={[
        { label: "Dashboard", href: "/creator" },
        { label: "Onboarding & Verification", href: "/creator/onboarding" },
        { label: "Social & Intelligence", href: "/creator/intelligence" },
        { label: "Public Profile", href: `/creators/${profile.id}` },
        { label: "Account Settings", href: "/account" },
      ]}
    >
      <CreatorIntelligenceManager
        userId={profile.id}
        providerStatus={providerStatus}
        accounts={(accounts ?? []) as SocialAccountRow[]}
        primaryMetrics={(metrics as SocialMetricsRow | null) ?? null}
        intelligence={
          (intelligence as IntelligenceSummaryRow | null) ?? null
        }
        collaborations={(collaborations ?? []) as CollaborationRow[]}
      />
    </AppShell>
  );
}
