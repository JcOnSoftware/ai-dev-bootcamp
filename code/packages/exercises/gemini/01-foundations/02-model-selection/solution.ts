// Docs:
//   SDK README  : https://github.com/googleapis/js-genai
//   Models list : https://aistudio.google.com/docs/models
//   Pricing     : https://aistudio.google.com/docs/pricing

import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";

export default async function run(): Promise<{
  flashLite: GenerateContentResponse;
  flash: GenerateContentResponse;
}> {
  const ai = new GoogleGenAI({ apiKey: process.env["GEMINI_API_KEY"] });
  const prompt = "Explain what an API is in one sentence.";
  // Gemini 3 models think by default and thinking tokens count against
  // maxOutputTokens. "minimal" keeps both models answering directly so the
  // comparison is about model tier, not reasoning effort.
  const config = { maxOutputTokens: 128, thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL } };

  const flashLite = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
    config,
  });

  const flash = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: prompt,
    config,
  });

  return { flashLite, flash };
}
