# Test Risk Matrix

## High risk
- Auth, identity, permissions
- API contract changes
- High-traffic or performance-sensitive UI paths
- Complex client state synchronization

## Medium risk
- Cross-module business logic changes
- Non-trivial refactors

## Low risk
- Isolated utility changes
- Docs-only edits

## Baseline commands
- `pnpm typecheck`
- `pnpm lint`
- `pnpm build`

## Elevated commands
- `pnpm test` (when available)
- `pnpm semgrep` (when available)
