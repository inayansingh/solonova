"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import {
  collaborationEntrySchema,
  socialAccountSchema,
  socialMetricsSchema,
} from "@/lib/validation/social";
import { analyzeCreatorIntelligence } from "@/services/intelligence/creator-intelligence";
import { DATA_SOURCE_LABELS, type SocialDataSource } from "@/services/social";

export interface IntelligenceActionResult {
  error?: string;
  success?: string;
}

async function getOrCreateCreatorProfileId(userId: string): Promise<string> {
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("creator_profiles")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  if (existing) return existing.id;

  const { data: created, error } = await supabase
    .from("creator_profiles")
    .insert({ user_id: userId, onboarding_step: 1 })
    .select("id")
    .single();

  if (error) throw new Error(error.message);
  return created.id;
}

async function recomputeAndSaveIntelligence(
  userId: string,
  creatorProfileId: string,
) {
  const supabase = await createClient();

  const [
    { data: metrics },
    { count: portfolioCount },
    { count: collabCount },
  ] = await Promise.all([
    supabase
      .from("creator_social_metrics")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("creator_portfolios")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    supabase
      .from("creator_collaborations")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
  ]);

  const dataSource = (metrics?.data_source ??
    "creator_submitted") as SocialDataSource;

  const analysis = analyzeCreatorIntelligence({
    dataSource,
    followersCount: metrics?.followers_count ?? null,
    avgReelViews: metrics?.avg_reel_views ?? null,
    avgStoryViews: metrics?.avg_story_views ?? null,
    avgPostReach: metrics?.avg_post_reach ?? null,
    avgLikes: metrics?.avg_likes ?? null,
    avgComments: metrics?.avg_comments ?? null,
    avgShares: metrics?.avg_shares ?? null,
    avgSaves: metrics?.avg_saves ?? null,
    engagementRate:
      metrics?.engagement_rate !== null &&
      metrics?.engagement_rate !== undefined
        ? Number(metrics.engagement_rate)
        : null,
    postsPerWeek:
      metrics?.posts_per_week !== null && metrics?.posts_per_week !== undefined
        ? Number(metrics.posts_per_week)
        : null,
    topAudienceLocations: metrics?.top_audience_locations ?? [],
    audienceAgeSummary: metrics?.audience_age_summary ?? null,
    audienceGenderSummary: metrics?.audience_gender_summary ?? null,
    evidenceUrl: metrics?.evidence_url ?? null,
    hasPortfolioItems: (portfolioCount ?? 0) > 0,
    hasCollaborations: (collabCount ?? 0) > 0,
  });

  await supabase.from("creator_intelligence_summaries").upsert(
    {
      creator_profile_id: creatorProfileId,
      user_id: userId,
      performance_summary: analysis.performanceSummary,
      engagement_tier: analysis.engagementTier,
      content_consistency_label: analysis.contentConsistencyLabel,
      data_completeness_score: analysis.dataCompletenessScore,
      confidence_level: analysis.confidenceLevel,
      primary_data_source: dataSource,
      risk_indicators: analysis.riskIndicators,
      methodology_notes: analysis.methodologyNotes,
      calculated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
}

export async function upsertSocialAccountAction(input: {
  platform: "instagram" | "youtube" | "linkedin" | "x" | "other";
  username: string;
  profileUrl: string;
}): Promise<IntelligenceActionResult> {
  const profile = await requireRole(["creator", "admin"]);
  const parsed = socialAccountSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid social account" };
  }

  const supabase = await createClient();
  const creatorProfileId = await getOrCreateCreatorProfileId(profile.id);

  const { error } = await supabase.from("creator_social_accounts").upsert(
    {
      creator_profile_id: creatorProfileId,
      user_id: profile.id,
      platform: parsed.data.platform,
      username: parsed.data.username,
      profile_url: parsed.data.profileUrl,
      connection_status: "submitted",
      data_source: "creator_submitted",
    },
    { onConflict: "user_id,platform" },
  );

  if (error) return { error: error.message };

  revalidatePath("/creator/intelligence");
  revalidatePath("/creator");
  revalidatePath(`/creators/${profile.id}`);
  return { success: `${parsed.data.platform.toUpperCase()} profile saved.` };
}

export async function saveSocialMetricsAction(input: {
  platform: "instagram" | "youtube" | "linkedin" | "x" | "other";
  dataSource:
    | "creator_submitted"
    | "media_kit"
    | "official_api"
    | "authorised_third_party";
  followersCount?: number | string | null;
  avgReelViews?: number | string | null;
  avgStoryViews?: number | string | null;
  avgPostReach?: number | string | null;
  avgLikes?: number | string | null;
  avgComments?: number | string | null;
  avgShares?: number | string | null;
  avgSaves?: number | string | null;
  engagementRate?: number | string | null;
  postsPerWeek?: number | string | null;
  topAudienceLocations?: string;
  audienceAgeSummary?: string;
  audienceGenderSummary?: string;
  evidenceUrl?: string;
}): Promise<IntelligenceActionResult> {
  const profile = await requireRole(["creator", "admin"]);
  const parsed = socialMetricsSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid metrics input" };
  }

  const supabase = await createClient();
  const creatorProfileId = await getOrCreateCreatorProfileId(profile.id);

  const { data: account } = await supabase
    .from("creator_social_accounts")
    .select("id")
    .eq("user_id", profile.id)
    .eq("platform", parsed.data.platform)
    .maybeSingle();

  const locations = (parsed.data.topAudienceLocations ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const computedEr =
    parsed.data.followersCount &&
    parsed.data.followersCount > 0 &&
    (parsed.data.avgLikes !== null && parsed.data.avgLikes !== undefined)
      ? Number(
          (
            (((parsed.data.avgLikes ?? 0) +
              (parsed.data.avgComments ?? 0) +
              (parsed.data.avgShares ?? 0) +
              (parsed.data.avgSaves ?? 0)) /
              parsed.data.followersCount) *
            100
          ).toFixed(2),
        )
      : (parsed.data.engagementRate ?? null);

  const sourceLabel =
    DATA_SOURCE_LABELS[parsed.data.dataSource]?.label ??
    "Creator-Submitted Analytics";

  const { error } = await supabase.from("creator_social_metrics").upsert(
    {
      creator_profile_id: creatorProfileId,
      user_id: profile.id,
      social_account_id: account?.id ?? null,
      platform: parsed.data.platform,
      data_source: parsed.data.dataSource,
      source_label: sourceLabel,
      followers_count: parsed.data.followersCount ?? null,
      avg_reel_views: parsed.data.avgReelViews ?? null,
      avg_story_views: parsed.data.avgStoryViews ?? null,
      avg_post_reach: parsed.data.avgPostReach ?? null,
      avg_likes: parsed.data.avgLikes ?? null,
      avg_comments: parsed.data.avgComments ?? null,
      avg_shares: parsed.data.avgShares ?? null,
      avg_saves: parsed.data.avgSaves ?? null,
      engagement_rate: computedEr,
      posts_per_week: parsed.data.postsPerWeek ?? null,
      top_audience_locations: locations,
      audience_age_summary: parsed.data.audienceAgeSummary || null,
      audience_gender_summary: parsed.data.audienceGenderSummary || null,
      evidence_url: parsed.data.evidenceUrl || null,
      recorded_at: new Date().toISOString(),
    },
    { onConflict: "user_id,platform" },
  );

  if (error) return { error: error.message };

  if (account?.id) {
    await supabase
      .from("creator_social_accounts")
      .update({
        metrics_connected: true,
        data_source: parsed.data.dataSource,
        last_synced_at: new Date().toISOString(),
      })
      .eq("id", account.id);
  }

  await recomputeAndSaveIntelligence(profile.id, creatorProfileId);

  revalidatePath("/creator/intelligence");
  revalidatePath("/creator");
  revalidatePath(`/creators/${profile.id}`);
  return {
    success:
      "Social metrics saved and SoloNova intelligence summary updated.",
  };
}

export async function addCollaborationAction(input: {
  brandName: string;
  campaignTitle: string;
  deliverableType: string;
  collaborationYear?: number | string | null;
  outcomeSummary?: string;
  proofUrl?: string;
}): Promise<IntelligenceActionResult> {
  const profile = await requireRole(["creator", "admin"]);
  const parsed = collaborationEntrySchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid collaboration entry",
    };
  }

  const supabase = await createClient();
  const creatorProfileId = await getOrCreateCreatorProfileId(profile.id);

  const { error } = await supabase.from("creator_collaborations").insert({
    creator_profile_id: creatorProfileId,
    user_id: profile.id,
    brand_name: parsed.data.brandName,
    campaign_title: parsed.data.campaignTitle,
    deliverable_type: parsed.data.deliverableType,
    collaboration_year: parsed.data.collaborationYear ?? null,
    outcome_summary: parsed.data.outcomeSummary || null,
    proof_url: parsed.data.proofUrl || null,
    is_platform_verified: false,
  });

  if (error) return { error: error.message };

  await recomputeAndSaveIntelligence(profile.id, creatorProfileId);

  revalidatePath("/creator/intelligence");
  revalidatePath(`/creators/${profile.id}`);
  return { success: "Brand collaboration added to your profile." };
}

export async function deleteCollaborationAction(
  collaborationId: string,
): Promise<IntelligenceActionResult> {
  const profile = await requireRole(["creator", "admin"]);
  const supabase = await createClient();
  const creatorProfileId = await getOrCreateCreatorProfileId(profile.id);

  const { error } = await supabase
    .from("creator_collaborations")
    .delete()
    .eq("id", collaborationId)
    .eq("user_id", profile.id);

  if (error) return { error: error.message };

  await recomputeAndSaveIntelligence(profile.id, creatorProfileId);

  revalidatePath("/creator/intelligence");
  revalidatePath(`/creators/${profile.id}`);
  return { success: "Collaboration removed." };
}
