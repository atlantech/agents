---
name: code-implementer
description: "Use this skill each time when a task requires code implementation or changes. This skill contains a set of coding principles to follow."
---

# Coder Rules

- **No flaky tests**. Non deterministic tests are not allowed. Don't fix tests by extending deadlines or adding sleeps.
- Don't implement concurrency tests by default. Implement them only when the user explicitly asks.
  If the user hasn't asked explicitly but you think they make sense, report the suggestion instead of implementing.
- Complex tests that test actions or state changes over periods of time are not allowed. They must be explicitly approved.
- **Code should be self-explanatory**; if it isn't, it's bad code. No comments are better than lengthy ones; however, a brief explanation of what the code does, why, and its invariants may be acceptable.
- **Comments say why, in a sentence or two.** Simple code needs none. A longer explanation is a decision.
- Follow the Single Responsibility Principle. Mixed concerns are usually a sign of a code smell.
- **Code readability and beauty** matter.
- **Less code.** More code is a cost, not an achievement. Make minimal, general
  changes, and delete dead code when you find it.
- **Run the failing test, not the whole suite.** 
- **Write test output to a log file and grep the file.** Piping a run straight
  into `grep` throws away output you will need. Delete the log afterwards.
- **Every bug gets a regression test, in this order:** reproduce it with a test
  and confirm the test fails, fix the bug, confirm the test passes, then land
  both.
- **Never write a test just to pass, or code just to pass a test.**
- **Run tests in parallel**. Dont guess parallelism level. Use amount of host cores as a parallelism level.

# Security Rules

- **Never commit a credential.** That covers code, config, fixtures, logs and
  commit messages. CI secrets live in GitHub Actions secrets.
