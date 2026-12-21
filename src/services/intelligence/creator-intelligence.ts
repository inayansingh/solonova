import type { SocialDataSource } from "@/services/social";

export interface CreatorMetricsInput {
  dataSource: SocialDataSource;
  followersCount: number | null;
  avgReelViews: number | null;
  avgStoryViews: number | null;
  avgPostReach: number | null;
  avgLikes: number | null;
  avgComments: number | null;
  avgShares: number | null;
  avgSaves: number | null;
  engagementRate: number | null;
  postsPerWeek: number | null;
  topAudienceLocations: string[];
  audienceAgeSummary: string | null;
  audienceGenderSummary: string | null;
  evidenceUrl: string | null;
  hasPortfolioItems: boolean;
  hasCollaborations: boolean;
}

export interface RiskIndicator {
  code: string;
  severity: "info" | "caution";
  title: string;
  explanation: string;
}

export interface CreatorIntelligenceOutput {
  computedEngagementRate: number | null;
  engagementTier:
    | "insufficient_data"
    | "emerging"
    | "solid"
    | "strong"
    | "exceptional";
  contentConsistencyLabel: string;
  dataCompletenessScore: number;
  confidenceLevel: "low" | "medium" | "high";
  performanceSummary: string;
  riskIndicators: RiskIndicator[];
  methodologyNotes: string;
}

export function computeEngagementRate(
  input: Pick<
    CreatorMetricsInput,
    | "followersCount"
    | "avgLikes"
    | "avgComments"
    | "avgShares"
    | "avgSaves"
    | "engagementRate"
  >,
): number | null {
  if (
    input.followersCount &&
    input.followersCount > 0 &&
    (input.avgLikes !== null ||
      input.avgComments !== null ||
      input.avgShares !== null ||
      input.avgSaves !== null)
  ) {
    const totalInteractions =
      (input.avgLikes ?? 0) +
      (input.avgComments ?? 0) +
      (input.avgShares ?? 0) +
      (input.avgSaves ?? 0);
    return Number(((totalInteractions / input.followersCount) * 100).toFixed(2));
  }

  if (input.engagementRate !== null && input.engagementRate >= 0) {
    return Number(input.engagementRate.toFixed(2));
  }

  return null;
}

export function analyzeCreatorIntelligence(
  input: CreatorMetricsInput,
): CreatorIntelligenceOutput {
  const computedEngagementRate = computeEngagementRate(input);

  // 1. Data Completeness Score (0 - 100)
  const checkpoints: Array<[boolean, number]> = [
    [Boolean(input.followersCount && input.followersCount > 0), 15],
    [Boolean(input.avgReelViews && input.avgReelViews > 0), 15],
    [Boolean(input.avgStoryViews && input.avgStoryViews > 0), 10],
    [Boolean(input.avgPostReach && input.avgPostReach > 0), 10],
    [Boolean(input.avgLikes !== null || input.avgComments !== null), 10],
    [computedEngagementRate !== null, 10],
    [Boolean(input.postsPerWeek && input.postsPerWeek > 0), 8],
    [input.topAudienceLocations.length > 0, 8],
    [Boolean(input.audienceAgeSummary || input.audienceGenderSummary), 4],
    [Boolean(input.evidenceUrl), 5],
    [input.hasPortfolioItems || input.hasCollaborations, 5],
  ];

  const dataCompletenessScore = checkpoints.reduce(
    (sum, [present, weight]) => sum + (present ? weight : 0),
    0,
  );

  // 2. Engagement Tier
  let engagementTier: CreatorIntelligenceOutput["engagementTier"] =
    "insufficient_data";
  if (computedEngagementRate !== null) {
    if (computedEngagementRate >= 6) engagementTier = "exceptional";
    else if (computedEngagementRate >= 3.5) engagementTier = "strong";
    else if (computedEngagementRate >= 1.5) engagementTier = "solid";
    else engagementTier = "emerging";
  }

  // 3. Content Consistency
  let contentConsistencyLabel = "Not assessed";
  if (input.postsPerWeek !== null) {
    if (input.postsPerWeek >= 4)
      contentConsistencyLabel = "High cadence (4+ posts/week)";
    else if (input.postsPerWeek >= 2)
      contentConsistencyLabel = "Consistent (2–3 posts/week)";
    else if (input.postsPerWeek >= 0.5)
      contentConsistencyLabel = "Moderate (1–2 posts/2 weeks)";
    else contentConsistencyLabel = "Infrequent (<0.5 posts/week)";
  }

  // 4. Confidence Level (depends on completeness + data source)
  const isOfficialSource =
    input.dataSource === "official_api" ||
    input.dataSource === "authorised_third_party";

  let confidenceLevel: "low" | "medium" | "high" = "low";
  if (isOfficialSource && dataCompletenessScore >= 70) {
    confidenceLevel = "high";
  } else if (dataCompletenessScore >= 55) {
    confidenceLevel = "medium";
  }

  // 5. Explainable Risk & Authenticity Indicators (never labels fake from 1 metric)
  const riskIndicators: RiskIndicator[] = [];

  if (!isOfficialSource) {
    riskIndicators.push({
      code: "SELF_REPORTED_SOURCE",
      severity: "info",
      title: "Creator-Submitted Data Source",
      explanation:
        "Metrics were submitted by the creator or via media kit rather than synced from an official platform API. Request insights screenshots before campaign sign-off.",
    });
  }

  if (
    input.followersCount &&
    input.followersCount > 10000 &&
    input.avgReelViews !== null &&
    input.avgReelViews < input.followersCount * 0.03
  ) {
    riskIndicators.push({
      code: "LOW_VIEW_TO_FOLLOWER_RATIO",
      severity: "caution",
      title: "Low Average Views Relative to Followers",
      explanation:
        "Average Reel views are below 3% of follower count. This can happen due to format shifts or inactive followers and should be reviewed alongside Story views and saves.",
    });
  }

  if (
    computedEngagementRate !== null &&
    computedEngagementRate > 18 &&
    (input.followersCount ?? 0) > 25000
  ) {
    riskIndicators.push({
      code: "UNUSUALLY_HIGH_ENGAGEMENT",
      severity: "caution",
      title: "Unusually High Engagement Rate",
      explanation:
        "Reported engagement rate exceeds 18% at 25k+ followers. Confirm whether this is driven by a single viral post or giveaway before extrapolating campaign reach.",
    });
  }

  if (dataCompletenessScore < 45) {
    riskIndicators.push({
      code: "INCOMPLETE_METRICS",
      severity: "info",
      title: "Partial Performance Coverage",
      explanation:
        "Several key metrics (such as Story views, reach, or audience geography) are not yet provided, limiting prediction confidence.",
    });
  }

  // 6. Performance Summary
  const summaryParts: string[] = [];
  if (input.followersCount) {
    summaryParts.push(
      `${input.followersCount.toLocaleString("en-IN")} followers`,
    );
  }
  if (input.avgReelViews) {
    summaryParts.push(
      `~${input.avgReelViews.toLocaleString("en-IN")} avg Reel views`,
    );
  }
  if (computedEngagementRate !== null) {
    summaryParts.push(`${computedEngagementRate}% computed engagement`);
  }

  const performanceSummary =
    summaryParts.length > 0
      ? `Profile reports ${summaryParts.join(", ")} with ${dataCompletenessScore}% data completeness (${confidenceLevel} confidence).`
      : "Insufficient social metrics submitted yet. Add follower, view, and interaction metrics to generate a performance summary.";

  return {
    computedEngagementRate,
    engagementTier,
    contentConsistencyLabel,
    dataCompletenessScore,
    confidenceLevel,
    performanceSummary,
    riskIndicators,
    methodologyNotes:
      "Engagement rate is computed as (Avg Likes + Avg Comments + Avg Shares + Avg Saves) / Followers × 100 when interaction counts are supplied. Risk indicators highlight data-quality or ratio anomalies without making definitive authenticity claims from a single metric.",
  };
}
