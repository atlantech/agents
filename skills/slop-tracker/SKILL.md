---
name: slop-tracker
description: "Use when closing an implemented coding task, merging work that completes one, or recording slop at the user's explicit request."
---

# Slop Tracker

Keep `SLOP-TRACKER.md` in the repository root. If the file is missing, create it from the template below before applying the update.

Increment `Total tasks implemented` once for each completed task that required writing or modifying code. For a ticketed task, count it at issue closure. For a task without a ticket, count it at the merge that completes it. This update requires only the aggregate counter.

When the user explicitly asks to record slop, find the task’s entry by ticket ID (for example, `PROJ-42` or `owner/repo#123`). For a task without a ticket, use its PR reference when available. Otherwise, use the merge commit.

Use a short phrase for the intended task. For each finding, record its date and one short clause describing what went wrong.

- For the first finding, increment the slop counter and add one Markdown bullet on a single line. Include the planner and executor model names when known.
- For another finding on the same task, append it to the slop field on the same line. Count each flagged task once.

## SLOP-TRACKER.md template

```markdown
Total tasks implemented: 0
Slop tasks: 0

## Slop entries

<!-- Row format: - {task reference} | Task: {intended change} | Slop: {date} {one short clause} | Planner: {model} | Executor: {model} -->
```
