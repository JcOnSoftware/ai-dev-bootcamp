// Docs:
//   SDK README  : https://github.com/openai/openai-node
//   API ref     : https://platform.openai.com/docs/api-reference/chat/create
//   Model IDs   : https://platform.openai.com/docs/models

import OpenAI from "openai";
import type { ChatCompletion } from "openai/resources/chat/completions";

export default async function run(): Promise<{ luna: ChatCompletion; nano: ChatCompletion }> {
  const client = new OpenAI();

  const prompt = "Explain what an API is in one sentence.";

  const luna = await client.chat.completions.create({
    model: "gpt-6-luna",
    reasoning_effort: "none",
    max_completion_tokens: 128,
    messages: [{ role: "user", content: prompt }],
  });

  const nano = await client.chat.completions.create({
    model: "gpt-5.4-nano",
    reasoning_effort: "none",
    max_completion_tokens: 128,
    messages: [{ role: "user", content: prompt }],
  });

  return { luna, nano };
}
