---
name: system-design-review
description: "Use when changes affect module boundaries, data flow, reliability, or scalability. Perform a structured system design review with trust boundaries, failure modes, and blocking gaps before implementation or merge."
codexcli:
  interface:
    display_name: "System Design Review"
    short_description: "Detect architecture gaps before merge"
    default_prompt: "Review this change at system-design level and list blocking architecture risks plus required remediations."
---

# System Design Review

## Workflow
1. Map components/data flow.
2. Identify trust boundaries and external dependencies.
3. Evaluate failure modes and degradation.
4. Check coupling and boundary violations.
5. Produce blocking findings and remediation actions.

## Required Output

```markdown
## System Design Review
- In-scope components:
- Data flow summary:
- Trust boundaries:
- Failure modes:
- Scalability concerns:
- Coupling/boundary issues:
- Blocking findings:
- Required remediation:
```

## Command-Ready Discovery
- `rg --files src docs tests`
- `rg -n "route|page|component|hook|api|store|context|retry|timeout|cache|idempot|a11y" src docs`

## Hard-Blocking Rules
- Do not approve design with unresolved blocker findings.
- Do not ignore failure modes for critical paths.
- Do not skip trust boundary analysis when auth/external systems are involved.

## See Also
- `references/system-review-template.md`
- `references/failure-mode-checklist.md`
