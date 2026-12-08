# 05 — Parallel Tools

## Objective

Correctly handle the case where Claude calls the same tool multiple times in parallel
(in a single turn), providing all `tool_result` blocks in a single return message.

---

## Context

Claude can emit multiple `tool_use` blocks in a single response when the prompt asks
for information from several resources simultaneously. For example, if you ask for the
weather in 3 cities, Claude may emit 3 `tool_use` blocks in `response1.content`.

If you only respond to the first and ignore the rest, the API returns a validation error.
**All** `tool_use_id`s from turn 1 must have a corresponding `tool_result` in the turn 2 message.

```
call 1 response.content:
  [text?, tool_use{id:"A", location:"London"}, tool_use{id:"B", location:"Tokyo"}]

call 2 user message content:
  [tool_result{id:"A", ...}, tool_result{id:"B", ...}]
```

The actual behavior is non-deterministic — Haiku may decide to call the tool 1, 2, or
more times depending on the model version. Tests accept `>= 1` tool_use blocks.

---

> **Heads-up: forced tool choice is model-dependent.** `tool_choice: { type: "any" }` and `{ type: "tool", name }` work on Claude Haiku 5.5, which this exercise uses. Newer large models (for example Claude Sonnet 5.5 and Claude Opus 5.5) reject them with a 400. If you port this code to one of those models, use `tool_choice: { type: "auto" }` and make the tool call reliable another way: a clear `system` prompt, `strict: true` on the tool definition so inputs always match the schema, or structured outputs (`output_config: { format: ... }`) when all you need is JSON.

## Your task

1. Implement `executeGetWeather(input)` — returns JSON with temperature and description.
2. Implement `run()`:
   - **Turn 1**: Call with a prompt that explicitly asks for weather in multiple cities.
     Use `tool_choice: { type: "any" }` to force tool usage.
   - **Collect ALL** `tool_use` blocks from `response1.content` using `.filter()`.
   - For each `tool_use` block, create a `{ type: "tool_result", tool_use_id, content }`.
   - **Turn 2**: Send all `tool_result` blocks in a single `user` message.
3. Return `response2`.

---

## Hints

- Use `.filter(b => b.type === "tool_use")` — not `.find()` — to capture all blocks.
- The `content` of the turn 2 `user` message is an array of `tool_result` blocks.
- If Claude only calls the tool once, your code should still work correctly.
- Tests verify that `toolResultBlocks.length === toolUseBlocks.length`.

---

## Success criteria

- `calls.length === 2`.
- `calls[0].response.content.filter(b => b.type === "tool_use").length >= 1`.
- The last `user` message in `calls[1]` contains exactly as many `tool_result` blocks
  as there were `tool_use` blocks in turn 1.
- All `tool_use_id`s from turn 1 are present in the `tool_result` blocks of turn 2.
- `calls[1].response.stop_reason === "end_turn"`.
- Model is haiku.

---

## Prompt strategy: how to elicit parallel tool use from Haiku

**Empirical observation** (validated during the development of this exercise): Haiku 4.5 **did not reliably parallelize** without an explicit instruction in the prompt. A natural prompt like:

> "What's the weather in Buenos Aires and Tokyo?"

often produces **a single** `tool_use` block (with `location: "Buenos Aires"` first, then the loop runs twice sequentially instead of in parallel). The model "understands" the question but optimizes for parsimony.

The prompt that **does** consistently elicit parallelism:

```
"I need the weather in Buenos Aires AND Tokyo, both in celsius.
Please call the tool twice, once per city, in parallel."
```

Keywords that move the needle:
- **"twice"** or **"two calls"** — explicit count.
- **"in parallel"** — tells the model it CAN emit multiple `tool_use` blocks in a single turn.

### Why do tests accept `>= 1` blocks?

Despite a careful prompt, Haiku can still choose to serialize. Tests accept `>= 1` `tool_use` blocks to **not be flake-prone due to model non-determinism**. The concept (a tool loop that handles N results) is exercised either way, whether N=1 or N=2.

In real production: always design your code assuming the response can have 1, 2, or N `tool_use` blocks. Never hardcode assuming mandatory parallelism.

### `disable_parallel_tool_use` — the opposite direction

For the opposite case (forcing serialization), you can set `tool_choice: { type: "auto", disable_parallel_tool_use: true }`. Useful when your tool execution system has side effects that break under parallel execution (e.g., writing to the same DB row).

---

## Resources

- [Tool use — Overview](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [Tool use — Implementation](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)
