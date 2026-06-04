---
name: test-strategy-gate
description: "Use when implementation scope is non-trivial or risk-bearing. Build and enforce a risk-based test strategy with required command sequence and evidence before completion."
---

# Test Strategy Gate

## Risk Matrix
- `high`: auth/security, API contract shifts, high-traffic UI paths, complex state synchronization
- `medium`: cross-module logic changes, refactors with behavior risk
- `low`: localized changes with no contract impact

## Required Checks
- Always: `pnpm typecheck`, `pnpm lint`, `pnpm build`
- Also when test runner exists: `pnpm test`
- Also for security-sensitive surfaces: `pnpm semgrep` (when available)

## Workflow
1. Map changed code to impacted behaviors.
2. Select test levels (unit/integration).
3. List commands to run.
4. Execute and capture pass/fail evidence.
5. Report uncovered risks and gaps.

## Required Output Block

```markdown
## Test Strategy
- Risk level: low|medium|high
- Unit tests: ...
- Integration tests: ...
- Security checks: ...
- Commands executed: ...
- Results: pass/fail
- Residual risk: ...
```

## Hard-Blocking Rules
- Do not mark done with unexecuted mandatory checks.
- Do not rely on manual testing as sole evidence.
- If automated tests are required by risk and cannot run, task is blocked.

## See Also
- `references/test-risk-matrix.md`
