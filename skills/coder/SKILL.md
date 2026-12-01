---
name: coder
description: "Use this skill when a task requires code implementation or changes."
---

# Coder Rules

- When the task involves implementing tests, don't implement concurrency tests by default. Implement them only when the user explicitly asks. If the user hasn't asked explicitly but you think they make sense, report the suggestion instead of implementing.
- Code should be self-explanatory; if it isn't, it's bad code. No comments are better than lengthy ones; however, a brief explanation of what the code does, why, and its invariants may be acceptable.
