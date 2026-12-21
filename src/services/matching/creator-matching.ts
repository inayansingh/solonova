export interface MatchCreatorInput {
  userId: string;
  displayName: string;
  primaryCategory: string;
  mainNiche: string;
  city: string;
  state: string;
  primaryPlatforms: string[];
  dataCompletenessScore: number;
  engagementRate: number | null;
  isVerifiedCreator: boolean;
}

export interface MatchCampaignInput {
  preferredCategory: string;
  preferredNiche: string;
  preferredLocation: string;
  requiredPlatform: string;
  budgetMax: number;
}

export interface MatchReason {
  criterion: string;
  matched: boolean;
  detail: string;
}

export interface CreatorMatchResult {
  creatorUserId: string;
  displayName: string;
  score: number;
  fitLabel: "Strong Fit" | "Good Fit" | "Partial Fit";
  reasons: MatchReason[];
}

export function evaluateCreatorCampaignMatch(
  creator: MatchCreatorInput,
  campaign: MatchCampaignInput,
): CreatorMatchResult {
  let score = 0;
  const reasons: MatchReason[] = [];

  // 1. Category & Niche Fit (35 pts)
  const catTarget = campaign.preferredCategory.trim().toLowerCase();
  const nicheTarget = campaign.preferredNiche.trim().toLowerCase();
  const creatorCat = creator.primaryCategory.trim().toLowerCase();
  const creatorNiche = creator.mainNiche.trim().toLowerCase();

  if (!catTarget || creatorCat === catTarget) {
    score += 25;
    reasons.push({
      criterion: "Category Fit",
      matched: true,
      detail: catTarget
        ? `Matches preferred category (${creator.primaryCategory}).`
        : `Open category (${creator.primaryCategory || "General"}).`,
    });
  } else {
    reasons.push({
      criterion: "Category Fit",
      matched: false,
      detail: `Creator is in ${creator.primaryCategory || "General"} vs preferred ${campaign.preferredCategory}.`,
    });
  }

  if (nicheTarget && creatorNiche.includes(nicheTarget)) {
    score += 10;
    reasons.push({
      criterion: "Niche Relevance",
      matched: true,
      detail: `Niche "${creator.mainNiche}" aligns with "${campaign.preferredNiche}".`,
    });
  }

  // 2. Platform Fit (25 pts)
  const reqPlatform = campaign.requiredPlatform.toLowerCase();
  const hasPlatform =
    reqPlatform === "multi_platform" ||
    creator.primaryPlatforms.some((p) => p.toLowerCase() === reqPlatform);

  if (hasPlatform) {
    score += 25;
    reasons.push({
      criterion: "Platform Coverage",
      matched: true,
      detail: `Active on required platform (${campaign.requiredPlatform}).`,
    });
  } else {
    reasons.push({
      criterion: "Platform Coverage",
      matched: false,
      detail: `Required platform ${campaign.requiredPlatform} not listed in primary platforms.`,
    });
  }

  // 3. Location Fit (15 pts)
  const locTarget = campaign.preferredLocation.trim().toLowerCase();
  const creatorLoc = `${creator.city} ${creator.state}`.toLowerCase();
  if (!locTarget || creatorLoc.includes(locTarget)) {
    score += 15;
    reasons.push({
      criterion: "Location Fit",
      matched: true,
      detail: locTarget
        ? `Located in ${creator.city}, ${creator.state}.`
        : "Pan-India / location-flexible brief.",
    });
  } else {
    reasons.push({
      criterion: "Location Fit",
      matched: false,
      detail: `Creator is based in ${creator.city || "unspecified"} vs preferred ${campaign.preferredLocation}.`,
    });
  }

  // 4. Data Completeness & Engagement Signal (15 pts)
  if (creator.dataCompletenessScore >= 50) {
    score += 10;
    reasons.push({
      criterion: "Intelligence Coverage",
      matched: true,
      detail: `${creator.dataCompletenessScore}% social data completeness.`,
    });
  } else {
    reasons.push({
      criterion: "Intelligence Coverage",
      matched: false,
      detail: `Limited social data (${creator.dataCompletenessScore}% complete).`,
    });
  }

  if (creator.engagementRate !== null && creator.engagementRate >= 2) {
    score += 5;
  }

  // 5. Verification Status (10 pts)
  if (creator.isVerifiedCreator) {
    score += 10;
    reasons.push({
      criterion: "Verification",
      matched: true,
      detail: "Creator has completed SoloNova verification checks.",
    });
  }

  const bounded = Math.min(100, Math.max(0, score));
  const fitLabel =
    bounded >= 75 ? "Strong Fit" : bounded >= 50 ? "Good Fit" : "Partial Fit";

  return {
    creatorUserId: creator.userId,
    displayName: creator.displayName,
    score: bounded,
    fitLabel,
    reasons,
  };
}
