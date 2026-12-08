// Docs:
//   SDK README  : https://github.com/openai/openai-node
//   API ref     : https://platform.openai.com/docs/api-reference/chat/create
//   Model IDs   : https://platform.openai.com/docs/models

import OpenAI from "openai";
import type { ChatCompletion } from "openai/resources/chat/completions";

/**
 * TODO:
 *   1. Create an OpenAI client.
 *   2. Make TWO separate API calls with the same prompt:
 *        - First call:  model "gpt-6-luna"
 *        - Second call: model "gpt-5.4-nano"
 *      Use the same prompt for both: "Explain what an API is in one sentence."
 *      Set max_completion_tokens to a reasonable value (e.g. 128) and
 *      reasoning_effort: "none" (both are reasoning models; see exercise.md).
 *   3. Return both responses as { luna: ChatCompletion, nano: ChatCompletion }.
 *
 * This lets you compare cost, latency and output between a current-generation small model
 * and the previous-generation nano model.
 */
export default async function run(): Promise<{ luna: ChatCompletion; nano: ChatCompletion }> {
  throw new Error("TODO: implement two API calls comparing gpt-6-luna vs gpt-5.4-nano. Read exercise.md for context.");
}
