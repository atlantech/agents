---
name: code-implementer
description: "Use this skill whenever a task requires code implementation or changes. This skill contains a set of coding principles to follow."
---

# Before Writing Code

- **Study a sibling first.** Read at least one sibling implementation and its test file in the same module before writing code. Identify existing constructors, constants, errors, helpers, and test harnesses to reuse instead of inventing new ones.
- **Every bug gets a regression test, in this order:** reproduce it with a test and confirm the test fails, fix the bug, confirm the test passes, then land both.

# Code & Architecture

- **Code should be self-explanatory**. Comments say why. A brief explanation of what the code does, why, and its invariants may be acceptable.
  Simple code needs no comments. Clarity is better than cleverness. Write programs as if the most important
  communication they do is not to the computer that executes them but to the human beings who will read and
  maintain the source code in the future (including yourself).
  Keep comments short and non-redundant (preferably 2–6 lines); never duplicate design docs or write sprawling doc comments that drift from the code.
- **Follow the Single Responsibility Principle.** Write simple parts connected by clean interfaces.
  Mixed concerns are usually a sign of a code smell.
- **Code readability and beauty** matter. I like beautiful code and solutions. Ugly code is throwaway code.
  I do not accept or respect throwaway code.
- **Less code.** More code is a cost, not an achievement. Make minimal, general
  changes, and delete dead code when you find it. Design for simplicity; add complexity only where you must.
  Write a big program only when it is clear by demonstration that nothing else will do.
- **One source of truth for domain definitions.** Define domain constants, errors, schemas, and state transitions once in the owning module. Never mirror constants or duplicate state-handling logic across modules, and never invert domain dependencies (e.g., a core entity depending on a higher-level feature's errors).
- **Size high-churn identifiers for growth.** Default append-only or high-churn records (sessions, events, jobs) to 64-bit or non-overflowing primary keys.
- **Prevent accidental argument swaps.** Avoid adjacent bare primitive parameters of the same type (especially IDs) where transposing arguments silently succeeds; use distinct types, parameter objects, or named arguments.
- **Centralize cross-cutting infrastructure helpers.** Extract repeated plumbing (error sanitization, query modifiers, transport error envelopes) once rather than copying it across handlers or repositories.
- **Inject dependencies consistently at construction time.** Give sibling services/components a uniform constructor shape and hold dependencies (stores, loggers, clocks, config) on the instance instead of reaching for global singletons or threading them through every call.

# Testing

- **No flaky tests.** Non-deterministic tests are not allowed. Don't fix tests by extending deadlines or adding sleeps.
- **No concurrency tests by default.** Implement them only when the user explicitly asks.
  If the user hasn't asked explicitly but you think they make sense, report the suggestion instead of implementing.
- **No unapproved time-span tests.** Complex tests that test actions or state changes over periods of time are not allowed without explicit approval.
- **Never write a test just to pass, or code just to pass a test.**
- **Keep test hooks out of production types.** Don't embed test-only callbacks or synchronization hooks as fields on production types; inject test behavior through internal seams or small interfaces instead.
- **Share expensive test harnesses and helpers.** Reuse a single heavy test harness or database instance per test suite (never spin up a container per test), and extract repeated test doubles and fixture builders (fake clocks, data seeders) instead of duplicating them.
- **Run the failing test, not the whole suite.**
- **Write test output to a log file and grep the file.** Piping a run straight into `grep` throws away output you will need. Delete the log afterwards.
- **Run tests in parallel.** Don't guess parallelism level. Use the number of host cores.

# Design Rules

- **Rule of Composition:** Build independent parts that connect cleanly.
- **Rule of Separation:** Separate policy from mechanism and interfaces from engines; policy mutates faster than mechanism.
- **Rule of Transparency:** Design for inspectability and debugging from the start so the code can demonstrate its own correctness.
- **Rule of Robustness:** Robustness comes from simplicity and transparency; avoid special cases and their interactions.
- **Rule of Representation:** Fold knowledge into data so program logic stays simple and obvious.
- **Rule of Least Surprise:** Match the interfaces and conventions of analogous code; avoid things that look almost the same but behave differently.
- **Rule of Repair:** Repair what you can, but when you must fail, fail noisily and as early as possible.
- **Rule of Economy & Generation:** Conserve programmer time over machine time; prefer generated or declarative code over hand-hacking repetition.
- **Rule of Optimization:** Make it run, then make it right, then make it fast. Never optimize before measuring, and prefer simple algorithms when *n* is small.
- **Rule of Extensibility:** Keep joints flexible without building speculative features; version or self-describe formats.

# Security Rules

- **Never commit a credential.** That covers code, config, fixtures, logs and
  commit messages. CI secrets live in GitHub Actions secrets.

# Before Finishing: Self-Cleanup Pass

After tests pass, review your `git diff` against these checks before reporting done:

- [ ] No duplicated constants, helpers, state switches, or test fixtures that already exist elsewhere.
- [ ] No test-only hooks/fields added to production types and no global singletons where dependencies should be injected.
- [ ] New constructors, signatures, and error handling match sibling code in the module.
- [ ] No dead code, unnecessary branches, or comments over 6 lines that restate the code.
- [ ] Changes stay within task scope plus low-risk adjacent cleanup on the touched seam (no unrelated-module churn; keep delegated worker edits strictly within brief scope).
