// Docs:
//   Thinking guide       : https://aistudio.google.com/docs/thinking
//   thinkingConfig field : https://aistudio.google.com/api-reference/generate-content#ThinkingConfig
//   UsageMetadata fields : https://aistudio.google.com/api-reference/generate-content#UsageMetadata

import { GoogleGenAI, ThinkingLevel } from "@google/genai";

export interface ThinkingReport {
  /** Tokens the model spent reasoning internally before answering. */
  thoughtsTokenCount: number;
  /** Tokens in the visible answer. */
  candidatesTokenCount: number;
  /** The final answer text. */
  answer: string;
}

/**
 * TODO:
 *   Gemini 3 models can "think" before answering — invisible reasoning
 *   tokens that improve answer quality on hard problems. You control the
 *   effort via config.thinkingConfig.thinkingLevel (ThinkingLevel enum).
 *
 *   Level semantics (gemini-3.5-flash-lite supports all four; its default is MINIMAL):
 *     MINIMAL  = near-off thinking (fastest, cheapest)
 *     LOW      = light reasoning
 *     MEDIUM   = balanced
 *     HIGH     = deepest reasoning (slowest, most thinking tokens)
 *   (The numeric thinkingBudget is the Gemini 2.5 control; prefer thinkingLevel on Gemini 3.)
 *
 *   1. Call ai.models.generateContent({
 *        model: "gemini-3.5-flash-lite",
 *        contents: "A train leaves NYC at 8:00 AM traveling 60 mph. Another leaves Boston at 9:00 AM traveling 70 mph toward NYC. The cities are 215 miles apart. At what time do they meet?",
 *        config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }, maxOutputTokens: 2048 },
 *      })
 *   2. Read usage.thoughtsTokenCount + usage.candidatesTokenCount from
 *      response.usageMetadata.
 *   3. Return { thoughtsTokenCount, candidatesTokenCount, answer: response.text }.
 */
export default async function run(): Promise<ThinkingReport> {
  throw new Error("TODO: enable thinking and report usage breakdown. Read exercise.md.");
}
