---
name: subagent-explorer
description: >-
  Optional read-only assistance with large factual inventories and noisy
  logs. Covers when to delegate, how to scope a search, and how to verify
  the returned evidence.
---

# Subagent Explorer

## When to delegate

Apply the **Global Agent Operating Rules** when deciding whether to delegate a search. Read unfamiliar code, follow callers, inspect tests, and trace failures as far as needed to understand the problem.

Consider a configured read-only explorer when the work is substantial, the question is factual, and a compact result will preserve the evidence you need. Examples include an exhaustive inventory of references across packages, a broad history search, or extracting failing assertions from a large build log.

Keep the work local if a direct search or a few focused reads would be simpler, or if deciding what matters requires understanding the design. There is no lookup limit or required number of explorers. Parallelize only independent searches that each justify delegation. If no suitable explorer is available, investigate directly.

Explorers are read-only and report evidence only. Keep diagnosis and judgment with the main agent or the frontier reviewer.

## Writing Effective Explorer Briefs

- **Start each explorer without parent history.** Include all necessary facts in the brief. Reuse only an isolated session for same-task follow-ups.
- **Ask factual retrieval questions, never judgment questions.** Ask *"Where is `X` written, who calls it, and what are the exact `path:start-end` blocks?"*—never *"What is the bug in `X`?"*, *"Is `X` thread-safe?"*, or *"Review this diff."*
- **Pin scope, stop condition, and return format.** Name likely directories/symbols, instruct the explorer to stop and report `NOT_FOUND` rather than spinning repo-wide, keep it strictly read-only, and require this compact structure:
  - **Status:** `COMPLETE` | `PARTIAL` | `AMBIGUOUS` | `NOT_FOUND`
  - **Locations & Verbatim Facts:** `path:start-end` read ranges + minimal verbatim snippets (never whole files, full trees, or raw logs).
  - **Searches Run:** exact `rg`/`find`/`git` commands executed (mandatory for any `COMPLETE` or negative/"no callers" claim).
  - **Gaps / Caveats:** unsearched paths, indirect/dynamic wiring, or ambiguities.

## Verify the evidence

1. Read the critical code and tests directly before designing, diagnosing, editing, or approving. Treat the report as a list of leads.
2. Check every claim of absence against the exact search commands. Look for indirect references through interfaces, registries, configuration, or generated code when relevant.
3. Draw your own conclusions about cause, safety, and design. Disregard any speculation in the report.
4. Spot-check citations. If one is inaccurate or the report misses relevant evidence, investigate directly.
