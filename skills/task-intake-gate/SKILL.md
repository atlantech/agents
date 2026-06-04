---
name: task-intake-gate
description: "Use when a request implies frontend/client code changes. Enforce a hard intake gate: classify task type, map touched surfaces, lock success criteria, and define a minimal plan before implementation."
---

# Task Intake Gate

## Workflow
1. Restate requested outcome in one sentence.
2. Classify the task: `ui`, `client-api`, `state-logic`, `security`, `refactor`, or `docs-only`.
3. List touched surfaces: code paths, tests, and relevant docs/specs.
4. Write 2-5 verifiable success criteria.
5. Identify risk level:
- `high`: auth/security, API contract shifts, high-traffic pages, payment/subscription UX
- `medium`: cross-module logic changes or risky refactors
- `low`: isolated logic or docs-only changes
6. Produce a minimal implementation plan.

## Command-Ready Discovery Snippets
```bash
rg --files src docs
rg -n "page|component|hook|route|auth|api|state|i18n|theme|accessib" src docs
```

## Output Contract
Output this intake block before coding:

Required fields:
- `task type`
- `touched surfaces`
- `success criteria` (2-5 bullets)
- `risk level` (`low|medium|high`)
- `required checks`
- `required spec sync`

Accepted rendering formats:
- Compact bullet list (recommended).
- Markdown section with subsections.
- Key-value lines in a fenced code block.

## Hard-Blocking Rules
- Do not start implementation without the intake block.
- Do not leave task type or success criteria implicit.
- If scope is unclear, ask targeted clarifying questions.
