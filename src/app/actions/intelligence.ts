"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedProfile } from "@/lib/supabase/auth";
import { generateGeminiJson, getAiServiceStatus } from "@/services/ai";
import {
  generateCampaignStrategy,
  generateContentStrategy,
  parseNaturalLanguageDiscoveryQuery,
} from "@/services/intelligence/assistants";

const discoveryInputSchema = z.object({
  query: z.string().trim().min(3, "Enter a description of the creators you need").max(400),
});

const campaignStrategySchema = z.object({
  objective: z.string().trim().min(2),
  budgetInr: z.coerce.number().int().min(5000).max(50000000),
  platform: z.enum(["instagram", "youtube", "linkedin", "multi_platform"]),
  targetAudience: z.string().trim().max(300).optional().or(z.literal("")),
});

const contentStrategySchema = z.object({
  brandName: z.string().trim().min(2).max(120),
  productOrTopic: z.string().trim().min(2).max(200),
  objective: z.string().trim().min(2).max(120),
  tone: z.string().trim().max(100).optional().or(z.literal("")),
});

export interface MatchedCreatorCard {
  userId: string;
  displayName: string;
  primaryCategory: string;
  mainNiche: string;
  city: string;
  state: string;
  primaryPlatforms: string[];
  dataCompletenessScore: number | null;
  followersCount: number | null;
  engagementRate: number | null;
}

export async function runCreatorDiscoveryAssistantAction(
  rawInput: z.input<typeof discoveryInputSchema>,
) {
  await requireAuthenticatedProfile();
  const parsed = discoveryInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid query" };
  }

  const interpreted = parseNaturalLanguageDiscoveryQuery(parsed.data.query);
  const { category, location, keywords } = interpreted.data;

  const supabase = await createClient();
  let dbQuery = supabase
    .from("creator_profiles")
    .select(
      "user_id, display_name, primary_category, main_niche, city, state, primary_platforms",
    )
    .eq("onboarding_completed", true)
    .eq("profile_visibility", "public")
    .limit(24);

  if (category) {
    dbQuery = dbQuery.eq("primary_category", category);
  }
  if (location) {
    dbQuery = dbQuery.or(`city.ilike.%${location}%,state.ilike.%${location}%`);
  }

  const { data: profiles, error } = await dbQuery;
  if (error) return { error: error.message };

  let filtered = profiles ?? [];
  if (filtered.length === 0 && (category || location)) {
    // Broaden to keyword match if strict category+city returned 0
    const { data: fallback } = await supabase
      .from("creator_profiles")
      .select(
        "user_id, display_name, primary_category, main_niche, city, state, primary_platforms",
      )
      .eq("onboarding_completed", true)
      .eq("profile_visibility", "public")
      .limit(24);
    filtered = (fallback ?? []).filter((p) => {
      const hay =
        `${p.display_name} ${p.primary_category} ${p.main_niche} ${p.city} ${p.state}`.toLowerCase();
      return keywords.some((k) => hay.includes(k));
    });
  }

  const userIds = filtered.map((p) => p.user_id);
  const [{ data: metricsRows }, { data: intelRows }] =
    userIds.length > 0
      ? await Promise.all([
          supabase
            .from("creator_social_metrics")
            .select("user_id, followers_count, engagement_rate")
            .in("user_id", userIds),
          supabase
            .from("creator_intelligence_summaries")
            .select("user_id, data_completeness_score")
            .in("user_id", userIds),
        ])
      : [{ data: [] }, { data: [] }];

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

  const matches: MatchedCreatorCard[] = filtered.map((p) => ({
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

  return {
    interpreted,
    matches,
  };
}

export async function runCampaignStrategistAction(
  rawInput: z.input<typeof campaignStrategySchema>,
) {
  await requireAuthenticatedProfile();
  const parsed = campaignStrategySchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const aiStatus = getAiServiceStatus();
  if (aiStatus.isLiveProviderConfigured && aiStatus.provider === "gemini") {
    const geminiSchema = z.object({
      recommendedCategories: z.array(z.string()).min(1).max(6),
      recommendedFormats: z.array(z.string()).min(1).max(6),
      suggestedDeliverables: z.string().min(5),
      campaignStructure: z.array(z.string()).min(1).max(6),
      budgetAllocation: z
        .array(
          z.object({
            item: z.string(),
            sharePct: z.number().min(0).max(100),
            amountInr: z.number().min(0),
          }),
        )
        .min(1),
      considerations: z.array(z.string()).min(1).max(6),
    });

    const geminiResult = await generateGeminiJson({
      systemPrompt:
        "You are SoloNova Campaign Strategist for Indian influencer marketing. Return ONLY valid JSON matching the schema. Do not invent fake benchmarks or metrics.",
      userPrompt: `Objective: ${parsed.data.objective}\nBudget (INR): ${parsed.data.budgetInr}\nPlatform: ${parsed.data.platform}\nTarget Audience: ${parsed.data.targetAudience || "General Indian audience"}`,
      schema: geminiSchema,
    });

    if (geminiResult.ok) {
      return {
        plan: {
          promptVersion: "gemini-campaign-strategist-v1",
          provider: `gemini · ${geminiResult.model}`,
          isLiveAi: true,
          confidence: "high" as const,
          limitations:
            "AI-generated strategic recommendation. Validate creator availability and pricing inside SoloNova Marketplace.",
          data: geminiResult.data,
        },
      };
    }
  }

  const plan = generateCampaignStrategy({
    objective: parsed.data.objective,
    budgetInr: parsed.data.budgetInr,
    platform: parsed.data.platform,
    targetAudience: parsed.data.targetAudience || "",
  });

  return { plan };
}

export async function runContentStrategistAction(
  rawInput: z.input<typeof contentStrategySchema>,
) {
  await requireAuthenticatedProfile();
  const parsed = contentStrategySchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const aiStatus = getAiServiceStatus();
  if (aiStatus.isLiveProviderConfigured && aiStatus.provider === "gemini") {
    const geminiSchema = z.object({
      campaignConcepts: z.array(z.string()).min(1).max(5),
      reelIdeas: z.array(z.string()).min(1).max(5),
      storySequence: z.array(z.string()).min(1).max(5),
      hooks: z.array(z.string()).min(1).max(5),
      captions: z.array(z.string()).min(1).max(5),
      editableBrief: z.string().min(10),
    });

    const geminiResult = await generateGeminiJson({
      systemPrompt:
        "You are SoloNova Content Strategist for Indian creator campaigns. Return ONLY valid JSON matching the schema, including ASCI paid partnership disclosure guidance.",
      userPrompt: `Brand: ${parsed.data.brandName}\nProduct/Topic: ${parsed.data.productOrTopic}\nObjective: ${parsed.data.objective}\nTone: ${parsed.data.tone || "authentic & informative"}`,
      schema: geminiSchema,
    });

    if (geminiResult.ok) {
      return {
        draft: {
          promptVersion: "gemini-content-strategist-v1",
          provider: `gemini · ${geminiResult.model}`,
          isLiveAi: true,
          confidence: "high" as const,
          limitations:
            "AI-generated creative brief draft. Adapt to brand guidelines before publishing.",
          data: geminiResult.data,
        },
      };
    }
  }

  const draft = generateContentStrategy({
    brandName: parsed.data.brandName,
    productOrTopic: parsed.data.productOrTopic,
    objective: parsed.data.objective,
    tone: parsed.data.tone || "authentic & informative",
  });

  return { draft };
}
