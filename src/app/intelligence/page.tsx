import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  SoloNovaIntelligenceHub,
  type AnalyticsSnapshot,
} from "@/components/intelligence/intelligence-hub";
import type { MatchedCreatorCard } from "@/app/actions/intelligence";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedProfile } from "@/lib/supabase/auth";
import { getAiServiceStatus } from "@/services/ai";
import { generateBusinessGrowthInsights } from "@/services/intelligence/assistants";

export const metadata: Metadata = {
  title: "SoloNova Intelligence",
  description:
    "Unified SoloNova Intelligence Hub for Influencer Intelligence, Pricing, Campaign Strategy, Discovery, Content, and Analytics.",
};

export default async function SoloNovaIntelligencePage() {
  const viewer = await requireAuthenticatedProfile();
  const supabase = await createClient();
  const aiStatus = getAiServiceStatus();

  const [
    { count: creatorCount },
    { data: creatorRows },
    { data: metricsRows },
    { data: intelRows },
    { data: campaigns },
    { data: applications },
    { data: collaborations },
  ] = await Promise.all([
    supabase
      .from("creator_profiles")
      .select("id", { count: "exact", head: true })
      .eq("onboarding_completed", true)
      .eq("profile_visibility", "public"),
    supabase
      .from("creator_profiles")
      .select(
        "user_id, display_name, primary_category, main_niche, city, state, primary_platforms",
      )
      .eq("onboarding_completed", true)
      .eq("profile_visibility", "public")
      .order("updated_at", { ascending: false })
      .limit(6),
    supabase
      .from("creator_social_metrics")
      .select("user_id, followers_count, engagement_rate"),
    supabase
      .from("creator_intelligence_summaries")
      .select("user_id, data_completeness_score"),
    supabase.from("campaigns").select("id, status"),
    supabase.from("campaign_applications").select("id"),
    supabase
      .from("campaign_collaborations")
      .select("id, status, deliverable_status, agreed_price"),
  ]);

  const metricsMap = new Map<
    string,
    { followers: number | null; er: number | null }
  >();
  for (const m of metricsRows ?? []) {
    metricsMap.set(m.user_id, {
      followers: m.followers_count,
      er: m.engagement_rate !== null ? Number(m.engagement_rate) : null,
    });
  }

  const intelMap = new Map<string, number>();
  for (const i of intelRows ?? []) {
    intelMap.set(i.user_id, i.data_completeness_score);
  }

  const recentCreators: MatchedCreatorCard[] = (creatorRows ?? []).map((p) => ({
    userId: p.user_id,
    displayName: p.display_name || "Creator",
    primaryCategory: p.primary_category || "General",
    mainNiche: p.main_niche || "",
    city: p.city || "",
    state: p.state || "",
    primaryPlatforms: p.primary_platforms ?? ["Instagram"],
    dataCompletenessScore: intelMap.get(p.user_id) ?? null,
    followersCount: metricsMap.get(p.user_id)?.followers ?? null,
    engagementRate: metricsMap.get(p.user_id)?.er ?? null,
  }));

  const statusCountsMap = new Map<string, number>();
  let completedCollabs = 0;
  let activeCollabs = 0;
  let totalCommittedBudgetInr = 0;

  for (const col of collaborations ?? []) {
    const st = col.deliverable_status || "not_started";
    statusCountsMap.set(st, (statusCountsMap.get(st) ?? 0) + 1);
    if (col.status === "completed") completedCollabs += 1;
    else if (col.status === "active" || col.status === "in_review") {
      activeCollabs += 1;
    }
    totalCommittedBudgetInr += Number(col.agreed_price || 0);
  }

  const totalCampaigns = (campaigns ?? []).length;
  const publishedCampaigns = (campaigns ?? []).filter(
    (c) => c.status === "published",
  ).length;
  const totalApplications = (applications ?? []).length;

  const analytics: AnalyticsSnapshot = {
    totalCampaigns,
    publishedCampaigns,
    totalApplications,
    activeCollaborations: activeCollabs,
    completedCollaborations: completedCollabs,
    totalCommittedBudgetInr,
    deliverableStatusCounts: Array.from(statusCountsMap.entries()).map(
      ([status, count]) => ({ status, count }),
    ),
    growthInsights: generateBusinessGrowthInsights({
      totalCampaigns,
      publishedCampaigns,
      totalApplications,
      activeCollaborations: activeCollabs,
      completedCollaborations: completedCollabs,
      totalCommittedBudgetInr,
    }),
  };

  const navItems =
    viewer.role === "business"
      ? [
          { label: "Dashboard", href: "/business" },
          { label: "SoloNova Intelligence", href: "/intelligence" },
          { label: "Campaigns", href: "/campaigns" },
          { label: "Collaborations", href: "/collaborations" },
          { label: "Pricing Estimator", href: "/pricing" },
        ]
      : viewer.role === "creator"
        ? [
            { label: "Dashboard", href: "/creator" },
            { label: "SoloNova Intelligence", href: "/intelligence" },
            { label: "Social & Intelligence", href: "/creator/intelligence" },
            { label: "Campaigns", href: "/campaigns" },
            { label: "Pricing Estimator", href: "/pricing" },
          ]
        : [
            { label: "Admin Overview", href: "/admin" },
            { label: "SoloNova Intelligence", href: "/intelligence" },
            { label: "Verification Queues", href: "/admin/verifications" },
          ];

  return (
    <AppShell
      role={viewer.role}
      email={viewer.email}
      title="SoloNova Intelligence"
      subtitle="Connected influencer, pricing, strategy, discovery, content, and campaign analytics."
      navItems={navItems}
    >
      <SoloNovaIntelligenceHub
        aiStatus={aiStatus}
        viewerRole={viewer.role ?? "user"}
        creatorCount={creatorCount ?? 0}
        recentCreators={recentCreators}
        analytics={analytics}
      />
    </AppShell>
  );
}
