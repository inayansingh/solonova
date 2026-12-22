import type { AiProviderName, AiServiceStatus } from "./types";

export function getAiServiceStatus(): AiServiceStatus {
  const rawProvider = (process.env.AI_PROVIDER || "none").toLowerCase();
  const hasKey = Boolean(process.env.AI_API_KEY?.trim());
  const model = process.env.AI_MODEL?.trim() || "rules-engine-fallback";

  if (
    hasKey &&
    (rawProvider === "gemini" ||
      rawProvider === "openai" ||
      rawProvider === "anthropic")
  ) {
    return {
      provider: rawProvider as AiProviderName,
      model,
      isLiveProviderConfigured: true,
      modeLabel: `Connected (${rawProvider} · ${model})`,
    };
  }

  return {
    provider: "none",
    model: "solonova-structured-v1",
    isLiveProviderConfigured: false,
    modeLabel:
      "Structured Intelligence Mode (AI_PROVIDER=none — deterministic rules & platform data, no external LLM key required)",
  };
}

export * from "./types";
