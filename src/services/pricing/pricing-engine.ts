import {
  DELIVERABLE_FORMATS,
  PRICING_MODEL_VERSION,
  type CampaignPricingRequirements,
  type CreatorPricingSnapshot,
  type DeliverableFormat,
  type PricingEstimateOutput,
  type PricingFactor,
} from "./types";

const NICHE_MULTIPLIERS: Record<string, number> = {
  "Finance & Business": 1.25,
  "Tech & Gadgets": 1.2,
  Automotive: 1.18,
  "Beauty & Skincare": 1.12,
  "Fitness & Wellness": 1.08,
  "Fashion & Style": 1.06,
  "Food & Dining": 1.0,
  "Travel & Hospitality": 1.08,
  "Education & Skills": 1.05,
  Lifestyle: 1.0,
  "Parenting & Family": 1.05,
  "Entertainment & Comedy": 0.96,
};

function roundToNearestHundred(value: number): number {
  if (value <= 1000) return Math.max(500, Math.round(value / 50) * 50);
  return Math.round(value / 100) * 100;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function calculateCreatorPricing(
  creator: CreatorPricingSnapshot,
  campaign: CampaignPricingRequirements,
): PricingEstimateOutput {
  const factors: PricingFactor[] = [];

  // 1. Effective Reach Baseline (Views prioritized over raw follower count)
  const followers = creator.followersCount ?? 0;
  const viewsSignal =
    creator.avgReelViews ??
    creator.avgPostReach ??
    (creator.avgStoryViews ? creator.avgStoryViews * 3 : null);

  let effectiveReach = 0;
  if (viewsSignal && followers > 0) {
    effectiveReach = viewsSignal * 0.65 + followers * 0.35;
    factors.push({
      label: "Reach & View Signal",
      category: "creator_performance",
      impact: "Primary Base",
      explanation: `Weighted 65% average views (${viewsSignal.toLocaleString("en-IN")}) and 35% follower base (${followers.toLocaleString("en-IN")}) rather than follower count alone.`,
    });
  } else if (viewsSignal) {
    effectiveReach = viewsSignal;
    factors.push({
      label: "View-Based Baseline",
      category: "creator_performance",
      impact: "Primary Base",
      explanation: `Calculated from observed average views (${viewsSignal.toLocaleString("en-IN")}).`,
    });
  } else if (followers > 0) {
    effectiveReach = followers * 0.45;
    factors.push({
      label: "Follower Fallback Baseline",
      category: "creator_performance",
      impact: "Reduced Weight (No Views)",
      explanation:
        "Average view data is unavailable, so follower count is conservatively weighted at 45% with wider range uncertainty.",
    });
  } else {
    effectiveReach = 3000;
    factors.push({
      label: "Low-Data Baseline",
      category: "creator_performance",
      impact: "Baseline Placeholder",
      explanation:
        "No follower or view metrics submitted yet. Estimate uses a minimal starter baseline with low confidence.",
    });
  }

  // Sublinear reach curve (prevents linear over-inflation at high follower tiers)
  const reachBaseInr = Math.max(1500, Math.pow(effectiveReach, 0.72) * 3.8);

  // 2. Engagement Quality Multiplier
  const er = creator.engagementRate;
  let engagementMult = 1.0;
  if (er !== null) {
    if (er >= 6) engagementMult = 1.28;
    else if (er >= 3.5) engagementMult = 1.15;
    else if (er >= 1.5) engagementMult = 1.0;
    else engagementMult = 0.88;
    factors.push({
      label: "Engagement Quality",
      category: "creator_performance",
      impact: `${engagementMult >= 1 ? "+" : ""}${Math.round((engagementMult - 1) * 100)}%`,
      explanation: `Effective engagement rate of ${er}% adjusts commercial value relative to passive impressions.`,
    });
  } else {
    factors.push({
      label: "Engagement Quality",
      category: "creator_performance",
      impact: "Neutral (Missing)",
      explanation:
        "Engagement metrics are missing; no quality premium or discount was applied.",
    });
  }

  // 3. Niche / Category Multiplier
  const nicheMult = NICHE_MULTIPLIERS[creator.category] ?? 1.0;
  if (nicheMult !== 1.0) {
    factors.push({
      label: `Category (${creator.category})`,
      category: "creator_performance",
      impact: `${nicheMult >= 1 ? "+" : ""}${Math.round((nicheMult - 1) * 100)}%`,
      explanation: `Commercial demand and average brand CPM differ for ${creator.category} content.`,
    });
  }

  // 4. Collaboration Track Record
  const trackRecordMult =
    creator.collaborationsCount >= 3
      ? 1.12
      : creator.collaborationsCount >= 1
        ? 1.05
        : 1.0;
  if (trackRecordMult > 1) {
    factors.push({
      label: "Brand Track Record",
      category: "creator_performance",
      impact: `+${Math.round((trackRecordMult - 1) * 100)}%`,
      explanation: `${creator.collaborationsCount} recorded brand collaboration(s) support delivery reliability.`,
    });
  }

  // 5. Deliverable Format Effort
  const deliverableMeta =
    DELIVERABLE_FORMATS.find((d) => d.value === campaign.deliverableType) ??
    DELIVERABLE_FORMATS[0];
  const deliverableMult = deliverableMeta.effortMultiplier;
  factors.push({
    label: `Deliverable (${deliverableMeta.label})`,
    category: "deliverable_scope",
    impact: `${deliverableMult.toFixed(2)}×`,
    explanation: `Accounts for format-specific scripting, filming, editing, and shelf life.`,
  });

  // 6. Commercial Rights & Campaign Adjustments
  let commercialMult = 1.0;

  const usageMap: Record<CampaignPricingRequirements["usageRights"], number> =
    {
      organic_only: 0,
      "30_days": 0.12,
      "90_days": 0.25,
      "6_months": 0.4,
      "12_months_perpetual": 0.6,
    };
  const usageAdd = usageMap[campaign.usageRights];
  if (usageAdd > 0) {
    commercialMult += usageAdd;
    factors.push({
      label: "Content Usage Rights",
      category: "commercial_rights",
      impact: `+${Math.round(usageAdd * 100)}%`,
      explanation: `Extended brand usage rights (${campaign.usageRights.replace(/_/g, " ")}) increase licensing value.`,
    });
  }

  if (campaign.paidAdsUsage) {
    commercialMult += 0.25;
    factors.push({
      label: "Paid Advertising / Whitelisting",
      category: "commercial_rights",
      impact: "+25%",
      explanation:
        "Grants paid media amplification or creator handle whitelisting rights.",
    });
  }

  const exclusivityMap: Record<
    CampaignPricingRequirements["exclusivity"],
    number
  > = {
    none: 0,
    "30_days": 0.15,
    "60_days": 0.28,
    "90_days": 0.42,
  };
  const exclAdd = exclusivityMap[campaign.exclusivity];
  if (exclAdd > 0) {
    commercialMult += exclAdd;
    factors.push({
      label: "Category Exclusivity",
      category: "commercial_rights",
      impact: `+${Math.round(exclAdd * 100)}%`,
      explanation: `Restricts competing brand partnerships for ${campaign.exclusivity.replace(/_/g, " ")}.`,
    });
  }

  if (campaign.productionEffort === "studio_scripted") {
    commercialMult += 0.18;
    factors.push({
      label: "Scripted / Studio Production",
      category: "deliverable_scope",
      impact: "+18%",
      explanation: "Higher pre-production, scripting, and lighting requirements.",
    });
  } else if (campaign.productionEffort === "high_production") {
    commercialMult += 0.35;
    factors.push({
      label: "High Production Value",
      category: "deliverable_scope",
      impact: "+35%",
      explanation: "Multi-location, crew, or advanced post-production scope.",
    });
  }

  if (campaign.revisionRounds > 2) {
    const revAdd = (campaign.revisionRounds - 2) * 0.06;
    commercialMult += revAdd;
    factors.push({
      label: `Extra Revisions (${campaign.revisionRounds} rounds)`,
      category: "deliverable_scope",
      impact: `+${Math.round(revAdd * 100)}%`,
      explanation: "Additional revision rounds beyond the standard 2 included.",
    });
  }

  if (campaign.travelRequired) {
    commercialMult += 0.2;
    factors.push({
      label: "On-Location Travel",
      category: "deliverable_scope",
      impact: "+20%",
      explanation:
        "Accounts for creator time commitment for travel (excludes direct travel reimbursements).",
    });
  }

  if (campaign.urgency === "priority_7_days") {
    commercialMult += 0.15;
    factors.push({
      label: "Priority Turnaround (≤7 days)",
      category: "commercial_rights",
      impact: "+15%",
      explanation: "Compressed production and review schedule.",
    });
  } else if (campaign.urgency === "rush_72_hours") {
    commercialMult += 0.3;
    factors.push({
      label: "Rush Turnaround (≤72 hours)",
      category: "commercial_rights",
      impact: "+30%",
      explanation: "Expedited delivery requiring immediate schedule reprioritisation.",
    });
  }

  // Unit mid-point calculation
  let unitMid =
    reachBaseInr *
    engagementMult *
    nicheMult *
    trackRecordMult *
    deliverableMult *
    commercialMult;

  if (creator.historicalAvgPrice && creator.historicalAvgPrice > 0) {
    unitMid = unitMid * 0.7 + creator.historicalAvgPrice * 0.3;
    factors.push({
      label: "Historical Accepted Pricing",
      category: "creator_performance",
      impact: "30% Calibration",
      explanation: `Blended with verified historical accepted rate (${formatInr(creator.historicalAvgPrice)}).`,
    });
  }

  // Confidence & uncertainty spread
  const isOfficialSource =
    creator.dataSource === "official_api" ||
    creator.dataSource === "authorised_third_party";
  let confidenceLevel: "low" | "medium" | "high" = "low";
  if (isOfficialSource && creator.dataCompletenessScore >= 70) {
    confidenceLevel = "high";
  } else if (creator.dataCompletenessScore >= 50) {
    confidenceLevel = "medium";
  }

  const spread =
    confidenceLevel === "high" ? 0.15 : confidenceLevel === "medium" ? 0.22 : 0.32;

  const estimatedMin = roundToNearestHundred(unitMid * (1 - spread - 0.08));
  const indicativeMin = roundToNearestHundred(unitMid * (1 - spread * 0.6));
  const indicativeMax = roundToNearestHundred(unitMid * (1 + spread * 0.6));
  const premiumMax = roundToNearestHundred(unitMid * (1 + spread + 0.15));
  const suggestedBid = roundToNearestHundred(unitMid);

  // Multi-unit package discount (5% off for 2–3 units, 10% off for 4+ units)
  const qty = Math.max(1, campaign.quantity);
  const bundleDiscount = qty >= 4 ? 0.9 : qty >= 2 ? 0.95 : 1.0;
  const packageEstimate = roundToNearestHundred(
    suggestedBid * qty * bundleDiscount,
  );

  const explanation = `Indicative estimate for ${qty}× ${deliverableMeta.label} is ${formatInr(indicativeMin)}–${formatInr(indicativeMax)} per unit (${formatInr(packageEstimate)} package total). Confidence is ${confidenceLevel.toUpperCase()} based on ${creator.dataCompletenessScore}% data completeness (${creator.dataSource.replace(/_/g, " ")}). This is an AI-assisted rules-based estimate for guidance, not a guaranteed market rate.`;

  return {
    modelVersionCode: PRICING_MODEL_VERSION,
    currency: "INR",
    estimatedMin,
    indicativeMin,
    indicativeMax,
    premiumMax,
    suggestedBid,
    packageEstimate,
    confidenceLevel,
    dataCompletenessScore: creator.dataCompletenessScore,
    isAiEstimate: true,
    factors,
    explanation,
  };
}

export function compareDeliverableEstimates(
  creator: CreatorPricingSnapshot,
  baseCampaign: Omit<CampaignPricingRequirements, "deliverableType" | "quantity">,
  deliverables: DeliverableFormat[],
) {
  return deliverables.map((deliverableType) => {
    const meta =
      DELIVERABLE_FORMATS.find((d) => d.value === deliverableType) ??
      DELIVERABLE_FORMATS[0];
    const estimate = calculateCreatorPricing(creator, {
      ...baseCampaign,
      deliverableType,
      quantity: 1,
    });
    return {
      deliverableType,
      label: meta.label,
      ...estimate,
    };
  });
}
