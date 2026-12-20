---
name: commit-changes
description: "Prepare or create scoped Git commits when the user asks to commit changes, prepare a commit, or split completed work into logical commits."
codexcli:
  interface:
    display_name: "Commit Changes"
    short_description: "Create scoped commits with verified changes"
---

# Commit Changes

Turn completed work into clear, scoped commits while preserving unrelated changes.

## Establish scope

- Read applicable repository instructions, the current branch, Git status, staged and unstaged diffs, relevant untracked files, and recent commit messages. Treat the existing index as user work, not as blanket authorization to commit everything in it.
- Infer the intended scope from the user's request and the work already completed in the session. Ask only when ambiguity would materially change what gets committed.
- A request to commit authorizes creating the scoped commit without another confirmation. A request only to prepare, review, or suggest a commit stops before creating it. Follow the user's latest instruction and existing execution permissions.
- If a merge, rebase, cherry-pick, or unresolved conflict is in progress, handle it only when the user's task covers that operation; otherwise report the blocker before changing the index.

## Review and verify

- Inspect the proposed changes for accidental secrets, debug output, and unnecessary generated artifacts. Do not print secret values. Keep generated files required by repository conventions.
- Run repository-required checks appropriate to the changed files. Reuse successful results from the same session when they cover the exact content being committed and relevant configuration has not changed. Use `git diff --check` and, after staging, `git diff --cached --check` for whitespace errors.
- If required checks fail or cannot run, fix issues within the authorized scope or report the blocker. Do not silently skip checks or claim unexecuted checks passed. Honor an explicit user instruction to proceed with a disclosed validation limitation.
- Keep fixes focused on the requested work. Split commits when requested or when independent changes clearly benefit from separate commits; keep each commit coherent, including required tests and supporting files.

## Stage and commit

- Stage explicit paths or selected hunks. Avoid blanket staging unless every affected file has been reviewed and belongs to the requested scope.
- Preserve unrelated staged and unstaged work. For mixed files, stage only task-related hunks. If the index contains unrelated changes, use a method that demonstrably preserves that index state, or ask how to proceed; never silently reset or stash user work.
- Review the complete staged diff and file list before committing. They must match the intended commit, including additions, deletions, renames, and relevant untracked files. If nothing remains to commit, report that instead of creating an empty commit.
- Follow repository message conventions, using recent history when no explicit convention exists. Use Conventional Commits only when the repository or user calls for them. Write a concise subject describing the resulting behavior; add a body when the reason, tradeoff, or compatibility impact needs explanation.
- Use structured arguments or a temporary message file for multiline messages so shell expansion cannot change the text.
- Create the commit with normal hooks enabled. Do not push, amend, rewrite history, bypass hooks, or alter signing or identity settings unless the user explicitly requests the action.
- If hooks fail or modify files, inspect the outcome and Git status before retrying. Review and restage only intended changes, and rerun checks affected by modifications. If the same failure repeats without new evidence or a concrete fix, stop and report it rather than looping or bypassing the hook.

## Confirm the result

- Inspect the created commit and final Git status. Confirm the actual committed changes match the requested scope and unrelated work remains intact.
- Report the commit hash and subject, checks performed or reused, and any remaining uncommitted changes or validation limitations. For preparation-only requests, report the staged scope and proposed message and state that no commit was created.
