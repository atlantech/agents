---
name: subagent-explorer
description: >-
  Offload multi-step codebase exploration, command-driven search, call-graph tracing,
  git history inspection, and noisy log or test output triage to cheap, fast read-only
  subagents. Use BEFORE running exploratory grep/find chains, git archaeology, or reading
  multiple unfamiliar files or verbose logs in the main agent context.
---

# Subagent Explorer

Keep the main agent's context lean and reserve the expensive model for reasoning, decisions, and edits. Every exploratory tool call in the main thread stays in context and gets re-billed on every later turn; push iterative discovery and noisy command output into cheap subagents instead.

**Never recurse:** If you are already running as an exploration subagent or already on a small/cheap model, execute the exploration directly—never delegate further.

## When to Delegate vs. Do Directly

- **Delegate to a cheap subagent** whenever answering a question will take **3+ steps**, span unfamiliar areas, or produce noisy output:
  - Multi-step search or command chains (`rg`, `find`, directory surveys, speculative file reads).
  - Tracing symbols, callers, data flow, or wiring across multiple files.
  - Git archaeology (`git log`, `git blame`, `git diff`, commit/PR history).
  - Triaging noisy or large outputs (test failures, build/compiler logs, stack traces, large diffs).
- **Do directly in the main agent** for 1–2 quick, targeted lookups with small output: reading already-known files/ranges, a single narrow `rg`, or a tiny deterministic command (e.g., `git status`).

## Model Selection

- When the harness already provides a configured cheap read-only exploration subagent (e.g., `explore`), use it and keep its configured model unless explicitly overriding.
- Otherwise prefer `ollama-cloud/gpt-oss:20b` when it is configured and available in the harness, or pick the cheapest, fastest available tier (e.g., `flash_lite`, `flash`, `haiku`, `mini`).
- **If no cheaper model is available:** do not delegate routine exploration or fan out in parallel—repeating system prompts and breaking prompt cache on the expensive model increases cost. Only spawn an inherited-model subagent to isolate genuinely huge/noisy outputs (large logs, massive diffs) that would permanently bloat the main context.

## Scoping & Parallel Fan-Out

- **Ask narrow, factual questions with a clear stop condition.** Small models are reliable at grounded retrieval (file locations, symbol definitions, call sites, exact error lines, relevant commits) and weak at vague, open-ended architectural synthesis. Name the likely directory or scope when known, and tell the subagent to stop and report `not found` rather than spinning through exhaustive repo-wide searches. Keep synthesis and design decisions in the main agent.
- **Fan out in parallel (cheap models only).** When you have 2–4 independent questions (e.g., locate callers, find sibling tests, inspect recent git history, triage a failing log), spawn parallel cheap subagents—one clear question per subagent—instead of one broad prompt.
- **Keep subagents strictly read-only.** Allow file reads and read-only shell commands (`rg`, `find`, `git log/blame/diff`, inspecting log files), but explicitly forbid editing files or mutating repository state.
- **Continue instead of respawning** when a follow-up investigates the same area and the harness lets you message an existing subagent.

## Return Contract

Include these expectations in every subagent brief so the reply does not bloat the main context:

- Return only distilled findings, exact `path:line` pointers, and minimal verbatim snippets (signatures, key lines, exact failing assertions).
- Never paste whole files, full directory trees, or raw command/test logs.
- Ground every claim in a `path:line` reference or exact command output; explicitly report what was searched and not found instead of guessing.

## Verification & Escalation

- **Locate with subagents; read critical code directly.** Always read the exact target region directly before editing, and read the narrowed 2–3 critical functions (or sibling implementation when matching local style) directly when diagnosing subtle bugs or invariants—never rely solely on a summary for nuanced behavior.
- **Don't loop on weak results.** If a cheap subagent returns incomplete or low-confidence findings after one focused follow-up, narrow the question, step up one model tier, or inspect the cited lines directly.
