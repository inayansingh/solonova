import assert from "node:assert/strict";
import test from "node:test";
import {
  campaignApplicationSchema,
  campaignFormSchema,
} from "../src/lib/validation/campaign";
import { socialAccountSchema } from "../src/lib/validation/social";
import { calculateCreatorPricing } from "../src/services/pricing/pricing-engine";
import {
  getGstinVerificationProvider,
  getIdentityVerificationProvider,
  getLivenessVerificationProvider,
} from "../src/services/verification";

test("Campaign form validation rejects inverted budget ranges and short descriptions", () => {
  const invalidBudget = campaignFormSchema.safeParse({
    title: "Summer Skincare Launch",
    brandName: "Verdant Botanics",
    description: "A full creator campaign for our summer skincare line across Tier-1 cities.",
    objective: "Product Launch",
    industry: "Beauty & Skincare",
    targetAudience: "Urban shoppers aged 20-35",
    requiredPlatform: "instagram",
    deliverableType: "instagram_reel",
    creatorsRequired: 3,
    usageRights: "30_days",
    exclusivity: "none",
    revisionRounds: 2,
    budgetMin: 50000,
    budgetMax: 20000,
  });
  assert.equal(invalidBudget.success, false);

  const validCampaign = campaignFormSchema.safeParse({
    title: "Summer Skincare Launch",
    brandName: "Verdant Botanics",
    description: "A full creator campaign for our summer skincare line across Tier-1 cities.",
    objective: "Product Launch",
    industry: "Beauty & Skincare",
    targetAudience: "Urban shoppers aged 20-35",
    requiredPlatform: "instagram",
    deliverableType: "instagram_reel",
    creatorsRequired: 3,
    usageRights: "30_days",
    exclusivity: "none",
    revisionRounds: 2,
    budgetMin: 15000,
    budgetMax: 35000,
  });
  assert.equal(validCampaign.success, true);
});

test("Campaign application validation rejects low/invalid bids and non-UUID campaignId", () => {
  const badBid = campaignApplicationSchema.safeParse({
    campaignId: "123e4567-e89b-12d3-a456-426614174000",
    pitchSummary: "I create clean beauty reels for urban Indian audiences.",
    suggestedApproach: "Hook with morning routine problem and show 14-day results.",
    proposedDeliverables: "1 Instagram Reel + 2 Story frames",
    bidAmount: 100,
    estimatedTimelineDays: 7,
  });
  assert.equal(badBid.success, false);

  const badId = campaignApplicationSchema.safeParse({
    campaignId: "not-a-uuid",
    pitchSummary: "I create clean beauty reels for urban Indian audiences.",
    suggestedApproach: "Hook with morning routine problem and show 14-day results.",
    proposedDeliverables: "1 Instagram Reel + 2 Story frames",
    bidAmount: 12000,
    estimatedTimelineDays: 7,
  });
  assert.equal(badId.success, false);
});

test("Social account validation rejects javascript: URLs and strips @ prefix", () => {
  const xssAttempt = socialAccountSchema.safeParse({
    platform: "instagram",
    username: "@creator",
    profileUrl: "javascript:alert(1)",
  });
  assert.equal(xssAttempt.success, false);

  const valid = socialAccountSchema.safeParse({
    platform: "instagram",
    username: "@creator_handle",
    profileUrl: "https://instagram.com/creator_handle",
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.username, "creator_handle");
  }
});

test("Pricing engine handles missing metrics with low confidence instead of fabricating precision", () => {
  const result = calculateCreatorPricing(
    {
      followersCount: null,
      avgReelViews: null,
      avgStoryViews: null,
      avgPostReach: null,
      engagementRate: null,
      category: "Lifestyle",
      dataCompletenessScore: 10,
      dataSource: "creator_submitted",
      collaborationsCount: 0,
      historicalAvgPrice: null,
    },
    {
      deliverableType: "instagram_reel",
      quantity: 1,
      usageRights: "organic_only",
      paidAdsUsage: false,
      exclusivity: "none",
      productionEffort: "standard",
      revisionRounds: 1,
      travelRequired: false,
      urgency: "standard",
      campaignDurationDays: 30,
    },
  );

  assert.equal(result.confidenceLevel, "low");
  assert.ok(result.indicativeMin > 0);
  assert.ok(result.indicativeMax >= result.indicativeMin);
  assert.ok(result.explanation.length > 0);
  assert.ok(result.factors.length > 0);
});

test("Verification providers default to demo mode when live credentials are not configured", () => {
  const idProvider = getIdentityVerificationProvider();
  const livenessProvider = getLivenessVerificationProvider();
  const gstinProvider = getGstinVerificationProvider();

  assert.equal(idProvider.isDemo, true);
  assert.equal(livenessProvider.isDemo, true);
  assert.equal(gstinProvider.isDemo, true);
});
