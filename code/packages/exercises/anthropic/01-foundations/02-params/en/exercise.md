# Exercise 02 — Request parameters: length, stopping and effort

## Concept

The parameters you pass to `messages.create` are not cosmetic — **they change how the model behaves and what you pay**. Four of them matter from day one:

1. **`max_tokens`** — a hard cap on output tokens. When the model hits it, it is cut mid-answer and `stop_reason` is `"max_tokens"`. Treat it as a defense against runaway cost, and **always check `stop_reason`**: a truncated answer looks like a normal one.
2. **`stop_sequences`** — strings that make the model stop as soon as it would emit them. The match is NOT included in the output, `stop_reason` becomes `"stop_sequence"` and `response.stop_sequence` tells you which one fired. Useful for delimiters and structured formats.
3. **`system`** — instructions about role, tone and format, kept apart from the user's message.
4. **`output_config.effort`** (`"low" | "medium" | "high" | "xhigh" | "max"`) — how much work the model puts into the answer. Claude Haiku 5.5 uses **adaptive thinking by default** (default effort: `medium`), so it decides when to reason before answering. Lower effort means fewer thinking tokens, lower latency and lower cost; higher effort is for harder problems.

**Why no `temperature`, `top_p` or `top_k`?** Older tutorials (including the previous version of this exercise) used `temperature: 0` for "deterministic" and `0.9` for "creative". Current models and the current API version **reject these sampling parameters with a 400 error**, even at their default value. There is no replacement setting: you steer the output with the prompt, `system`, and `effort`, not by tuning the sampler. If you port old code, delete them.

Thinking tokens are billed as output tokens and count against `max_tokens`. That is why a very small `max_tokens` combined with a high effort can leave you with no text at all. And response `content` can contain `thinking` blocks before the `text` block, so **find the text block by `.type`** instead of assuming `content[0]`.

## Docs & references

1. **Messages API reference** — `max_tokens`, `stop_sequences`, `system`, `stop_reason`:
   → https://platform.claude.com/docs/en/api/messages
2. **Effort** — what `output_config.effort` does and how it interacts with thinking:
   → https://platform.claude.com/docs/en/build-with-claude/effort
3. **SDK README (TypeScript)** — how to pass params to the call:
   → https://github.com/anthropics/anthropic-sdk-typescript
4. **Models overview** — model IDs, max output and pricing:
   → https://platform.claude.com/docs/en/models/overview

> Tip: the SDK ships TS types. Hover over the object you pass to `messages.create` — you'll see every optional param typed.

## Your task

Open `starter.ts`. The `run` function must make **FOUR calls** to `claude-haiku-5-5`:

1. **`truncated`**: pass a `system` prompt and a small `max_tokens` (≤ 50) while asking for a long answer, so the model is cut off. Use `output_config: { effort: "low" }` so no tokens are spent on thinking.
2. **`stopped`**: pass `stop_sequences: ["5"]` and ask the model to count from 1 to 10 with digits separated by commas. It should stop before the `5`.
3. **`lowEffort`**: ask a small reasoning question (for example, the bat-and-ball problem) with `output_config: { effort: "low" }`.
4. **`highEffort`**: ask the SAME question with `output_config: { effort: "high" }`. Use a roomy `max_tokens` (a few thousand) so thinking never starves the answer.

Do **not** send `temperature`, `top_p` or `top_k`. Return `{ truncated, stopped, lowEffort, highEffort }`.

## How to verify

```bash
# From code/, with ANTHROPIC_API_KEY configured:
aidev verify 02-params
```

The tests check:
- You made exactly FOUR API calls, all with a Claude Haiku model.
- None of them sends `temperature`, `top_p` or `top_k`.
- One call has `max_tokens ≤ 50` and ended with `stop_reason: "max_tokens"`.
- One call uses a `system` prompt.
- One call uses `stop_sequences` and ended with `stop_reason: "stop_sequence"`.
- One call uses effort `low` and another effort `high`.
- Every call has a non-empty `user` message and reports token usage.
- The effort calls returned a text block.

## Extra concept (optional)

Print `usage.output_tokens` and `usage.output_tokens_details.thinking_tokens` for `lowEffort` and `highEffort`. On an easy question the difference is small, because adaptive thinking only reasons when it decides it needs to. Try a harder question and compare cost and latency.

Another experiment: set `max_tokens: 30` together with `effort: "high"` on a hard question. Look at `stop_reason` and at which block types came back.
