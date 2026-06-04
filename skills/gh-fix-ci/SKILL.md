---
name: "gh-fix-ci"
description: "Use when a user asks to debug or fix failing GitHub PR checks that run in GitHub Actions; use `gh` to inspect checks and logs, summarize failure context, draft a fix plan, and implement only after explicit approval. Treat external providers (for example Buildkite) as out of scope and report only the details URL."
---


# Gh Pr Checks Plan Fix

## When to use
- The user asks to debug or fix failing GitHub PR checks that run in GitHub Actions.
- The investigation should use `gh` and the bundled script for actionable logs.
- External CI providers are out of scope for execution (report URL only).

## Workflow

1. Verify gh authentication.
   - Run `gh auth status`.
   - If unauthenticated, ask the user to run `gh auth login` with repo/workflow scopes.
2. Resolve the PR.
   - Prefer current branch PR via `gh pr view --json number,url`.
   - If user supplied PR number/URL, use that directly.
3. Inspect failing checks with bundled script first:
   - `python "<path-to-skill>/scripts/inspect_pr_checks.py" --repo "." --pr "<number-or-url>"`
   - Add `--json` when machine-friendly output is needed.
4. Use manual fallback only when needed (see `references/usage.md`).
5. Scope non-GitHub Actions checks.
   - If `detailsUrl` is not a GitHub Actions run, label it as external and only report the URL.
   - Do not attempt Buildkite or other external providers.
6. Summarize failures for the user.
   - Provide failing check name, run URL (if any), and concise failure snippet.
   - Call out missing logs explicitly.
7. Draft a concise fix plan and request explicit approval before any code changes.
8. Implement only the approved plan, then summarize diffs and tests.
9. Recheck status.
   - Re-run relevant tests and `gh pr checks` when possible.

## Required Output
- Failure summary per check: provider, status, URL, and error snippet.
- Explicit list of unknowns (for example missing logs, incomplete runs).
- Fix plan before implementation.
- Post-change verification summary after implementation.

## Hard-Blocking Rules
- Do not implement fixes before explicit user approval.
- Do not execute workflows on non-GitHub providers.
- Do not invent root causes when logs are missing; state uncertainty.
- Do not expand scope beyond failing checks unless approved.

## References
- Usage and fallback commands: `references/usage.md`
- Bundled inspector: `scripts/inspect_pr_checks.py`
