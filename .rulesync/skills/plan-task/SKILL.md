---
name: plan-task
description: "Prepare or revise a concise, repository-grounded coding task for another agent and save it to TASK.md or a requested path. Use when the user wants a task handoff or written implementation plan, rather than immediate implementation."
codexcli:
  interface:
    display_name: "Plan Task"
    short_description: "Write clear coding tasks grounded in the repository"
    default_prompt: "Use $plan-task to turn this request into a concise, implementation-ready TASK.md."
---

# Plan Task

Turn a coding request into a task another agent can implement without the original conversation. Use the active model; do not delegate this workflow.
You can spawn subagents to investigate or do research when needed.

## Design the task

1. Inspect the relevant repository instructions, code, and available checks. Establish the current behavior and the requested outcome before choosing an approach. Keep exploration focused on the task.
2. Ask about missing requirements or choices that materially affect scope, behavior, or the approach and cannot be resolved from the repository. Resolve these before treating the task as ready. Use stated defaults for minor details; distinguish assumptions from verified facts.
3. Write focused guidance: the intended outcome, necessary context, important implementation decisions, and observable completion criteria. Include relevant code locations and existing interfaces when they help the executor find the right starting point. Leave routine coding choices to the executor.
4. Review the task as a handoff: could a fast, literal agent with the repository and no chat history identify
   the first file to open, which sibling pattern and existing helpers/fixtures to reuse, how to observe the
   current behavior, and the checks that prove the task is done—without guessing? If the task spans multiple
   layers or introduces shared plumbing, sequence `## Changes` into explicit steps (shared piece first, then
   callers) or suggest splitting it. Fix any missing piece that matters for this task, remove repetition and
   details that do not help implementation, then save the task.
5. Before giving the final plan, spawn a subagent and ask it to review your plan.

Do not implement the task or modify application code during this workflow.

## Write a concise handoff

Use this shape as a starting point. Adapt or omit sections that add no useful information:

```markdown
# <Concrete task title>

<Desired outcome and why it is needed.>

## Context
Relevant existing behavior, constraints, and verified pitfalls.
- **Mirror:** `<path/to/sibling>` — closest existing implementation and tests to match for constructor shape, errors, and structure.
- **Reuse:** `<existing constants, helpers, test harness, fixtures>` — shared pieces to use instead of recreating.
- **Boundaries:** `<dependency direction, forbidden patterns, or files not to touch>` — omit when none apply.

## Changes
Focused implementation guidance and important decisions.

## Non-goals
What this task explicitly does not build, refactor, or test. Include only when scope needs guarding.

## Done when
Observable acceptance criteria and relevant verification (tests plus verified lint/typecheck/vet commands).
```

- Carry forward requirements and decisions from the conversation explicitly. Avoid references such as "as discussed" or "use the earlier approach."
- Include exact interfaces, dependencies, ordering, or boundaries only when needed to prevent a concrete implementation mistake. Do not invent code locations or present proposed interfaces as existing ones.
- Scale detail to the task. Avoid mandatory architecture reviews, risk matrices, exhaustive file inventories, speculative edge cases, and arbitrary word counts. Add more structure only when the task needs it.
- Classify the task as new behavior, behavior-preserving change, or bugfix, and set test expectations
  accordingly: acceptance examples for new behavior, the existing suite for refactors, a failing regression
  test first for bugfixes.
- State non-goals when they prevent scope creep or speculative tests.
- Write acceptance criteria as concrete input → output examples or verified commands; prefer examples over adjectives.
- Name relevant existing checks or test commands after verifying them in the repository (including lint/typecheck/vet commands when available). Describe the behavior to verify; do not add tests solely to fill a section or claim that proposed checks have already passed.

## Save and finish

- Honor a user-specified output path, including `TODO.md`. Otherwise use `TASK.md` at the target project's root; outside a repository, use the selected project directory.
- Read an existing destination before editing. When revising a task, update its corresponding content in place. Preserve unrelated content; append a clearly separated task when the destination contains other work. Respect the existing format when adding an entry to a task list.
- If the intended task or target project cannot be identified unambiguously, clarify rather than overwrite or write to an arbitrary project.
- When writing is allowed, save the task directly without an extra confirmation step. If the active mode prohibits file changes, return the complete task in chat and explicitly state that it has not been saved. Respect filesystem permissions.
- After saving, briefly report the path. Stop at the handoff; do not start implementation.
