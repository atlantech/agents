---
name: refactor-parity-proof
description: "Use for refactors that claim no behavioral change. Require explicit parity proof across contracts, tests, and edge-case behavior before marking complete."
---

# Refactor Parity Proof

## Workflow
1. Capture expected behavior baseline.
2. Enumerate contracts expected to remain unchanged.
3. Map modified modules to parity tests.
4. Run verification and compare outcomes.
5. Produce parity proof statement.

## Required Output Block

```markdown
## Refactor Parity Proof
- Behavior baseline: ...
- Unchanged contracts: ...
- Tests proving parity: ...
- Known deviations: none|...
```

## Command-Ready Checks
- `pnpm typecheck`
- `pnpm lint`
- `pnpm build`
- `pnpm test` (when test runner is configured)

## Hard-Blocking Rules
- Do not claim "refactor only" without parity evidence.
- Do not hide contract drift. If drift exists, treat as contract change.
- If behavior changed intentionally, update specs and tests accordingly.
