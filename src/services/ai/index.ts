import { resolveGeminiApiKey, resolveGeminiModel } from "./gemini";
import type { AiProviderName, AiServiceStatus } from "./types";

export function getAiServiceStatus(): AiServiceStatus {
  const rawProvider = (process.env.AI_PROVIDER || "").toLowerCase();
  const geminiKey = resolveGeminiApiKey();
  const model = resolveGeminiModel();

  if (geminiKey && (rawProvider === "gemini" || rawProvider === "")) {
    return {
      provider: "gemini",
      model,
      isLiveProviderConfigured: true,
      modeLabel: `Connected (gemini · ${model})`,
    };
  }

  if (
    geminiKey &&
    (rawProvider === "openai" || rawProvider === "anthropic")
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
      "Structured Intelligence Mode (GEMINI_API_KEY not configured — deterministic rules & platform data)",
  };
}

export * from "./types";
export * from "./gemini";
