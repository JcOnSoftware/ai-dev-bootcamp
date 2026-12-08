// Docs:
//   URL context guide : https://aistudio.google.com/docs/url-context
//   Built-in tools    : https://aistudio.google.com/docs/function-calling#built-in-tools

import { GoogleGenAI } from "@google/genai";

export interface UrlContextResult {
  answer: string;
  toolRequested: boolean;
  mentionsTopic: boolean;
}

export default async function run(): Promise<UrlContextResult> {
  const ai = new GoogleGenAI({ apiKey: process.env["GEMINI_API_KEY"] });

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents:
      "Using https://github.com/googleapis/js-genai as a reference, which Google AI models and APIs does this SDK let you call? Quote one short phrase.",
    config: {
      tools: [{ urlContext: {} }],
      maxOutputTokens: 400,
    },
  });

  const answer = response.text ?? "";
  return {
    answer,
    toolRequested: true,
    mentionsTopic: /gemini/i.test(answer),
  };
}
