---
name: incident-safe-change
description: "Use for urgent production fixes. Constrain changes to minimal blast radius, enforce focused verification, and require explicit follow-up actions for deferred hardening."
---

# Incident Safe Change

## Workflow
1. Define incident symptom and immediate objective.
2. Limit patch scope to smallest viable change.
3. Identify rollback path.
4. Run mandatory focused verification.
5. Record follow-ups for deferred improvements.

## Required Output Block

```markdown
## Incident Patch Plan
- Incident symptom: ...
- Minimal patch scope: ...
- Rollback plan: ...
- Required checks: ...
- Follow-up actions: ...
```

## Command-Ready Checks
- Always: `pnpm typecheck`, `pnpm lint`, `pnpm build`
- By touched surface: `pnpm test` (when configured), `pnpm semgrep` (when available)

## Hard-Blocking Rules
- Do not widen scope beyond incident objective.
- Do not ship without rollback plan.
- Do not omit follow-up items for debt introduced by urgency.
