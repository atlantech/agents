---
name: "task-manager"
description: >-
    This skill explains task tracking rules. It describes how to prepare, modify, verify, and manage tasks.
    Use this skill each time you need to create or edit a task.
---

# Task tracking

- Use the project's task tracking system. Task tracking systems may differ, but the rules for formulating tasks are the same.
- Before writing the task, learn the project's coding, architecture, and decision-making skills and guidelines.
- Design the task as if it were to be executed by someone seeing the project for the first time.
- Explain the role of this task in the system.
- Reference related docs, code, or other information when needed. Name the closest existing implementation
  to study for style and structure, and list verified pitfalls discovered while exploring the code.
- Reference the parent task when one exists.
- Describe clear outcomes in the task.
- Classify the task: new behavior, behavior-preserving change, or bugfix. The class sets test expectations:
  new behavior is tested against the acceptance examples; a refactor is verified by the existing suite;
  a bugfix starts with a failing regression test.
- Make acceptance criteria executable: each criterion is a concrete input → output example or a verified
  command that demonstrates the outcome. Prefer examples over adjectives.
- Describe testing scenarios when needed, but do not overtest the task. Only essential tests are expected; no garbage tests.
- The task must be logically complete.
- **Balance the scope of a single task**. When splitting a big chunk of work into a set of tasks, think about the best scope for an individual task.
  Avoid tiny tasks when possible because they are a waste of time. Big tasks may cause imprecise implementation.
- Learn from executed tasks. When execution reveals a task-design gap (a missed integration point, a guessed
  interface, over-testing), propose an update to these rules so the same gap does not repeat.
- **Ask for feedback**. After creating the task, spawn a subagent and ask it to review the task as an
  executor would: with the task text and the repository, but no conversation history. Fix what it finds
  unclear or missing.

# Task quality standards

- quality standard would be that a competent engineer entering a fresh session can pick up any ready task, understand the problem, execute it, and independently demonstrate completion without needing additional conversation
