// Docs:
//   Thinking guide       : https://aistudio.google.com/docs/thinking
//   thinkingConfig field : https://aistudio.google.com/api-reference/generate-content#ThinkingConfig
//   UsageMetadata fields : https://aistudio.google.com/api-reference/generate-content#UsageMetadata

import { GoogleGenAI, ThinkingLevel } from "@google/genai";

export interface ThinkingReport {
  thoughtsTokenCount: number;
  candidatesTokenCount: number;
  answer: string;
}

export default async function run(): Promise<ThinkingReport> {
  const ai = new GoogleGenAI({ apiKey: process.env["GEMINI_API_KEY"] });

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents:
      "A train leaves NYC at 8:00 AM traveling 60 mph. Another leaves Boston at 9:00 AM traveling 70 mph toward NYC. The cities are 215 miles apart. At what time do they meet?",
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      // Thinking tokens count against maxOutputTokens, so leave room for both.
      maxOutputTokens: 2048,
    },
  });

  const usage = response.usageMetadata ?? {};
  return {
    thoughtsTokenCount: usage.thoughtsTokenCount ?? 0,
    candidatesTokenCount: usage.candidatesTokenCount ?? 0,
    answer: response.text ?? "",
  };
}
