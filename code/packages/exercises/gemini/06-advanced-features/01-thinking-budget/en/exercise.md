# Exercise 01 — Thinking tokens and thinkingLevel

## Concept

Gemini 3 models can generate **reasoning tokens** internally before emitting the visible answer. Think of it as scratch-paper work that the model does but doesn't show. It improves quality on multi-step math, logic, and code-generation tasks — at the cost of extra (invisible) output tokens.

On Gemini 3 the control surface is `config.thinkingConfig.thinkingLevel`:

| Level | Meaning |
|---|---|
| `MINIMAL` | Near-off thinking — fastest and cheapest (the default for `gemini-3.5-flash-lite`) |
| `LOW` | Light reasoning |
| `MEDIUM` | Balanced (the default for `gemini-3.6-flash` and `gemini-3.8-flash`) |
| `HIGH` | Deepest reasoning — slowest, most thinking tokens |

Not every model accepts every level: `gemini-3.8-flash` rejects `MINIMAL`, for example. The older numeric `thinkingBudget` (tokens; `0` = off, `-1` = dynamic) is the Gemini 2.5 control. Some Gemini 3 models still accept it, but `gemini-3.5-flash-lite` rejects `thinkingBudget: 0` with a 400 error, so prefer `thinkingLevel`.

When thinking is on, `response.usageMetadata.thoughtsTokenCount` reports how many tokens were "spent" internally. **Thinking tokens are billed at the output rate and count against `maxOutputTokens`** — include them in cost estimates and leave room for them in the cap.

In this exercise you solve a multi-step word problem where thinking meaningfully helps, and inspect the usage breakdown to see thinking vs visible output.

## Docs & references

1. [Thinking guide](https://aistudio.google.com/docs/thinking) — when thinking helps, levels per model, cost math
2. [`ThinkingConfig`](https://aistudio.google.com/api-reference/generate-content#ThinkingConfig) — field reference
3. [`UsageMetadata.thoughtsTokenCount`](https://aistudio.google.com/api-reference/generate-content#UsageMetadata) — where to read thinking usage

## Your task

1. Call `generateContent` with:
   - `model`: `"gemini-3.5-flash-lite"`
   - `contents`: a multi-step word problem that benefits from reasoning (the starter includes one about trains meeting)
   - `config.thinkingConfig.thinkingLevel`: `ThinkingLevel.LOW` (import `ThinkingLevel` from `@google/genai`)
   - `config.maxOutputTokens`: `2048` (thinking tokens count against this cap)
2. Read `response.usageMetadata`. Extract:
   - `thoughtsTokenCount`
   - `candidatesTokenCount`
3. Return `{ thoughtsTokenCount, candidatesTokenCount, answer: response.text }`.

## How to verify

```bash
aidev verify 01-thinking-budget
```

Tests check:
- Exactly 1 `generateContent` call
- Request `config.thinkingConfig.thinkingLevel` is `LOW`, `MEDIUM` or `HIGH`
- Model is `gemini-3.*`
- Return has all three fields in the right types
- **`thoughtsTokenCount > 0`** — thinking was actually used
- `candidatesTokenCount > 0` and `answer` is non-empty

## Extra concept (optional)

A trap: people see that `candidatesTokenCount + promptTokenCount < totalTokenCount` and assume they're being double-billed. They aren't — the gap is `thoughtsTokenCount`. Your cost model must account for thinking or it'll silently under-count.

When is thinking worth it? Rough rule:
- **Yes**: math reasoning, multi-step code, hypothesis generation, rule-based decisions.
- **No**: simple summarization, keyword extraction, classification, formatting tasks.

Try the same prompt at `MINIMAL`, `LOW`, `MEDIUM` and `HIGH` and compare `thoughtsTokenCount` — on a problem like this one it goes from zero to around two thousand tokens. If it's consistently high for tasks where you don't need it, lower the level for those prompts.

In agent loops, thinking in the planner step (e.g., exercise 03 of track 05) is often worth it; in leaf tool-call turns it's usually waste.
