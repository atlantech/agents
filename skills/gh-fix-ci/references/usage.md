# GH Fix CI Usage

## Inputs
- `repo`: repository path (default `.`)
- `pr`: PR number or PR URL (optional; defaults to current branch PR)

## Script-first inspection

```bash
python "<path-to-skill>/scripts/inspect_pr_checks.py" --repo "." --pr "<number-or-url>"
python "<path-to-skill>/scripts/inspect_pr_checks.py" --repo "." --pr "<number-or-url>" --json
python "<path-to-skill>/scripts/inspect_pr_checks.py" --repo "." --max-lines 200 --context 40
```

The script handles common `gh` field drift and falls back to job logs when possible.

## Manual fallback

1. Resolve PR:

```bash
gh pr view --json number,url
```

2. List checks:

```bash
gh pr checks <pr> --json name,state,bucket,link,startedAt,completedAt,workflow
```

If `gh` rejects fields, rerun with only supported fields from the error output.

3. Inspect failing GitHub Actions runs:

```bash
gh run view <run_id> --json name,workflowName,conclusion,status,url,event,headBranch,headSha
gh run view <run_id> --log
```

4. If run logs are still unavailable, fetch job logs directly:

```bash
gh api "/repos/<owner>/<repo>/actions/jobs/<job_id>/logs" > "<path>"
```

## External providers

If a failing check points to non-GitHub providers (for example Buildkite), report:
- check name
- provider URL
- status

Do not execute provider-specific tooling in this skill.
