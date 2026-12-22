import type { z } from "zod";

export type GeminiFailureReason =
  | "missing_key"
  | "rate_limited"
  | "invalid_key"
  | "timeout"
  | "invalid_response"
  | "provider_error";

export type GeminiResult<T> =
  | { ok: true; data: T; model: string }
  | { ok: false; reason: GeminiFailureReason; error: string };

export function resolveGeminiApiKey(): string | null {
  const key =
    process.env.GEMINI_API_KEY?.trim() || process.env.AI_API_KEY?.trim();
  return key && key.length > 0 ? key : null;
}

export function resolveGeminiModel(): string {
  return process.env.AI_MODEL?.trim() || "gemini-2.5-flash";
}

export async function generateGeminiJson<T>({
  systemPrompt,
  userPrompt,
  schema,
  timeoutMs = 12000,
}: {
  systemPrompt: string;
  userPrompt: string;
  schema: z.ZodType<T>;
  timeoutMs?: number;
}): Promise<GeminiResult<T>> {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    return {
      ok: false,
      reason: "missing_key",
      error: "GEMINI_API_KEY is not configured.",
    };
  }

  const model = resolveGeminiModel();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: "application/json",
        },
      }),
      signal: controller.signal,
    });

    if (response.status === 429) {
      return {
        ok: false,
        reason: "rate_limited",
        error: "Gemini API rate limit reached. Using structured fallback.",
      };
    }

    if (response.status === 401 || response.status === 403) {
      return {
        ok: false,
        reason: "invalid_key",
        error: "Gemini API key was rejected by the provider.",
      };
    }

    if (!response.ok) {
      return {
        ok: false,
        reason: "provider_error",
        error: `Gemini API returned HTTP ${response.status}.`,
      };
    }

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return {
        ok: false,
        reason: "invalid_response",
        error: "Gemini API returned an empty response.",
      };
    }

    const parsedJson = JSON.parse(rawText) as unknown;
    const validated = schema.safeParse(parsedJson);
    if (!validated.success) {
      return {
        ok: false,
        reason: "invalid_response",
        error: "Gemini response did not match the expected structured schema.",
      };
    }

    return { ok: true, data: validated.data, model };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return {
        ok: false,
        reason: "timeout",
        error: "Gemini API request timed out.",
      };
    }
    return {
      ok: false,
      reason: "provider_error",
      error: "Unable to reach Gemini API.",
    };
  } finally {
    clearTimeout(timer);
  }
}
