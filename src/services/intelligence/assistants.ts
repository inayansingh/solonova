import { formatInr } from "@/services/pricing/pricing-engine";
import type { StructuredAiResponse } from "@/services/ai/types";

export interface DiscoveryFilters {
  keywords: string[];
  category: string | null;
  location: string | null;
  platform: string | null;
  explanation: string;
}

const KNOWN_CITIES = [
  "mumbai",
  "delhi",
  "bengaluru",
  "bangalore",
  "chandigarh",
  "hyderabad",
  "pune",
  "chennai",
  "kolkata",
  "jaipur",
  "ahmedabad",
  "lucknow",
  "kochi",
  "indore",
  "surat",
  "goa",
];

const CATEGORY_KEYWORDS: Array<[string, string[]]> = [
  ["Food & Dining", ["food", "restaurant", "dining", "cafe", "recipe", "chef", "culinary"]],
  ["Fashion & Style", ["fashion", "apparel", "style", "clothing", "outfit", "ethnic"]],
  ["Beauty & Skincare", ["beauty", "skincare", "makeup", "cosmetic", "grooming"]],
  ["Tech & Gadgets", ["tech", "gadget", "software", "app", "saas", "electronics"]],
  ["Fitness & Wellness", ["fitness", "gym", "yoga", "wellness", "health", "nutrition"]],
  ["Travel & Hospitality", ["travel", "hotel", "resort", "trip", "tourism", "hospitality"]],
  ["Finance & Business", ["finance", "fintech", "investing", "business", "startup"]],
  ["Education & Skills", ["education", "edtech", "learning", "tutorial", "career"]],
  ["Entertainment & Comedy", ["comedy", "entertainment", "skit", "music", "film"]],
  ["Parenting & Family", ["parenting", "family", "mom", "baby", "kids"]],
  ["Automotive", ["auto", "car", "bike", "ev", "automotive"]],
  ["Lifestyle", ["lifestyle", "home", "decor", "vlog"]],
];

export function parseNaturalLanguageDiscoveryQuery(
  query: string,
): StructuredAiResponse<DiscoveryFilters> {
  const lower = query.toLowerCase();

  let detectedCity: string | null = null;
  for (const city of KNOWN_CITIES) {
    if (lower.includes(city)) {
      detectedCity = city === "bangalore" ? "Bengaluru" : city.charAt(0).toUpperCase() + city.slice(1);
      break;
    }
  }

  let detectedCategory: string | null = null;
  for (const [cat, words] of CATEGORY_KEYWORDS) {
    if (words.some((w) => lower.includes(w))) {
      detectedCategory = cat;
      break;
    }
  }

  let detectedPlatform: string | null = null;
  if (lower.includes("youtube")) detectedPlatform = "YouTube";
  else if (lower.includes("linkedin")) detectedPlatform = "LinkedIn";
  else if (lower.includes("instagram") || lower.includes("reel")) {
    detectedPlatform = "Instagram";
  }

  const stopWords = new Set([
    "i", "need", "want", "looking", "for", "creators", "creator", "influencers",
    "influencer", "in", "with", "a", "an", "the", "strong", "local", "audience",
    "and", "or", "to", "promote", "my", "our", "launch", "campaign", "good",
  ]);

  const keywords = lower
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w))
    .slice(0, 6);

  const parts: string[] = [];
  if (detectedCategory) parts.push(`Category: ${detectedCategory}`);
  if (detectedCity) parts.push(`Location: ${detectedCity}`);
  if (detectedPlatform) parts.push(`Platform: ${detectedPlatform}`);
  if (keywords.length > 0) parts.push(`Keywords: ${keywords.join(", ")}`);

  return {
    promptVersion: "discovery-parser-v1.0",
    provider: "solonova-structured-v1",
    isLiveAi: false,
    confidence: detectedCategory || detectedCity ? "high" : "medium",
    limitations:
      "Matches only against creators currently saved in the SoloNova PostgreSQL database.",
    data: {
      keywords,
      category: detectedCategory,
      location: detectedCity,
      platform: detectedPlatform,
      explanation:
        parts.length > 0
          ? `Translated query into database filters — ${parts.join(" · ")}.`
          : "No specific city or category detected; searching across all public creator profiles.",
    },
  };
}

export interface CampaignStrategyPlan {
  recommendedCategories: string[];
  recommendedFormats: string[];
  suggestedDeliverables: string;
  campaignStructure: string[];
  budgetAllocation: Array<{ item: string; sharePct: number; amountInr: number }>;
  considerations: string[];
}

export function generateCampaignStrategy(input: {
  objective: string;
  budgetInr: number;
  platform: string;
  targetAudience: string;
}): StructuredAiResponse<CampaignStrategyPlan> {
  const budget = Math.max(5000, input.budgetInr);
  const isLaunch = input.objective.toLowerCase().includes("launch");
  const isUgc = input.objective.toLowerCase().includes("ugc");

  const recommendedFormats = isUgc
    ? ["UGC Video (9:16)", "Product Demo Cutdowns", "Raw Testimonial Clips"]
    : input.platform === "youtube"
      ? ["YouTube Shorts", "YouTube Integration (60–90s)", "Pinned Comment CTA"]
      : ["Instagram Reel (30–45s)", "3-Frame Story Sequence with Link", "Carousel Breakdown"];

  const suggestedDeliverables = isUgc
    ? "3–5 creators delivering 2 UGC videos each with 90-day paid usage rights"
    : isLaunch
      ? "2 anchor creators (1× Reel + 3 Stories) + 3 micro-creators (1× Reel each)"
      : "3–4 niche creators delivering 1× Reel + Story amplification";

  const budgetAllocation = [
    {
      item: "Primary Creator Deliverables",
      sharePct: 65,
      amountInr: Math.round(budget * 0.65),
    },
    {
      item: "Story / Secondary Amplification & Usage Rights",
      sharePct: 20,
      amountInr: Math.round(budget * 0.2),
    },
    {
      item: "Contingency / Top-Performer Boost Buffer",
      sharePct: 15,
      amountInr: Math.round(budget * 0.15),
    },
  ];

  return {
    promptVersion: "campaign-strategist-v1.0",
    provider: "solonova-structured-v1",
    isLiveAi: false,
    confidence: "medium",
    limitations:
      "Strategy is generated from structured campaign planning heuristics and budget tiers; validate creator-level rates in Pricing Intelligence before publishing.",
    data: {
      recommendedCategories: isLaunch
        ? ["Lifestyle", "Beauty & Skincare", "Tech & Gadgets"]
        : ["Food & Dining", "Fashion & Style", "Lifestyle"],
      recommendedFormats,
      suggestedDeliverables,
      campaignStructure: [
        `Week 1: Publish brief targeting "${input.targetAudience || "core audience"}" and shortlist verified creators.`,
        "Week 2: Align on hooks, scripts, and usage rights inside SoloNova Collaboration Workspaces.",
        "Week 3: Review content drafts, request revisions if needed, and approve final deliverables.",
        "Week 4: Stagger creator publishing dates and review delivered metrics.",
      ],
      budgetAllocation,
      considerations: [
        `Total planned budget: ${formatInr(budget)}. Keep 15% buffer for usage-rights extensions on high-performing Reels.`,
        "Prioritise creators with verified identity/liveness and high social data completeness.",
        "Specify revision rounds (recommended: 2) and exclusivity window clearly in the brief.",
      ],
    },
  };
}

export interface ContentStrategyDraft {
  campaignConcepts: string[];
  reelIdeas: string[];
  storySequence: string[];
  hooks: string[];
  captions: string[];
  editableBrief: string;
}

export function generateContentStrategy(input: {
  brandName: string;
  productOrTopic: string;
  objective: string;
  tone: string;
}): StructuredAiResponse<ContentStrategyDraft> {
  const brand = input.brandName.trim() || "Your Brand";
  const topic = input.productOrTopic.trim() || "flagship offering";
  const tone = input.tone.trim() || "authentic & informative";

  return {
    promptVersion: "content-strategist-v1.0",
    provider: "solonova-structured-v1",
    isLiveAi: false,
    confidence: "medium",
    limitations:
      "Drafts are editable starting points generated for creator collaboration; never auto-published.",
    data: {
      campaignConcepts: [
        `"Real Routine" Integration: Show how ${topic} fits naturally into a creator's daily workflow.`,
        `"Myth vs. Reality" Breakdown: Address one common audience misconception before introducing ${brand}.`,
        `"7-Day Honest Check-In": Document first impressions and practical outcomes over a week.`,
      ],
      reelIdeas: [
        `30s Problem → Solution Reel featuring ${topic} in the first 3 seconds (${tone} tone).`,
        `POV / Day-in-the-Life transition highlighting 2–3 concrete benefits of ${brand}.`,
      ],
      storySequence: [
        "Frame 1: Relatable question/poll to warm up audience engagement.",
        `Frame 2: Behind-the-scenes demo of ${topic} in action.`,
        `Frame 3: Clear CTA sticker / link with ${brand} offer or landing page.`,
      ],
      hooks: [
        `"I tested ${topic} for a week — here's what actually stood out."`,
        `"If you're still doing [common mistake], watch this before you buy."`,
        `"Three details about ${brand} most people miss at first glance."`,
      ],
      captions: [
        `Keeping it ${tone.toLowerCase()} with ${brand} — here's how ${topic} fits into my week. Save this for later and let me know your questions below. #ad #${brand.replace(/\s+/g, "")}`,
      ],
      editableBrief: `Campaign Brief for ${brand}\nObjective: ${input.objective}\nFocus: ${topic}\nTone: ${tone}\n\nDeliverable Guidance:\n- Lead with a clear 3-second visual hook.\n- Demonstrate ${topic} in an authentic everyday setting.\n- Include clear partnership disclosure (#ad / paid partnership).`,
    },
  };
}

export interface GrowthRecommendation {
  title: string;
  recommendation: string;
  supportingData: string;
  limitation: string;
}

export function generateBusinessGrowthInsights(stats: {
  totalCampaigns: number;
  publishedCampaigns: number;
  totalApplications: number;
  activeCollaborations: number;
  completedCollaborations: number;
  totalCommittedBudgetInr: number;
}): StructuredAiResponse<GrowthRecommendation[]> {
  const recommendations: GrowthRecommendation[] = [];

  if (stats.totalCampaigns === 0) {
    recommendations.push({
      title: "Launch Your First Structured Brief",
      recommendation:
        "Create and publish your first campaign brief with clear deliverables and budget bands to start receiving creator proposals.",
      supportingData: "0 campaigns currently recorded for this account.",
      limitation:
        "No historical campaign performance data exists yet to benchmark creator response rates.",
    });
  } else {
    if (stats.publishedCampaigns > 0 && stats.totalApplications === 0) {
      recommendations.push({
        title: "Broaden Discovery & Invite Matched Creators",
        recommendation:
          "Your published campaign(s) have not received applications yet. Use Creator Discovery and Pricing Intelligence to shortlist creators aligned with your budget.",
        supportingData: `${stats.publishedCampaigns} published campaign(s), 0 applications received.`,
        limitation:
          "Response rate depends on budget competitiveness, niche specificity, and application deadline.",
      });
    }

    if (stats.activeCollaborations > 0 && stats.completedCollaborations === 0) {
      recommendations.push({
        title: "Drive Active Collaborations Through Approval",
        recommendation:
          "Review submitted drafts promptly in Collaboration Workspaces so creators can publish on schedule and unlock completed campaign history.",
        supportingData: `${stats.activeCollaborations} active collaboration(s), 0 completed.`,
        limitation:
          "Conversion and ROI metrics are not calculated until post-publication performance data is connected.",
      });
    }

    if (stats.completedCollaborations > 0) {
      recommendations.push({
        title: "Calibrate Future Budgets With Completed Outcomes",
        recommendation:
          "Compare your completed collaboration fees against SoloNova Pricing Estimates to refine deliverable budgets for upcoming briefs.",
        supportingData: `${stats.completedCollaborations} completed collaboration(s) totalling ${formatInr(stats.totalCommittedBudgetInr)}.`,
        limitation:
          "ROI/conversion attribution requires external tracking links or UTM data not yet ingested.",
      });
    }
  }

  return {
    promptVersion: "growth-assistant-v1.0",
    provider: "solonova-structured-v1",
    isLiveAi: false,
    confidence: stats.completedCollaborations > 0 ? "medium" : "low",
    limitations:
      "Recommendations are derived strictly from your SoloNova campaign and collaboration records. ROI/conversions are not fabricated.",
    data: recommendations,
  };
}
