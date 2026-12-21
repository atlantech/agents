---
name: rollout-compat-planner
description: "Use when a change needs controlled release, compatibility guarantees, or staged frontend rollout. Create a rollout and compatibility plan with feature flags, phased deployment, rollback triggers, and verification checkpoints."
codexcli:
  interface:
    display_name: "Rollout Compat Planner"
    short_description: "Plan safe rollout with compatibility gates"
    default_prompt: "Create a phased rollout and compatibility plan with rollback triggers and validation checkpoints."
---

# Rollout Compatibility Planner

## Workflow
1. Define compatibility requirements.
2. Decide release strategy (big bang vs phased).
3. Define feature flags and compatibility sequence.
4. Define rollback triggers and rollback procedure.
5. Define release verification checkpoints.

## Required Output

```markdown
## Rollout Plan
- Compatibility requirements:
- Release strategy:
- Compatibility sequence:
- Feature flags:
- Rollback triggers:
- Rollback steps:
- Verification checkpoints:
- Post-rollout monitoring:
```

## Command-Ready Checks
- `pnpm typecheck`
- `pnpm lint`
- `pnpm build`
- `pnpm test` (when test runner is configured)

## Hard-Blocking Rules
- Do not release compatibility-sensitive changes without rollback triggers.
- Do not skip phased plan when compatibility risk is non-trivial.
- Do not omit verification checkpoints.

## See Also
- `references/rollout-matrix-template.md`
