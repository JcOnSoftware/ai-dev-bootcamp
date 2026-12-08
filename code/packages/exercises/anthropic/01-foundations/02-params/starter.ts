// Docs:
//   SDK README  : https://github.com/anthropics/anthropic-sdk-typescript
//   API ref     : https://platform.claude.com/docs/en/api/messages
//   Effort      : https://platform.claude.com/docs/en/build-with-claude/effort
//   Model IDs   : https://platform.claude.com/docs/en/models/overview

import Anthropic from "@anthropic-ai/sdk";
import type { Message } from "@anthropic-ai/sdk/resources/messages/messages";

export interface ParamsResult {
  truncated: Message;
  stopped: Message;
  lowEffort: Message;
  highEffort: Message;
}

/**
 * TODO:
 *   1. Instantiate an Anthropic client.
 *   2. Make FOUR calls to messages.create with claude-haiku-5-5:
 *        - truncated:  max_tokens <= 50 plus a `system` prompt, asking for a long answer
 *                      so the model is cut off (stop_reason "max_tokens").
 *        - stopped:    `stop_sequences: ["5"]`, asking it to count from 1 to 10
 *                      (stop_reason "stop_sequence").
 *        - lowEffort:  `output_config: { effort: "low" }` on a small reasoning question.
 *        - highEffort: `output_config: { effort: "high" }` on the SAME question.
 *   3. Do NOT send temperature / top_p / top_k (they return a 400 now).
 *   4. Return { truncated, stopped, lowEffort, highEffort }.
 *
 * If you get stuck: exercise.md, section "Docs & references".
 */
export default async function run(): Promise<ParamsResult> {
  throw new Error("TODO: implement the four calls. Read exercise.md for context.");
}
