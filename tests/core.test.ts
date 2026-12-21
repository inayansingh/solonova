import assert from "node:assert/strict";
import test from "node:test";
import { evaluateGstinFormat, maskGstin } from "../src/lib/validation/business";
import {
  analyzeCreatorIntelligence,
  computeEngagementRate,
} from "../src/services/intelligence/creator-intelligence";
import {
  calculateCreatorPricing,
  compareDeliverableEstimates,
} from "../src/services/pricing/pricing-engine";
import { DELIVERABLE_FORMATS } from "../src/services/pricing/types";
import { evaluateCreatorCampaignMatch } from "../src/services/matching/creator-matching";
import {
  generateBusinessGrowthInsights,
  generateCampaignStrategy,
  generateContentStrategy,
  parseNaturalLanguageDiscoveryQuery,
} from "../src/services/intelligence/assistants";

test("GSTIN validation checks length, regex, state code, and check digit", () => {
  const short = evaluateGstinFormat("27AAACP1234");
  assert.equal(short.isValid, false);

  const badState = evaluateGstinFormat("98AAACP1234A1Z5");
  assert.equal(badState.stateCodeValid, false);
  assert.equal(badState.isValid, false);

  // Compute a valid mod-36 check digit for 27AAACP1234A1Z?
  const base14 = "27AAACP1234A1Z";
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let sum = 0;
  for (let i = 0; i < 14; i += 1) {
    const prod = alphabet.indexOf(base14[i]) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(prod / 36) + (prod % 36);
  }
  const checkChar = alphabet[(36 - (sum % 36)) % 36];
  const validGstin = `${base14}${checkChar}`;

  const validEval = evaluateGstinFormat(validGstin);
  assert.equal(validEval.isValid, true);
  assert.equal(validEval.stateCode, "27");
  assert.equal(validEval.stateName, "Maharashtra");

  assert.equal(maskGstin(validGstin).includes("*****"), true);
});

test("Creator intelligence computes engagement rate, completeness, and cautious risk signals", () => {
  const er = computeEngagementRate({
    followersCount: 50000,
    avgLikes: 1500,
    avgComments: 100,
    avgShares: 200,
    avgSaves: 200,
    engagementRate: null,
  });
  assert.equal(er, 4);

  const intel = analyzeCreatorIntelligence({
    dataSource: "creator_submitted",
    followersCount: 100000,
    avgReelViews: 1500, // < 3% of followers
    avgStoryViews: 800,
    avgPostReach: 12000,
    avgLikes: 1500,
    avgComments: 50,
    avgShares: 30,
    avgSaves: 40,
    engagementRate: null,
    postsPerWeek: 3,
    topAudienceLocations: ["Mumbai", "Delhi"],
    audienceAgeSummary: "18-34",
    audienceGenderSummary: "60% Women",
    evidenceUrl: "https://example.com/insights",
    hasPortfolioItems: true,
    hasCollaborations: true,
  });

  assert.equal(intel.dataCompletenessScore, 100);
  assert.equal(intel.confidenceLevel, "medium");
  assert.ok(
    intel.riskIndicators.some((r) => r.code === "LOW_VIEW_TO_FOLLOWER_RATIO"),
  );
  assert.ok(
    intel.riskIndicators.some((r) => r.code === "SELF_REPORTED_SOURCE"),
  );
});

test("Pricing engine supports all 13 deliverables and scales with commercial rights", () => {
  assert.equal(DELIVERABLE_FORMATS.length, 13);

  const creator = {
    followersCount: 60000,
    avgReelViews: 24000,
    avgStoryViews: 3500,
    avgPostReach: 18000,
    engagementRate: 4.2,
    category: "Beauty & Skincare",
    dataCompletenessScore: 80,
    dataSource: "official_api",
    collaborationsCount: 3,
    historicalAvgPrice: null,
  };

  const base = calculateCreatorPricing(creator, {
    deliverableType: "instagram_reel",
    quantity: 1,
    usageRights: "organic_only",
    paidAdsUsage: false,
    exclusivity: "none",
    productionEffort: "standard",
    revisionRounds: 2,
    travelRequired: false,
    urgency: "standard",
    campaignDurationDays: 30,
  });

  const withRights = calculateCreatorPricing(creator, {
    deliverableType: "instagram_reel",
    quantity: 1,
    usageRights: "90_days",
    paidAdsUsage: true,
    exclusivity: "60_days",
    productionEffort: "high_production",
    revisionRounds: 3,
    travelRequired: true,
    urgency: "rush_72_hours",
    campaignDurationDays: 30,
  });

  assert.equal(base.confidenceLevel, "high");
  assert.ok(withRights.suggestedBid > base.suggestedBid);
  assert.ok(base.indicativeMin <= base.suggestedBid);
  assert.ok(base.suggestedBid <= base.indicativeMax);

  const compared = compareDeliverableEstimates(
    creator,
    {
      usageRights: "organic_only",
      paidAdsUsage: false,
      exclusivity: "none",
      productionEffort: "standard",
      revisionRounds: 2,
      travelRequired: false,
      urgency: "standard",
      campaignDurationDays: 30,
    },
    DELIVERABLE_FORMATS.map((d) => d.value),
  );
  assert.equal(compared.length, 13);
});

test("Creator-campaign matching returns explainable scores and reasons", () => {
  const match = evaluateCreatorCampaignMatch(
    {
      userId: "u1",
      displayName: "Aarav Eats",
      primaryCategory: "Food & Dining",
      mainNiche: "Street Food & Cafes",
      city: "Chandigarh",
      state: "Punjab",
      primaryPlatforms: ["Instagram"],
      dataCompletenessScore: 75,
      engagementRate: 4.5,
      isVerifiedCreator: true,
    },
    {
      preferredCategory: "Food & Dining",
      preferredNiche: "Cafes",
      preferredLocation: "Chandigarh",
      requiredPlatform: "instagram",
      budgetMax: 25000,
    },
  );

  assert.equal(match.score, 100);
  assert.equal(match.fitLabel, "Strong Fit");
  assert.ok(match.reasons.length >= 4);
});

test("Intelligence assistants produce structured, non-fabricated outputs", () => {
  const parsed = parseNaturalLanguageDiscoveryQuery(
    "I need food and lifestyle creators in Chandigarh with a strong local audience.",
  );
  assert.equal(parsed.data.category, "Food & Dining");
  assert.equal(parsed.data.location, "Chandigarh");

  const strategy = generateCampaignStrategy({
    objective: "Product Launch",
    budgetInr: 100000,
    platform: "instagram",
    targetAudience: "Urban shoppers",
  });
  assert.equal(strategy.data.budgetAllocation.length, 3);

  const content = generateContentStrategy({
    brandName: "Verdant",
    productOrTopic: "Herbal Tea",
    objective: "Awareness",
    tone: "Warm",
  });
  assert.ok(content.data.hooks.length >= 1);

  const growth = generateBusinessGrowthInsights({
    totalCampaigns: 0,
    publishedCampaigns: 0,
    totalApplications: 0,
    activeCollaborations: 0,
    completedCollaborations: 0,
    totalCommittedBudgetInr: 0,
  });
  assert.equal(growth.confidence, "low");
  assert.ok(growth.data.length >= 1);
});
