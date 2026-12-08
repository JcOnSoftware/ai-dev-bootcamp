# 04-ttl-extended — Extended 1-hour TTL

## Concept

By default, Claude's cache has a **TTL (Time To Live) of 5 minutes**. If your system prompt is used frequently but the process using it lives longer than 5 minutes (a long-lived server, a batch pipeline, an agent running for hours), you pay the cache *write* cost on every new request past the 5-minute window.

The **extended 1-hour TTL** (`ttl: "1h"`) solves this — but at a higher write cost:

| Operation | Multiplier |
|-----------|-----------|
| Cache read | 0.1× input |
| Write (5 min) | 1.25× input |
| Write (1 hour) | **2.0× input** |

To find out whether it's worth paying the 2× write cost, use `breakEvenCalls`:

```
N > write1h / (write5m - read)
N > 2.0 / (1.25 - 0.1)
N > 2.0 / 1.15 ≈ 1.74  →  Math.ceil = 2
```

Result: with just **2 reads** within the hour, the extended TTL is already cheaper.

## Docs & references

- Prompt caching guide: https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- Extended TTL: https://platform.claude.com/docs/en/build-with-claude/prompt-caching#1-hour-cache-duration
- Cache pricing: https://platform.claude.com/docs/en/build-with-claude/prompt-caching#pricing

> **Note on thinking and effort.** Claude Haiku 5.5 uses adaptive thinking by default, and thinking tokens count against `max_tokens`. With a small `max_tokens` the model can spend the whole budget thinking and return no `text` block at all. Reasoning is not the point of this exercise, so pass `output_config: { effort: "low" }` and `thinking: { type: "disabled" }` on every call (effort `low` alone is not enough here: with a long system prompt the model still chose to think and used the entire budget; `disabled` is accepted on Haiku 5.5 at effort `high` or below) (and keep reading text by `.type`, not `content[0]`).

## Your task

1. Implement and export `breakEvenCalls(cacheTokens: number, pricePerMillion: number): number` using the formula `N > write1h / (write5m - read)` with `Math.ceil`.
2. In `run()`: make 2 calls using `cache_control: { type: "ephemeral", ttl: "1h" }` on the system block.
3. Return both responses.
4. Use `console.log` to print the `breakEvenCalls` result (educational value).

## How to verify

```bash
aidev verify 04-ttl-extended --solution
aidev verify 04-ttl-extended
aidev run 04-ttl-extended --solution --full
```

The tests verify:
- `breakEvenCalls` is exported as a named function.
- `breakEvenCalls(4200, 1.0)` returns a positive integer between 1 and 20.
- The result is the same for different prices (the ratio is price-invariant).
- `result.calls` has 2 elements.
- Call 1 has `cache_control` with `ttl: "1h"` on a system block.
- Call 1 shows cache activity > 0.
- Call 2 has `cache_read_input_tokens > 0`.

## Extra concept

**When to use 1h vs 5m TTL:**

```
Use 5m (default):
  - Prompts that change frequently
  - Development and testing
  - Low-frequency use of the same prompt

Use 1h:
  - Production servers with high traffic (many calls per hour)
  - Batch pipelines that run for more than 5 minutes
  - Long-lived agents (continuous RAG, chatbots with fixed system prompt)
  - Any case where the same prompt is used > 2 times within an hour
```

### About `breakEvenCalls` parameters

The signature asks for `cacheTokens` and `pricePerMillion`, but both parameters **cancel in the algebra** — the result depends only on the ratio between the multipliers (1.25×, 2×, 0.1×), which are API constants. If you derive it on paper:

```
cost(1h + N reads)  ≤  cost(N × 5m writes)
2.0·T·p + N·0.1·T·p ≤  N·1.25·T·p
2.0 + 0.1·N         ≤  1.25·N            ← T and p cancel
N ≥ 2.0 / 1.15 ≈ 1.74    →    ceil = 2
```

We keep the parameters in the signature for two reasons:
1. **Living documentation**: the signature makes explicit which variables govern the trade-off, even if mathematically they don't.
2. **Future-proof**: if Anthropic changes the multipliers or makes them model-dependent, the signature is already ready without breaking the exercise contract.

Memorable rule: **if you're going to read the cache 2 or more times within 1 hour, use extended TTL**. Simple.
