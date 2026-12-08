// Docs:
//   SDK README    : https://github.com/googleapis/js-genai
//   Usage metadata: https://aistudio.google.com/api-reference/generate-content#UsageMetadata
//   Pricing       : https://aistudio.google.com/docs/pricing

import { GoogleGenAI } from "@google/genai";

export interface UsageReport {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  /** Estimated cost in USD using gemini-3.5-flash-lite rates ($0.30 in / $2.50 out per 1M). */
  estimatedCostUSD: number;
}

/**
 * TODO:
 *   1. Call ai.models.generateContent({
 *        model: "gemini-3.5-flash-lite",
 *        contents: "Summarize the plot of Romeo and Juliet in 3 sentences.",
 *        config: { maxOutputTokens: 256 },
 *      })
 *   2. Read `response.usageMetadata` — fields are camelCase:
 *        - promptTokenCount      (input tokens)
 *        - candidatesTokenCount  (output tokens)
 *        - totalTokenCount       (input + output)
 *   3. Compute estimatedCostUSD using flash-lite rates:
 *        input  = $0.30 per 1M tokens
 *        output = $2.50 per 1M tokens
 *   4. Return { inputTokens, outputTokens, totalTokens, estimatedCostUSD }.
 */
export default async function run(): Promise<UsageReport> {
  throw new Error("TODO: implement the usage + cost report. Read exercise.md for context.");
}
