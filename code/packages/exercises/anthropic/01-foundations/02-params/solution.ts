import Anthropic from "@anthropic-ai/sdk";
import type { Message } from "@anthropic-ai/sdk/resources/messages/messages";

export interface ParamsResult {
  truncated: Message;
  stopped: Message;
  lowEffort: Message;
  highEffort: Message;
}

export default async function run(): Promise<ParamsResult> {
  const client = new Anthropic();
  const model = "claude-haiku-5-5";

  // 1. max_tokens: a hard cap. The model is cut mid-answer -> stop_reason "max_tokens".
  const truncated = await client.messages.create({
    model,
    max_tokens: 30,
    system: "You are a concise technical writer.",
    output_config: { effort: "low" },
    messages: [
      {
        role: "user",
        content: "Explain in detail how HTTP caching works, including ETags and Cache-Control.",
      },
    ],
  });

  // 2. stop_sequences: the model stops right before emitting "5" -> stop_reason "stop_sequence".
  const stopped = await client.messages.create({
    model,
    max_tokens: 100,
    stop_sequences: ["5"],
    output_config: { effort: "low" },
    messages: [
      {
        role: "user",
        content: "Count from 1 to 10 with digits separated by commas. Output nothing else.",
      },
    ],
  });

  // 3 + 4. output_config.effort: same question, different reasoning budget.
  const question =
    "A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost? Answer in one sentence.";

  const lowEffort = await client.messages.create({
    model,
    max_tokens: 1500,
    output_config: { effort: "low" },
    messages: [{ role: "user", content: question }],
  });

  const highEffort = await client.messages.create({
    model,
    max_tokens: 3000,
    output_config: { effort: "high" },
    messages: [{ role: "user", content: question }],
  });

  return { truncated, stopped, lowEffort, highEffort };
}
