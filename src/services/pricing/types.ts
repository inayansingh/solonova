export const PRICING_MODEL_VERSION = "v1.0-rules-india";

export const DELIVERABLE_FORMATS = [
  { value: "instagram_reel", label: "Instagram Reel", effortMultiplier: 1.0 },
  { value: "instagram_story", label: "Instagram Story", effortMultiplier: 0.42 },
  {
    value: "instagram_static_post",
    label: "Instagram Static Post",
    effortMultiplier: 0.72,
  },
  {
    value: "instagram_carousel",
    label: "Instagram Carousel",
    effortMultiplier: 0.88,
  },
  {
    value: "reel_plus_stories",
    label: "Reel + Stories Package",
    effortMultiplier: 1.32,
  },
  {
    value: "multiple_reel_package",
    label: "Multiple-Reel Package",
    effortMultiplier: 2.55,
  },
  { value: "ugc_video", label: "UGC Video", effortMultiplier: 0.85 },
  { value: "youtube_shorts", label: "YouTube Shorts", effortMultiplier: 0.95 },
  {
    value: "youtube_integration",
    label: "YouTube Integration",
    effortMultiplier: 1.65,
  },
  {
    value: "dedicated_youtube_video",
    label: "Dedicated YouTube Video",
    effortMultiplier: 2.75,
  },
  {
    value: "monthly_retainer",
    label: "Monthly Creator Retainer",
    effortMultiplier: 3.4,
  },
  {
    value: "brand_ambassador",
    label: "Brand Ambassador Package",
    effortMultiplier: 5.2,
  },
  {
    value: "custom_package",
    label: "Custom Campaign Package",
    effortMultiplier: 1.8,
  },
] as const;

export type DeliverableFormat = (typeof DELIVERABLE_FORMATS)[number]["value"];

export type UsageRightsOption =
  | "organic_only"
  | "30_days"
  | "90_days"
  | "6_months"
  | "12_months_perpetual";

export type ExclusivityOption =
  | "none"
  | "30_days"
  | "60_days"
  | "90_days";

export type ProductionEffortOption =
  | "standard"
  | "studio_scripted"
  | "high_production";

export type UrgencyOption = "standard" | "priority_7_days" | "rush_72_hours";

export interface CreatorPricingSnapshot {
  followersCount: number | null;
  avgReelViews: number | null;
  avgStoryViews: number | null;
  avgPostReach: number | null;
  engagementRate: number | null;
  category: string;
  dataCompletenessScore: number;
  dataSource: string;
  collaborationsCount: number;
  historicalAvgPrice: number | null;
}

export interface CampaignPricingRequirements {
  deliverableType: DeliverableFormat;
  quantity: number;
  usageRights: UsageRightsOption;
  paidAdsUsage: boolean;
  exclusivity: ExclusivityOption;
  productionEffort: ProductionEffortOption;
  revisionRounds: number;
  travelRequired: boolean;
  urgency: UrgencyOption;
  campaignDurationDays: number;
}

export interface PricingFactor {
  label: string;
  category: "creator_performance" | "deliverable_scope" | "commercial_rights";
  impact: string;
  explanation: string;
}

export interface PricingEstimateOutput {
  modelVersionCode: string;
  currency: "INR";
  estimatedMin: number;
  indicativeMin: number;
  indicativeMax: number;
  premiumMax: number;
  suggestedBid: number;
  packageEstimate: number;
  confidenceLevel: "low" | "medium" | "high";
  dataCompletenessScore: number;
  isAiEstimate: true;
  factors: PricingFactor[];
  explanation: string;
}
