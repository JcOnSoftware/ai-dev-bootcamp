# Exercise 02 — Choosing the right Gemini model

## Concept

Not every task needs the most expensive model. Gemini 3 spans several cost tiers (standard tier prices as of December 2026):

| Model | Input $/1M | Output $/1M | Use when |
|---|---|---|---|
| `gemini-3.5-flash-lite` | $0.30 | $2.50 | High-volume, simple tasks (classification, extraction, short answers) |
| `gemini-3.6-flash` | $0.75 (until 2026-12-31, then $1.50) | $3.75 (until 2026-12-31, then $7.50) | Harder reasoning, longer outputs, agentic work — escalate here when flash-lite falls short |

A good engineering habit: **start with the cheapest, escalate only when quality fails**. The way to build that habit is to run the same prompt against two tiers and compare outputs yourself. You cannot calibrate what you have not seen.

One Gemini 3 detail matters for fair comparisons: these models **think by default**, and thinking tokens are billed as output and count against `maxOutputTokens`. `gemini-3.6-flash` thinks at a medium level by default, while `gemini-3.5-flash-lite` defaults to `minimal`. If you cap the output at 128 tokens and leave thinking on, a short answer can come back empty or truncated. In this exercise you set `thinkingLevel: "minimal"` on both calls so the only variable is the model tier.

In this exercise you'll make two calls with the exact same prompt, one on `flash-lite` and one on `flash`, and return both responses side by side for inspection.

## Docs & references

1. [Gemini models list](https://aistudio.google.com/docs/models) — current model IDs, capabilities, context windows
2. [Gemini API pricing](https://aistudio.google.com/docs/pricing) — live per-1M-token input/output rates
3. [Gemini thinking guide](https://aistudio.google.com/docs/thinking) — `thinkingLevel` values and defaults per model
4. [`@google/genai` SDK README](https://github.com/googleapis/js-genai) — client usage

## Your task

1. Instantiate `GoogleGenAI` with the API key.
2. Define a single prompt — e.g. `"Explain what an API is in one sentence."`
3. Make TWO `generateContent` calls with `config.maxOutputTokens: 128` and `config.thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL }` (import `ThinkingLevel` from `@google/genai`):
   - One with `model: "gemini-3.5-flash-lite"`
   - One with `model: "gemini-3.6-flash"`
4. Return both responses as `{ flashLite, flash }`.

## How to verify

```bash
aidev verify 02-model-selection
```

Tests check:
- Exactly 2 API calls are made
- Both models appear (not the same model twice)
- Both calls use the same prompt (so the comparison is apples-to-apples)
- Both calls set a thinking level
- Both responses have candidates with text
- Both responses report token usage
- Return value has `flashLite` and `flash` properties

## Extra concept (optional)

After `aidev verify` passes, try:

```bash
aidev run 02-model-selection --solution --full
```

You'll see the two responses in full plus total token usage and cost. In many cases `flash-lite` and `flash` produce nearly identical short answers — that's when you SHOULD be running flash-lite in production. When the quality gap is obvious, you have evidence for escalating. Then remove the `thinkingConfig` from the `flash` call and compare `usageMetadata.thoughtsTokenCount`: that is the reasoning you were paying for.
