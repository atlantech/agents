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

Run **`pnpm run sync`** when ready to write global files. It can overwrite files
with matching names. Deletion is disabled, so remove stale outputs manually
after renaming or retiring an agent or skill. Run `pnpm run check` to detect
drift after syncing. Start a new session to pick up changes.

| Tool | Agent output | Using the architect |
| --- | --- | --- |
| OpenCode 2 | `~/.config/opencode/agents/*.md` | Select `architect` as the primary agent. |
| Codex | `~/.codex/agents/*.toml` | Ask Codex to use the `architect` agent. For delegation from the main thread, ask it to follow the instructions in `~/.codex/agents/architect.toml` itself. |
| Claude Code | `~/.claude/agents/*.md` | Run `claude --agent architect`. |
| Google Antigravity CLI | `~/.gemini/config/agents/*.md` | Run `agy --agent architect`. |

The architect delegates implementation to `executor` and independent reviews to
`reviewer`. OpenCode keeps the original per-agent models and ordered permission
rules. The other tools inherit their own models. Codex uses a read-only sandbox
for review. Claude Code uses plan mode and tool restrictions for review, plus
[conditional hooks](https://code.claude.com/docs/en/hooks) on both workers to
block Git push, commit, hard reset and clean while keeping Bash available.
Antigravity limits review to reading files, running sandboxed commands and
reporting back.
Shell access can still modify files where the host permits it. The OpenCode Git
command restrictions have no exact equivalent across all four tools.

The OpenCode-only `plan` and `explore` files set model overrides for those
built-in agents. Sync leaves `opencode.json` alone. If the same agent is also
defined inline, keep the model values aligned or remove the redundant inline
override after migration. Provider configuration and credentials stay local.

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
