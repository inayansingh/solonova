"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedProfile } from "@/lib/supabase/auth";
import {
  calculateCreatorPricing,
  compareDeliverableEstimates,
} from "@/services/pricing/pricing-engine";
import {
  DELIVERABLE_FORMATS,
  type CampaignPricingRequirements,
  type CreatorPricingSnapshot,
  type DeliverableFormat,
  type PricingEstimateOutput,
} from "@/services/pricing/types";

const pricingRequestSchema = z.object({
  creatorUserId: z.string().uuid("Select a valid creator"),
  deliverableType: z.enum(
    DELIVERABLE_FORMATS.map((d) => d.value) as [
      DeliverableFormat,
      ...DeliverableFormat[],
    ],
  ),
  quantity: z.coerce.number().int().min(1).max(24),
  usageRights: z.enum([
    "organic_only",
    "30_days",
    "90_days",
    "6_months",
    "12_months_perpetual",
  ]),
  paidAdsUsage: z.boolean(),
  exclusivity: z.enum(["none", "30_days", "60_days", "90_days"]),
  productionEffort: z.enum(["standard", "studio_scripted", "high_production"]),
  revisionRounds: z.coerce.number().int().min(0).max(10),
  travelRequired: z.boolean(),
  urgency: z.enum(["standard", "priority_7_days", "rush_72_hours"]),
  campaignDurationDays: z.coerce.number().int().min(1).max(365).default(30),
});

export interface GeneratePricingResult {
  error?: string;
  estimate?: PricingEstimateOutput;
  comparisons?: ReturnType<typeof compareDeliverableEstimates>;
}

export async function generateAndSavePricingEstimateAction(
  rawInput: z.input<typeof pricingRequestSchema>,
): Promise<GeneratePricingResult> {
  const viewer = await requireAuthenticatedProfile();
  const parsed = pricingRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid pricing input" };
  }

  const supabase = await createClient();
  const { creatorUserId } = parsed.data;

  const [
    { data: cp },
    { data: metrics },
    { data: intelligence },
    { count: collabCount },
    { data: historyRows },
  ] = await Promise.all([
    supabase
      .from("creator_profiles")
      .select("primary_category")
      .eq("user_id", creatorUserId)
      .maybeSingle(),
    supabase
      .from("creator_social_metrics")
      .select("*")
      .eq("user_id", creatorUserId)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("creator_intelligence_summaries")
      .select("data_completeness_score, primary_data_source")
      .eq("user_id", creatorUserId)
      .maybeSingle(),
    supabase
      .from("creator_collaborations")
      .select("id", { count: "exact", head: true })
      .eq("user_id", creatorUserId),
    supabase
      .from("pricing_history")
      .select("agreed_amount")
      .eq("creator_user_id", creatorUserId)
      .eq("deliverable_type", parsed.data.deliverableType)
      .order("recorded_at", { ascending: false })
      .limit(5),
  ]);

  const historicalAvgPrice =
    historyRows && historyRows.length > 0
      ? Math.round(
          historyRows.reduce((sum, r) => sum + Number(r.agreed_amount), 0) /
            historyRows.length,
        )
      : null;

  const creatorSnapshot: CreatorPricingSnapshot = {
    followersCount: metrics?.followers_count ?? null,
    avgReelViews: metrics?.avg_reel_views ?? null,
    avgStoryViews: metrics?.avg_story_views ?? null,
    avgPostReach: metrics?.avg_post_reach ?? null,
    engagementRate:
      metrics?.engagement_rate !== null &&
      metrics?.engagement_rate !== undefined
        ? Number(metrics.engagement_rate)
        : null,
    category: cp?.primary_category || "Lifestyle",
    dataCompletenessScore: intelligence?.data_completeness_score ?? 0,
    dataSource:
      metrics?.data_source ||
      intelligence?.primary_data_source ||
      "creator_submitted",
    collaborationsCount: collabCount ?? 0,
    historicalAvgPrice,
  };

  const campaignReqs: CampaignPricingRequirements = {
    deliverableType: parsed.data.deliverableType,
    quantity: parsed.data.quantity,
    usageRights: parsed.data.usageRights,
    paidAdsUsage: parsed.data.paidAdsUsage,
    exclusivity: parsed.data.exclusivity,
    productionEffort: parsed.data.productionEffort,
    revisionRounds: parsed.data.revisionRounds,
    travelRequired: parsed.data.travelRequired,
    urgency: parsed.data.urgency,
    campaignDurationDays: parsed.data.campaignDurationDays,
  };

  const estimate = calculateCreatorPricing(creatorSnapshot, campaignReqs);
  const comparisons = compareDeliverableEstimates(
    creatorSnapshot,
    {
      usageRights: campaignReqs.usageRights,
      paidAdsUsage: campaignReqs.paidAdsUsage,
      exclusivity: campaignReqs.exclusivity,
      productionEffort: campaignReqs.productionEffort,
      revisionRounds: campaignReqs.revisionRounds,
      travelRequired: campaignReqs.travelRequired,
      urgency: campaignReqs.urgency,
      campaignDurationDays: campaignReqs.campaignDurationDays,
    },
    [
      "instagram_reel",
      "instagram_story",
      "instagram_carousel",
      "reel_plus_stories",
      "ugc_video",
      "youtube_shorts",
      "dedicated_youtube_video",
    ],
  );

  const { data: inputRow, error: inputError } = await supabase
    .from("pricing_inputs")
    .insert({
      requested_by_user_id: viewer.id,
      creator_user_id: creatorUserId,
      model_version_code: estimate.modelVersionCode,
      deliverable_type: parsed.data.deliverableType,
      quantity: parsed.data.quantity,
      creator_snapshot: creatorSnapshot,
      campaign_requirements: campaignReqs,
    })
    .select("id")
    .single();

  if (inputError) {
    return { error: inputError.message };
  }

  const { error: estError } = await supabase
    .from("creator_pricing_estimates")
    .insert({
      pricing_input_id: inputRow.id,
      requested_by_user_id: viewer.id,
      creator_user_id: creatorUserId,
      model_version_code: estimate.modelVersionCode,
      deliverable_type: parsed.data.deliverableType,
      currency: estimate.currency,
      estimated_min: estimate.estimatedMin,
      indicative_min: estimate.indicativeMin,
      indicative_max: estimate.indicativeMax,
      premium_max: estimate.premiumMax,
      suggested_bid: estimate.suggestedBid,
      package_estimate: estimate.packageEstimate,
      confidence_level: estimate.confidenceLevel,
      data_completeness_score: estimate.dataCompletenessScore,
      is_ai_estimate: true,
      factors: estimate.factors,
      explanation: estimate.explanation,
    });

  if (estError) {
    return { error: estError.message };
  }

  revalidatePath("/pricing");
  revalidatePath("/creator");
  revalidatePath(`/creators/${creatorUserId}`);

  return { estimate, comparisons };
}
