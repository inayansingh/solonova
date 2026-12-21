export type AiProviderName = "none" | "gemini" | "openai" | "anthropic";

export interface AiServiceStatus {
  provider: AiProviderName;
  model: string;
  isLiveProviderConfigured: boolean;
  modeLabel: string;
}

export interface StructuredAiResponse<T> {
  promptVersion: string;
  provider: string;
  isLiveAi: boolean;
  confidence: "low" | "medium" | "high";
  limitations: string;
  data: T;
}
