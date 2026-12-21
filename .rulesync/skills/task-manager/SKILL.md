---
name: "task-manager"
description: >-
    This skill explains task tracking and task handoff rules. It describes how
    to prepare, modify, verify, and manage coding tasks in a project's tracker
    or in a standalone file such as TASK.md. Use this skill each time you need
    to create, plan, or edit a task rather than immediately implementing it.
---

# Task tracking

- **Where tasks live:** Use the project's task tracking system. When a project has no tracker—or the user asks for a file handoff—save to the requested path (e.g., `TODO.md`) or `TASK.md` at the project root. Read an existing file before editing, update the corresponding task in place, and preserve unrelated content.
- **Stop at the task:** Do not implement the task or modify application code unless the user explicitly asks to proceed with implementation.
- **Ground the task in the repo:** Before writing, learn the project's coding, architecture, and decision-making guidelines, inspect the relevant code, and verify available repo checks (tests, lint, typecheck, vet). For multi-step discovery (locating sibling `Mirror`, `Reuse` helpers, callers, and checks), use `explore` (`subagent-explorer`), then read the narrowed target and sibling files directly so every path, symbol, and check is verified. Never invent code locations or present proposed interfaces as existing ones.
- **Clarify material gaps early:** Ask about missing requirements or choices that materially affect scope, behavior, or approach when they cannot be resolved from the repository. Distinguish assumptions from verified facts.
- **Self-contained for a fresh session:** Design the task as if it will be executed by someone seeing the project for the first time with no conversation history. Carry forward requirements and decisions explicitly; avoid references like "as discussed."
- **Explain context and starting points:**
  - Explain the role of this task in the system and reference the parent task when one exists.
  - **Mirror:** name the closest existing sibling implementation and tests to study for style, constructor shape, errors, and structure.
  - **Reuse:** list existing constants, helpers, test harnesses, and fixtures to reuse instead of recreating.
  - **Boundaries & pitfalls:** note dependency direction, files not to touch, and verified pitfalls discovered while exploring.
- **Describe clear outcomes and sequencing:** Focus on intended outcomes and important implementation decisions, leaving routine coding choices to the executor. If a task spans multiple layers or introduces shared plumbing, sequence the changes (shared piece first, then callers) or suggest splitting it.
- **Guard scope:** State explicit non-goals when they prevent scope creep, speculative refactors, or unnecessary tests. Scale detail to the task—avoid mandatory architecture reviews, risk matrices, exhaustive file inventories, or speculative edge cases.
- **Classify the task:** Label it as `new behavior`, `behavior-preserving change`, or `bugfix`. The class sets test expectations: new behavior is tested against acceptance examples; a refactor is verified by the existing suite; a bugfix starts with a failing regression test.
- **Make acceptance criteria executable:** Write concrete `input → output` examples or verified repository commands that demonstrate completion. Prefer examples over adjectives.
- **Keep testing lean:** Describe essential testing scenarios when needed, but do not overtest the task. Only essential tests are expected; no garbage tests.
- **Balance the scope of a single task:** Each task must be logically complete. When splitting a big chunk of work into tasks, avoid tiny tasks (waste of time) and overly big tasks (imprecise implementation).
- **Learn from executed tasks:** When execution reveals a task-design gap (a missed integration point, a guessed interface, over-testing), propose an update to these rules so the same gap does not repeat.
- **Ask for feedback:** After creating the task, spawn a fresh-context review subagent (`reviewer` at its configured frontier tier, or an equivalent frontier reasoning agent when `reviewer` is unavailable—**never** `explore`, `fast-executor`, `executor`, or any cheaper/low-reasoning model) and ask it to audit the task from a fresh implementer's perspective: with the task text and the repository, but no conversation history. Verify its findings directly and fix what is genuinely unclear or missing.

# Suggested task shape

Adapt to the project's tracker fields and omit sections that add no value:

```markdown
# <Concrete task title>

<Desired outcome, role in the system, and parent task if any.>

## Context
- **Mirror:** `<path/to/sibling>` — closest existing implementation and tests.
- **Reuse:** `<existing helpers, constants, test harness, fixtures>`.
- **Boundaries / pitfalls:** `<constraints, files not to touch, verified pitfalls>`.

## Changes
Focused implementation guidance, key decisions, and ordering when multi-layered.

## Non-goals
What this task explicitly does not build, refactor, or test.

## Done when
Task class (`new behavior` / `behavior-preserving change` / `bugfix`), concrete `input → output` criteria, and verified check commands.
```

# Task quality standards

- Quality standard: a competent engineer or agent entering a fresh session can pick up any ready task, identify the first file to open and patterns to reuse, execute it, and independently demonstrate completion without needing additional conversation.
