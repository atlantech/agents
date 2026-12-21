# Skills Catalog

Shared skills live in this directory. See the [Rulesync setup](../../README.md)
for discovery and output paths. The workflow below also references optional
skills that may be supplied by other tools.

## Workflow order
1. `task-intake-gate`
2. `architecture-decision-record` (for option/tradeoff-heavy tasks)
3. `dependency-impact-analysis` (for cross-module changes)
4. `system-design-review` (for boundary/reliability/scalability review)
5. `api-contract-guard` (for client/API contract alignment)
6. `rollout-compat-planner` (for phased release/compatibility strategy)
7. `test-strategy-gate`
8. `secure-change-review` (for security-sensitive changes)
9. `performance-risk-check` (for render/network hot paths)
10. `refactor-parity-proof` (for refactors)
11. `incident-safe-change` (for urgent production fixes)
12. `code-reviewer`
13. `final-evidence-report`
14. `commit-changes` (when committing or preparing completed work)

## Curated support skills
- `security-best-practices`
- `security-threat-model`
- `gh-fix-ci`
- `doc`

## Required baseline checks
- `pnpm typecheck`
- `pnpm lint`
- `pnpm build`

Add by risk:
- `pnpm test` (when a test runner is configured)
- `pnpm semgrep` (when security-sensitive UI/auth surfaces change and Semgrep is available)
