// Docs:
//   Prompt caching guide: https://platform.claude.com/docs/en/build-with-claude/prompt-caching
//   Cache pricing details: https://platform.claude.com/docs/en/build-with-claude/prompt-caching#pricing
//   Messages API reference: https://platform.claude.com/docs/en/api/messages

import Anthropic from "@anthropic-ai/sdk";
import { estimateCost, type Usage } from "../../../../cli/src/cost.ts";
import { LONG_SYSTEM_PROMPT } from "../fixtures/long-system-prompt.ts";

const client = new Anthropic();

export interface CacheUsage {
  cache_read_input_tokens?: number;
  cache_creation_input_tokens?: number;
  input_tokens: number;
  output_tokens: number;
}

export interface CacheStats {
  /** Tokens read from cache (0.1x price). */
  cached: number;
  /** Tokens written to cache (1.25x price). */
  created: number;
  /** Regular (non-cached) input tokens (1.0x price). */
  regular: number;
  /** Percentage savings vs. paying full input price for all tokens. */
  savings_pct: number;
  /** Actual cost in USD using cache-aware pricing. */
  effective_cost_usd: number;
}

const DEFAULT_MODEL = "claude-haiku-5-5";

/**
 * Compute cache statistics and effective cost for a single API usage object.
 *
 * Savings percentage formula:
 *   hypothetical_cost = actual non-cache cost for ALL tokens at full input price
 *   actual_cost       = effective_cost_usd (cache-aware)
 *   savings_pct       = ((hypothetical - actual) / hypothetical) × 100
 *
 * @param usage - Usage object from a cached API response.
 * @param model - Model id; used to look up input/output pricing.
 */
export function cacheStats(usage: CacheUsage, model: string): CacheStats {
  const cached = usage.cache_read_input_tokens ?? 0;
  const created = usage.cache_creation_input_tokens ?? 0;
  const regular = usage.input_tokens;

  // Effective (actual) cost using cache-aware pricing from cost.ts.
  const costStr = estimateCost(model, usage as Usage);
  const effective_cost_usd = costStr ? parseFloat(costStr.slice(2)) : 0;

  // Hypothetical cost: all input tokens at full price, no cache multipliers.
  // We compute it by calling estimateCost with a cache-stripped usage object
  // summing all tokens as regular input — that way pricing comes from the
  // same source of truth regardless of which model is passed.
  const hypotheticalUsage: Usage = {
    input_tokens: cached + created + regular,
    output_tokens: usage.output_tokens,
  };
  const hypoStr = estimateCost(model, hypotheticalUsage);
  const hypothetical_cost = hypoStr ? parseFloat(hypoStr.slice(2)) : 0;

  const savings_pct =
    hypothetical_cost > 0
      ? Math.max(0, ((hypothetical_cost - effective_cost_usd) / hypothetical_cost) * 100)
      : 0;

  return { cached, created, regular, savings_pct, effective_cost_usd };
}

/**
 * Solution: Two calls with a cached system prompt. Returns cacheStats on the
 * second call's usage to show real savings.
 */
export default async function run(): Promise<CacheStats> {
  const systemBlock: Anthropic.TextBlockParam & {
    cache_control: { type: "ephemeral" };
  } = {
    type: "text",
    text: LONG_SYSTEM_PROMPT,
    cache_control: { type: "ephemeral" },
  };

  const userMessage = "What is the purpose of ETags in REST API caching?";

  // Call 1: warms the cache (or reads from an already-warm cache).
  await client.messages.create({
    model: DEFAULT_MODEL,
    max_tokens: 256,
    output_config: { effort: "low" },
    thinking: { type: "disabled" },
    system: [systemBlock],
    messages: [{ role: "user", content: userMessage }],
  });

  // Call 2: reads from cache — usage shows cache_read_input_tokens > 0.
  const response2 = await client.messages.create({
    model: DEFAULT_MODEL,
    max_tokens: 256,
    output_config: { effort: "low" },
    thinking: { type: "disabled" },
    system: [systemBlock],
    messages: [{ role: "user", content: userMessage }],
  });

  return cacheStats(response2.usage as CacheUsage, DEFAULT_MODEL);
}
