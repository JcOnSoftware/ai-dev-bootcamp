# Exercise 02 — Model selection and comparison

## Concept

OpenAI offers several models with different trade-offs between **capability, speed, and cost**. Not every problem needs the most expensive model — choosing wisely is a critical production skill.

The two models you'll compare today:

| Model | Cost (input/output per 1M tokens) | When to use |
|-------|-----------------------------------|-------------|
| `gpt-6-luna` | $0.10 / $0.50 | Current-generation small model: simple tasks, high volume, prototypes |
| `gpt-5.4-nano` | $0.20 / $1.25 | Previous-generation nano tier: still available, but costs 2x on input and 2.5x on output |

For the same prompt you'll get similar responses. The lesson is about **price versus tier**: a model's size label (`nano`, `mini`) is only comparable within the same generation. A newer small model can be both cheaper and more capable than an older one, so always check the current pricing and deprecation pages before picking a default.

Both models are **reasoning models**: they can spend hidden "reasoning tokens" before writing the visible answer, and those tokens count against `max_completion_tokens` and are billed as output. For a one-sentence answer that thinking is wasted money, so set `reasoning_effort: "none"` (supported by both models) to get a direct answer with predictable cost and latency.

## Docs & references

1. [Node.js SDK](https://github.com/openai/openai-node) — client setup and configuration
2. [Chat Completions API](https://platform.openai.com/docs/api-reference/chat/create) — full endpoint reference, including `reasoning_effort`
3. [Models](https://platform.openai.com/docs/models) — available models with capabilities and pricing

## Your task

1. Open `starter.ts`.
2. Create an OpenAI client.
3. Use the prompt `"Explain what an API is in one sentence."` to make **two separate calls**, both with `reasoning_effort: "none"`:
   - First call: model `"gpt-6-luna"`
   - Second call: model `"gpt-5.4-nano"`
4. Return both responses as `{ luna: ChatCompletion, nano: ChatCompletion }`.

Tip: make the calls sequentially with `await`. The responses are independent.

## How to verify

```bash
aidev verify 02-model-selection
```

Tests check:
- Exactly 2 API calls are made
- One uses `gpt-6-luna` and the other `gpt-5.4-nano`
- Both receive responses with non-empty content
- Both report token usage
- Returns an object with `luna` and `nano` properties

## Extra concept (optional)

You can make both calls **in parallel** with `Promise.all` to reduce total latency:

```typescript
const [luna, nano] = await Promise.all([
  client.chat.completions.create({ model: "gpt-6-luna", reasoning_effort: "none", ... }),
  client.chat.completions.create({ model: "gpt-5.4-nano", reasoning_effort: "none", ... }),
]);
```

This is useful when calls are independent of each other. If one depends on the result of the other, you need to make them sequentially.
