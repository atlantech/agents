---
name: architecture-decision-record
description: "Use when a task has multiple implementation options or significant design tradeoffs. Produce a hard-gated ADR with evaluated alternatives, explicit decision criteria, risks, and rollback implications before coding."
codexcli:
  interface:
    display_name: "Architecture ADR"
    short_description: "Record architecture decisions with tradeoffs"
    default_prompt: "Create an ADR with alternatives, decision criteria, and a concrete validation and rollback plan."
---

# Architecture Decision Record

## Workflow
1. Define decision scope and constraints.
2. List feasible options (minimum 2 unless impossible).
3. Evaluate each option against weighted criteria.
4. Select decision and document rejected alternatives.
5. Define risk controls, rollout impact, and rollback strategy.

## Required Output

```markdown
## ADR
- Context:
- Decision statement:
- Constraints:
- Options considered:
  1. ...
  2. ...
- Evaluation matrix (correctness, reliability, security, performance, complexity, delivery risk):
- Chosen option and rationale:
- Rejected options and reasons:
- Validation plan:
- Rollback plan:
```

## Command-Ready Discovery
- `rg --files src docs tests`
- `rg -n "page|component|hook|route|auth|api|state|cache|i18n|theme|accessib" src docs`

## Hard-Blocking Rules
- Do not finalize design without at least one alternative comparison.
- Do not hide assumptions; list them explicitly.
- Do not proceed without validation and rollback plan.

## See Also
- `references/adr-template.md`
- `references/decision-scorecard.md`
