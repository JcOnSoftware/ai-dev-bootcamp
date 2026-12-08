import { describe, test, expect, beforeAll } from "bun:test";
import { runUserCode, resolveExerciseFile, type HarnessResult } from "@aidev/runner";

const EXERCISE_FILE = resolveExerciseFile(import.meta.url);

type Req = {
  model: string;
  max_tokens?: number;
  system?: unknown;
  stop_sequences?: string[];
  output_config?: { effort?: string };
  temperature?: unknown;
  top_p?: unknown;
  top_k?: unknown;
  messages: { role: string; content: unknown }[];
};

describe("02-params", () => {
  let result: HarnessResult;

  beforeAll(async () => {
    if (!process.env["ANTHROPIC_API_KEY"]) {
      throw new Error("ANTHROPIC_API_KEY not set — the exercise hits the real API.");
    }
    result = await runUserCode(EXERCISE_FILE);
  }, 90_000);

  const reqs = () => result.calls.map((c) => c.request as unknown as Req);

  test("makes exactly four API calls", () => {
    expect(result.calls).toHaveLength(4);
  });

  test("all calls use a Claude Haiku model", () => {
    for (const r of reqs()) {
      expect(r.model).toMatch(/^claude-/);
      expect(r.model).toMatch(/haiku/i);
    }
  });

  test("no call sends sampling params (temperature / top_p / top_k)", () => {
    for (const r of reqs()) {
      expect(r.temperature).toBeUndefined();
      expect(r.top_p).toBeUndefined();
      expect(r.top_k).toBeUndefined();
    }
  });

  test("one call is capped by a small max_tokens and ends with stop_reason 'max_tokens'", () => {
    const capped = result.calls.find(
      (c) =>
        ((c.request as unknown as Req).max_tokens ?? Infinity) <= 50 &&
        c.response.stop_reason === "max_tokens",
    );
    expect(capped).toBeDefined();
  });

  test("one call uses a system prompt", () => {
    const withSystem = reqs().find((r) => {
      const s = r.system;
      return typeof s === "string" ? s.length > 0 : Array.isArray(s) && s.length > 0;
    });
    expect(withSystem).toBeDefined();
  });

  test("one call uses stop_sequences and ends with stop_reason 'stop_sequence'", () => {
    const stopped = result.calls.find(
      (c) =>
        ((c.request as unknown as Req).stop_sequences?.length ?? 0) > 0 &&
        c.response.stop_reason === "stop_sequence",
    );
    expect(stopped).toBeDefined();
    expect(stopped!.response.stop_sequence).toBeTruthy();
  });

  test("one call uses effort 'low' and one uses effort 'high'", () => {
    const efforts = reqs().map((r) => r.output_config?.effort);
    expect(efforts).toContain("low");
    expect(efforts).toContain("high");
  });

  test("each call has a user message with non-empty content", () => {
    for (const r of reqs()) {
      const first = r.messages[0];
      expect(first?.role).toBe("user");
      const asString =
        typeof first?.content === "string" ? first.content : JSON.stringify(first?.content ?? "");
      expect(asString.length).toBeGreaterThan(0);
    }
  });

  test("the effort calls return a text block (narrowed by .type)", () => {
    const effortCalls = result.calls.filter(
      (c) => (c.request as unknown as Req).output_config?.effort !== undefined &&
        c.response.stop_reason !== "max_tokens",
    );
    expect(effortCalls.length).toBeGreaterThanOrEqual(2);
    for (const call of effortCalls) {
      const textBlock = call.response.content.find((b) => b.type === "text");
      expect(textBlock).toBeDefined();
      if (textBlock?.type === "text") expect(textBlock.text.length).toBeGreaterThan(0);
    }
  });

  test("all responses report token usage", () => {
    for (const call of result.calls) {
      expect(call.response.usage.input_tokens).toBeGreaterThan(0);
      expect(call.response.usage.output_tokens).toBeGreaterThan(0);
    }
  });
});
