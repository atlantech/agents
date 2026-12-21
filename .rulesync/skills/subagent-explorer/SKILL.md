---
name: subagent-explorer
description: >-
  Context-preparation workhorse protocol for cheap, fast read-only exploration
  subagents. Use BEFORE multi-step searches, reading unfamiliar areas, tracing
  callers/git history, or filtering noisy logs—while enforcing direct
  fact-checking of critical code and strictly forbidding cheap/low-reasoning
  models for code review, bug hunting, or design judgment.
---

# Subagent Explorer

**Map vs. Territory.** Cheap exploration models are high-throughput **indexers**, not thinkers. Push iterative search, directory/symbol discovery, caller sweeps, git archaeology, and noisy log filtering into parallel cheap explorers so the main thinking model starts with a clean, verified map instead of search clutter—then read the narrowed critical code directly so the main model owns 100% of comprehension, diagnosis, design, and review.

Every exploratory tool call in the main thread stays in context and gets re-billed on every later turn; prepare context in throwaway explorer threads instead.

**Never recurse:** If you are already running as an exploration subagent or already on a small/cheap model, execute the exploration directly—never delegate further.

## Hard Role-to-Tier Boundaries

- **Cheap / low-reasoning explorers (`explore`, `Explore`, `research` on `flash`/`flash_lite`/`haiku`/`mini`, `qwen4-35b-a3b`, `gpt-6.1-terra` low) are ONLY for grounded factual retrieval:** locating files and entrypoints, finding sibling patterns and reusable helpers, tracing symbols/callers/imports, git log/blame, inspecting build/lint/test commands, stripping verbose logs/test failures, and factually indexing changed files/callers in large diffs.
- **STRICTLY FORBIDDEN for cheap or low-reasoning models:** code review, PR/diff audits, bug hunting, security or architecture review, task/spec quality review, root-cause verdicts, or approval decisions.
  - Always route independent review to the named **`reviewer`** agent at its configured frontier model and maximum reasoning effort—never pass a cheaper `model` or lower `reasoning_effort` override.
  - If no frontier reviewer subagent is available, perform the review directly in the main frontier model; **never** substitute `explore`, `fast-executor`, or `executor` or downgrade review to a smaller/low-thinking model.

## Workhorse Protocol: When to Delegate vs. Do Directly

- **The 2nd-Lookup Tripwire:** Do at most **1–2 quick, targeted lookups** directly in the main thread (reading already-known file ranges, a single narrow `rg`, or `git status`). The moment you are about to run a **2nd exploratory search** or open a **2nd unfamiliar file** to see how an area works, **STOP** and dispatch `explore`.
- **Cold-Start Context Pack (Parallel Fan-Out):** At the start of any non-trivial task (feature, bugfix, refactor, plan, or review of an unfamiliar area), fire **2–4 narrow parallel `explore` queries** before reading files in the main thread—one concrete question per worker:
  1. *Entrypoints & Contracts:* target files, public types/interfaces, DI/router/wiring (`path:start-end` + verbatim signatures).
  2. *Sibling & Reuse Map:* closest sibling implementation + its test file + existing helpers, constants, errors, and test fixtures to reuse.
  3. *Callers, History & Blast Radius:* callers/importers of symbols you may touch + recent `git log`/`blame` on those files (why current behavior exists, past bugfixes/reverts).
  4. *Quality Gates & Failure Triage:* repo build/typecheck/lint/test commands + any failing build/test output stripped to the first root-cause error and failing assertion.
- **Ongoing workhorse uses:**
  - *Review legwork (from a main frontier thread):* offload narrow factual lookups (external callers of changed functions, sibling conventions, `git blame` on suspicious lines) to `explore`, while the frontier model reads the full diff/surrounding code and owns 100% of bug hunting and verdicts.
  - *Mechanical sweeps:* exhaustive caller, config, feature-flag, or schema inventories across an explicit scope.

## Model Selection

- When the harness provides a configured cheap read-only explorer (e.g., `explore` in OpenCode/Codex, `Explore` in Claude Code), use it and keep its configured model.
- Otherwise pick the cheapest fast tier available in the harness (e.g., `flash`, `flash_lite`, `haiku`, `mini`)—strictly for factual exploration, never for review or design judgment.
- **If no cheaper model is available:** do not delegate routine exploration or fan out in parallel—repeating system prompts and breaking prompt cache on the expensive model increases cost. Only spawn an inherited-model subagent to isolate genuinely huge/noisy outputs (massive logs, raw build dumps) that would permanently bloat the main context.

## Writing Effective Explorer Briefs

Small and MoE models excel at rigid, scoped retrieval and fail at vague open-ended prompts:

- **Ask factual retrieval questions, never judgment questions.** Ask *"Where is `X` written, who calls it, and what are the exact `path:start-end` blocks?"*—never *"What is the bug in `X`?"*, *"Is `X` thread-safe?"*, or *"Review this diff."*
- **Pin scope, stop condition, and return format.** Name likely directories/symbols, instruct the explorer to stop and report `NOT_FOUND` rather than spinning repo-wide, keep it strictly read-only, and require this compact structure:
  - **Status:** `COMPLETE` | `PARTIAL` | `AMBIGUOUS` | `NOT_FOUND`
  - **Locations & Verbatim Facts:** `path:start-end` read ranges + minimal verbatim snippets (never whole files, full trees, or raw logs).
  - **Searches Run:** exact `rg`/`find`/`git` commands executed (mandatory for any `COMPLETE` or negative/"no callers" claim).
  - **Gaps / Caveats:** unsearched paths, indirect/dynamic wiring, or ambiguities.
- **Continue instead of respawning** when a follow-up investigates the same area and the harness lets you message an existing explorer session.

## Fact-Checking & Anti-Dumbing-Down Gate

Treat every explorer reply as an **untrusted map of leads**, never as ground truth:

1. **Read the narrowed territory directly (one parallel batch):** Before designing a contract, diagnosing a subtle bug, editing code, or approving a review, directly read the exact `path:start-end` target functions, type/interface definitions, state transitions, error paths, and sibling reference cited by `explore`. Never make load-bearing decisions from prose summaries.
2. **Audit every negative claim ("not found" / "no other callers" / "unused"):** Small models frequently miss indirect wiring. Inspect the `Searches Run` command—if interfaces, dynamic dispatch, re-exports, reflection, string/config keys, or unsearched directories could hide references, run a targeted check or read the interface/registry yourself.
3. **Ignore volunteered hypotheses (anti-anchoring):** If an explorer speculates on root cause, safety, or design, discard the conclusion and analyze the cited code with fresh eyes.
4. **Spot-check and circuit-break:** If a single citation proves inaccurate (wrong line/symbol, dropped negation/guard, missed obvious caller), treat the rest of that report as suspect and verify load-bearing claims directly. Never loop on weak results—after at most one narrower follow-up, step up one model tier or read directly.
