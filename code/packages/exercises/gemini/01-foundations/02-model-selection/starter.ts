// Docs:
//   SDK README  : https://github.com/googleapis/js-genai
//   Models list : https://aistudio.google.com/docs/models
//   Pricing     : https://aistudio.google.com/docs/pricing

import { GoogleGenAI } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";

/**
 * TODO:
 *   Make TWO calls with the SAME prompt but DIFFERENT models so you can
 *   compare cost vs quality yourself:
 *     - "gemini-3.5-flash-lite"  → cheapest ($0.30 / $2.50 per 1M)
 *     - "gemini-3.6-flash"        → more capable ($0.75 / $3.75 per 1M until 2026-12-31, then $1.50 / $7.50)
 *
 *   Use prompt: "Explain what an API is in one sentence."
 *   Cap responses with config.maxOutputTokens: 128 and set
 *   config.thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL } (import
 *   ThinkingLevel from "@google/genai") — Gemini 3 models think by default and
 *   thinking tokens count against maxOutputTokens.
 *   Return both responses as { flashLite, flash }.
 */
export default async function run(): Promise<{
  flashLite: GenerateContentResponse;
  flash: GenerateContentResponse;
}> {
  throw new Error("TODO: implement two generateContent calls with different models. Read exercise.md.");
}
