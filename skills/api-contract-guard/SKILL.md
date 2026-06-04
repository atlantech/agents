---
name: api-contract-guard
description: "Use when changing client-side API integration assumptions: request/response shapes, status/error handling, auth requirements, or payload fields. Enforce contract consistency across code, tests, and docs with hard completion gates."
---

# API Contract Guard

## Scope
Use when touching API client modules, request/response types, response mapping/fields, auth requirements, or status/error behavior handling.

## Workflow
1. Identify contract deltas.
2. Update route logic and schema together.
3. Update tests for positive and negative paths.
4. Sync docs:
- relevant files in `docs/*.md` that describe affected client behavior or API assumptions
- add/update a dedicated API integration note when request/response or auth semantics change
5. Run required checks.

## Command-Ready Checks
- `pnpm typecheck`
- `pnpm lint`
- `pnpm build`
- `pnpm test` (when test runner is configured)

## Contract Delta (required fields)
- `endpoint`
- `change type`
- `before`
- `after`
- `backward compatible` (`yes|no`)

## Accepted Rendering Formats
- Compact bullet list (recommended).
- Markdown table.
- Key-value lines in a fenced code block.

## Hard-Blocking Rules
- Do not complete without automated coverage for changed behavior when a test runner exists.
- Do not complete without docs sync for API-visible client behavior or integration changes.
- If no docs changed, include explicit `No spec delta` with reason.
- Do not hide breaking changes. State them explicitly.

## See Also
- `references/api-contract-checklist.md`
