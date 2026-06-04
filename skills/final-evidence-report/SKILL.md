---
name: final-evidence-report
description: 'Use when preparing a completion message for implementation tasks. Enforce deterministic evidence-first reporting with executed commands, results, and explicit spec-sync statements.'
---

# Final Evidence Report

## Required Sections

Scope, Files Changed, Spec Sync, Verification Commands, Results, Risks and Follow-ups.

## Reporting Rules

- Use exact commands that were executed.
- Mark each command pass/fail explicitly.
- Include `No spec delta` only with concrete reason.
- List residual risks; avoid generic reassurance.

## Hard-Blocking Rules

- Do not claim completion without verification evidence.
- Do not omit changed files.
- Do not omit spec synchronization status.

## See Also

- `references/report-template.md`
