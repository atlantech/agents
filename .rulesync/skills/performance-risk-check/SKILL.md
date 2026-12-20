---
name: performance-risk-check
description: "Use when changes may affect render latency, interaction throughput, payload size, memory use, or hot paths. Enforce explicit performance risk assessment and mitigation plan before completion."
codexcli:
  interface:
    display_name: "Performance Risk Check"
    short_description: "Catch perf regressions before merge"
    default_prompt: "Assess performance risk for this change and provide mitigation plus validation evidence."
---

# Performance Risk Check

## Scope
Use when touching render-heavy views, list virtualization/pagination paths, chart-heavy pages, expensive client transforms, or large asset/file processing.

## Workflow
1. Identify hot paths and high-frequency operations.
2. Check for unnecessary re-renders, repeated fetches, and expensive loops.
3. Check retry/backoff and request fan-out risk.
4. Estimate payload/CPU/memory impact.
5. Define mitigation or monitoring actions.

## Output Contract

```markdown
## Performance Risk Assessment
- Hot paths: ...
- Risk level: low|medium|high
- Potential regressions: ...
- Mitigations: ...
- Validation evidence: ...
```

## Command-Ready Checks
- `pnpm typecheck`
- `pnpm lint`
- `pnpm build`
- `pnpm test` (when test runner is configured)

## Hard-Blocking Rules
- Do not complete high-risk changes without explicit mitigation.
- Do not leave potential render/network regressions undocumented.
- If no performance impact is expected, state why.
