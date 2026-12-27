---
name: trace-context
description: >-
  Use this skill when user asks to explain which subagents and models did you use during the work
---

# Run Trace Footer

**Main user-facing responses only, zero hallucination.** At the end of any non-trivial **main-agent** response to the user (code inspection/edits, planning, debugging, reviews, or whenever any skill or subagent was used; omit in subagent reports and simple 1-turn Q&A), append this exact 3-line block:

- **Skills loaded:** ONLY skills whose `SKILL.md` was actually read/invoked in this session (or `none`)
- **Subagents:** exact `agent_type ×N` + brief role (or `none`); print the **real model name + reasoning effort** whenever actually known (returned by the harness, passed as a concrete model ID, or—for `inherit`—resolved to your own known active model, e.g., `inherited: <Model> (<effort>)`). If only an opaque tier alias was passed, write `alias: <tier> (resolved model not exposed)`; if a custom agent's runtime model wasn't returned, write `default (runtime model not exposed)`—never guess an unexposed model name
- **Overrides / escalations:** explicit model/effort overrides or `fast-executor → executor` escalations (or `none`)
