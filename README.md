# Personal agents

Clone this repository anywhere. Edit the global root rule in
[`rulesync/rules/`](rulesync/rules/), shared prompts and tool settings in
[`rulesync/subagents/`](rulesync/subagents/), and personal skills in
[`rulesync/skills/`](rulesync/skills/).
[`rulesync.jsonc`](rulesync.jsonc) selects the input roots and global targets.

## Set up and preview

Use pnpm 10+ and a Node.js version supported by Rulesync 51 (22.22.2+, 24.15+
or 26+ on their respective release lines). Run these commands from the checkout.

```sh
git submodule update --init --recursive
pnpm install --frozen-lockfile
pnpm test
pnpm run preview
```

`pnpm test` runs `rulesync doctor --strict` and tests sync in temporary home
directories with the checkout both inside and outside `~/.agents`. It checks
generation, cleanup, missing inputs, and that preview and check leave files untouched.
`pnpm run preview` lists pending changes to your home directory without applying them.

## Apply changes

**Run `pnpm run preview` before syncing.** Review the proposed writes and deletions,
and merge any local customizations (including existing global `AGENTS.md`,
`CLAUDE.md`, or `GEMINI.md`—which is shared with Gemini CLI) into `rulesync/` first.
`pnpm run sync` treats the two input roots as the source of truth for the
global rule, agent, and skill paths listed below. It overwrites matching files
and removes obsolete agents, skill directories and extra files within skills.
This includes manually installed agents and skills that Rulesync recognizes,
even if this repo never generated them.

The script checks for Go skills before enabling `--delete` so an uninitialized
submodule cannot silently retire them. Built-in agents, Codex system skills
(`~/.codex/skills/.system/`) and separate plugin directories are outside
the cleanup scope. Custom files can still override built-ins by name.
Run `pnpm run check` to detect pending writes or deletions without applying
them. Start a new session after syncing to pick up changes.

| Tool | Global rule output | Agent output | Using the architect |
| --- | --- | --- | --- |
| OpenCode 2 | `~/.config/opencode/AGENTS.md` | `~/.config/opencode/agents/*.md` | Select `architect` as the primary agent. |
| Codex | `~/.codex/AGENTS.md` | `~/.codex/agents/*.toml` | Ask Codex to use the `architect` agent. For delegation from the main thread, ask it to follow the instructions in `~/.codex/agents/architect.toml` itself. |
| Claude Code | `~/.claude/CLAUDE.md` | `~/.claude/agents/*.md` | Run `claude --agent architect`. |
| Google Antigravity CLI | `~/.gemini/GEMINI.md` | `~/.gemini/config/agents/*.md` | Run `agy --agent architect`. |

The [shared rule](rulesync/rules/overview.md) requires a self-contained brief
and no parent conversation history for every new subagent. OpenCode and
Antigravity CLI use this rule directly. Rulesync adds a tool-specific rule
for [Codex](rulesync/rules/codex.md) to set `fork_turns="none"` on every spawn
and enforce a direct engineering stance and mandatory pre-edit/verification
gates in Codex's main thread, and for [Claude Code](rulesync/rules/claude.md) to
use fresh subagents and avoid conversation forks. These prompt instructions
leave native fork settings, model selection, and sandbox permissions unchanged.

When deciding what to read, retain, or delegate, the main agent prioritizes
reasoning quality and correctness first, context efficiency second, and
token cost third. The [architect](rulesync/subagents/architect.md) evaluates
software designs separately against its engineering criteria.

As the primary agent, the architect can implement directly within its
permissions or assign bounded work using the [shared rules](rulesync/rules/overview.md).
When spawned by another agent, the architect advises the parent without
editing files or delegating. The parent handles implementation and any
independent review.

OpenCode keeps the original per-agent models and ordered permission rules.
Claude Code and Antigravity inherit their own models.
Claude Code uses plan mode and tool restrictions for review, plus
[conditional hooks](https://code.claude.com/docs/en/hooks) on both workers to
block Git push, commit, hard reset and clean while keeping Bash available.
Antigravity limits review to reading files, running sandboxed commands and
reporting back.
Shell access can still modify files where the host permits it. The OpenCode Git
command restrictions have no exact equivalent across all four tools.

The OpenCode-only `plan` file sets a model override for the built-in planner.
The OpenCode-only `fast-executor` file (`~/.config/opencode/agents/fast-executor.md`)
adds a low-cost guided coder on `alibaba-token-plan/qwen3.8-flash#high` for
well-scoped tasks with a clear example, while `executor` stays on
`alibaba-token-plan/deepseek-v4.1-flash-1214#high`
for complex logic and escalations.
The `explore` file targets OpenCode and Codex (`~/.config/opencode/agents/explore.md`
using `alibaba-token-plan/qwen4-35b-a3b`, and `~/.codex/agents/explore.toml`
using `gpt-6.1-terra` at `medium` reasoning). It handles large caller inventories
and log filtering in read-only mode. Sync leaves `opencode.json` alone. If the same agent is also defined inline, keep the
model values aligned or remove the redundant inline override after migration.
Provider configuration and credentials stay local.

## OpenCode models

Edit the `opencode` section of each file in [`rulesync/subagents/`](rulesync/subagents/)
to change the settings that sync writes to `~/.config/opencode/agents/*.md`.

| Agent | `mode` | `model` | Role |
| --- | --- | --- | --- |
| `architect` | `primary` | `alibaba-token-plan/qwen3.8-max#medium` | Lead planner, contract designer, diff verifier |
| `plan` | `primary` | `alibaba-token-plan/qwen3.8-max#medium` | Built-in planner override |
| `reviewer` | `subagent` | `alibaba-token-plan/qwen3.8-max#medium` | Independent adversarial review (frontier-only) |
| `executor` | `subagent` | `alibaba-token-plan/deepseek-v4.1-flash-1214#high` | Heavyweight coder (complex logic & escalations) |
| `fast-executor` | `subagent` | `alibaba-token-plan/qwen3.8-flash#high` | Guided implementation following existing patterns |
| `explore` | `subagent` | `alibaba-token-plan/qwen4-35b-a3b#high` | Read-only factual searches and log filtering |

## Codex models and reasoning

Edit the `codexcli` section of each file in [`rulesync/subagents/`](rulesync/subagents/)
to change the settings that sync writes to `~/.codex/agents/*.toml`.

| Agent | `model` | `model_reasoning_effort` | `sandbox_mode` |
| --- | --- | --- | --- |
| `architect` | `gpt-6.3-astra` | `high` | `read-only` |
| `executor` | `gpt-6.3-astra` | `medium` | `workspace-write` |
| `reviewer` | `gpt-6.3-astra` | `high` | `read-only` |
| `explore` | `gpt-6.1-terra` | `medium` | `read-only` |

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

### Optional `~/.codex/config.toml` tuning

Codex loads `~/.codex/AGENTS.md` as a `user`-role message below the model's
built-in `developer` prompt, and `gpt-6.3-astra`'s built-in prompt uses a
generalist collaborator persona without a dedicated `# Coding Style` section.
Because Rulesync does not manage top-level `personality` or
`developer_instructions` in `~/.codex/config.toml`, add the snippet below to
`~/.codex/config.toml` if you want the engineering stance enforced at the
`developer` role and the built-in collaborator persona stripped:

```toml
personality = "none"
developer_instructions = '''
# Communication & Engineering Stance
- Be direct, technical, and concise. No filler, preamble, flattery, or generic advice.
- Lead with concrete diagnosis, trade-offs, or diffs backed by `file:line` references and raw command output.
- Challenge flawed premises or shortcuts directly. Never ship symptom patches, silent fallbacks, or swallowed errors as final fixes.

# Coding Style & Invariants
- Priority order: (1) correctness and root-cause resolution, (2) simplicity and minimal final complexity (clean up messy, dead, or duplicated code on and adjacent to the touched seam when covered by tests; keep unrelated modules out of scope), (3) explicit ownership, invariants, and loud failure paths.
- Proactively surface real adjacent bugs, matching flaws in sibling code, or cross-module debt spotted during investigation without silently rewriting unrelated modules.
- Preserve caller contracts, edge cases, and consistency across partial failures, retries, and concurrency.
- Reuse existing repo helpers, types, errors, and conventions; avoid unnecessary indirection, speculative abstractions, duplicated business rules, or unrelated-module churn.

# Mandatory Execution Gates
1. Before any code edit, read and follow the `code-implementer` skill (plus relevant stack skills such as `golang-how-to`). Before any code review, read `code-reviewer`.
2. Before editing, inspect the target code, at least one sibling implementation + test in the same module, and repo quality gates (`package.json`, `Makefile`, `go.mod`, CI).
3. For bugfixes: reproduce with a failing test first, verify it fails, fix the root cause, confirm it passes.
4. Before reporting done: run relevant checks/tests after the final edit, inspect `git status` and full `git diff` (including untracked files), and report exact commands and results.
'''
```

Verify that `personality = "none"` stripped the collaborator block and that
`developer_instructions` appears in the `developer` role without starting a
session:

```sh
codex debug prompt-input | jq '.[] | {role, len: (.content | tostring | length)}'
```

## Skills

The pnpm scripts run Rulesync directly with two input roots. The
[Go submodule](vendor/cc-skills-golang) supplies Go skills, and `rulesync/`
supplies personal rules, agents, and skills. Personal definitions take precedence
when the same path occurs in both roots. Keep inactive skills in [`disabled/`](disabled/).

Add a skill at `rulesync/skills/<name>/SKILL.md`. Put supporting files next
to it. For Codex display names and default prompts, use `codexcli.interface`
in the frontmatter, as in [code-reviewer](rulesync/skills/code-reviewer/SKILL.md).
Rulesync generates `agents/openai.yaml` for Codex.

All four targets receive personal and Go skills, including supporting files.

| Tool | Global skills directory |
| --- | --- |
| OpenCode | `~/.config/opencode/skills` |
| Codex | `~/.agents/skills` |
| Claude Code | `~/.claude/skills` |
| Google Antigravity CLI | `~/.gemini/antigravity-cli/skills` |

If you clone into `~/.agents`, the top-level `skills/` directory is ignored
because it contains Codex output. Always edit `rulesync/skills/`. After moving
the checkout, run `pnpm run preview` and `pnpm run sync` from the new root.
