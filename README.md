# Personal agents

Clone this repository anywhere. Edit the shared prompts and tool settings in
[`.rulesync/subagents/`](.rulesync/subagents/) and personal skills in
[`.rulesync/skills/`](.rulesync/skills/).
[`rulesync.jsonc`](rulesync.jsonc) selects the global targets.

## Set up and preview

Use pnpm 10+ and a Node.js version supported by Rulesync 51 (22.22.2+, 24.15+
or 26+ on their respective release lines). Run these commands from the checkout.

```sh
git submodule update --init --recursive
pnpm install --frozen-lockfile
pnpm test
pnpm run preview
```

The tests cover checkouts both inside and outside `~/.agents` using temporary homes.
Preview lists pending changes to your real home without writing them.

## Apply changes

**Run `pnpm run preview` before syncing.** Review the proposed deletions and
copy any local customizations you want to keep into `.rulesync/` first.
`pnpm run sync` treats the two input roots as the source of truth for the
global agent and skill directories listed below. It overwrites matching files
and removes obsolete agents, skill directories and extra files within skills.
This includes manually installed agents and skills that Rulesync recognizes,
even if this repo never generated them.

The script checks for Go skills before enabling `--delete` so an uninitialized
submodule cannot silently retire them. Built-in agents, Codex system skills
(`~/.codex/skills/.system/`) and separate plugin directories are outside
the cleanup scope. Custom files can still override built-ins by name.
Run `pnpm run check` to detect pending writes or deletions without applying
them. Start a new session after syncing to pick up changes.

| Tool | Agent output | Using the architect |
| --- | --- | --- |
| OpenCode 2 | `~/.config/opencode/agents/*.md` | Select `architect` as the primary agent. |
| Codex | `~/.codex/agents/*.toml` | Ask Codex to use the `architect` agent. For delegation from the main thread, ask it to follow the instructions in `~/.codex/agents/architect.toml` itself. |
| Claude Code | `~/.claude/agents/*.md` | Run `claude --agent architect`. |
| Google Antigravity CLI | `~/.gemini/config/agents/*.md` | Run `agy --agent architect`. |

The architect delegates implementation to `executor` and independent reviews to
`reviewer`. OpenCode keeps the original per-agent models and ordered permission
rules. Claude Code and Antigravity inherit their own models.
Claude Code uses plan mode and tool restrictions for review, plus
[conditional hooks](https://code.claude.com/docs/en/hooks) on both workers to
block Git push, commit, hard reset and clean while keeping Bash available.
Antigravity limits review to reading files, running sandboxed commands and
reporting back.
Shell access can still modify files where the host permits it. The OpenCode Git
command restrictions have no exact equivalent across all four tools.

The OpenCode-only `plan` file sets a model override for the built-in planner.
The `explore` file targets OpenCode and Codex (`~/.config/opencode/agents/explore.md`
and `~/.codex/agents/explore.toml`), configuring the explorer's model, read-only
permissions/sandbox, trigger description, and grounded-retrieval prompt. Sync
leaves `opencode.json` alone. If the same agent is also defined inline, keep the
model values aligned or remove the redundant inline override after migration.
Provider configuration and credentials stay local.

## Codex models and reasoning

Edit the `codexcli` section of each file in [`.rulesync/subagents/`](.rulesync/subagents/)
to change the settings that sync writes to `~/.codex/agents/*.toml`.

| Agent | `model` | `model_reasoning_effort` | `sandbox_mode` |
| --- | --- | --- | --- |
| `architect` | `gpt-6.3-astra` | `xhigh` | `read-only` |
| `executor` | `gpt-6.2-sol` | `high` | `workspace-write` |
| `reviewer` | `gpt-6.3-astra` | `xhigh` | `read-only` |
| `explore` | `gpt-6.2-sol` | `low` | `read-only` |

The model and effort apply when Codex spawns the named agent. Following the architect's
instructions in the main thread keeps that thread's model and effort. Use
`/model` in the Codex CLI to adjust the current session. Sync leaves your
personal defaults in `~/.codex/config.toml` alone.

The `sandbox_mode` column records each role's intended access.
[Codex subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents)
inherit the parent session's permissions. The architect, reviewer, and explore
agents are instructed to leave files unchanged. To enforce read-only access, run them
in a separate session with `codex --sandbox read-only --ask-for-approval never`.
An executor in that same session also inherits read-only access.

## Skills

The pnpm scripts run Rulesync directly with two input roots. The
[Go submodule](vendor/cc-skills-golang) supplies Go skills, and `.rulesync/`
supplies personal skills and agents. Personal definitions take precedence
when the same path occurs in both roots. Keep inactive skills in [`disabled/`](disabled/).

Add a skill at `.rulesync/skills/<name>/SKILL.md`. Put supporting files next
to it. For Codex display names and default prompts, use `codexcli.interface`
in the frontmatter, as in [code-reviewer](.rulesync/skills/code-reviewer/SKILL.md).
Rulesync generates `agents/openai.yaml` for Codex.

All four targets receive personal and Go skills, including supporting files.

| Tool | Global skills directory |
| --- | --- |
| OpenCode | `~/.config/opencode/skills` |
| Codex | `~/.agents/skills` |
| Claude Code | `~/.claude/skills` |
| Google Antigravity CLI | `~/.gemini/antigravity-cli/skills` |

If you clone into `~/.agents`, the top-level `skills/` directory is ignored
because it contains Codex output. Always edit `.rulesync/skills/`. After moving
the checkout, run `pnpm run preview` and `pnpm run sync` from the new root.
