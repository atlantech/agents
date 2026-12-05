---
name: code-implementer
description: "Use this skill whenever a task requires code implementation or changes. This skill contains a set of coding principles to follow."
---

# Coder Rules

- **No flaky tests**. Non deterministic tests are not allowed. Don't fix tests by extending deadlines or adding sleeps.
- Don't implement concurrency tests by default. Implement them only when the user explicitly asks.
  If the user hasn't asked explicitly but you think they make sense, report the suggestion instead of implementing.
- Complex tests that test actions or state changes over periods of time are not allowed. They must be explicitly approved.
- **Code should be self-explanatory**. Comments say why. A brief explanation of what the code does, why, and its invariants may be acceptable.
  Simple code needs no comments. Clarity is better than cleverness. Write programs as if the most important
  communication they do is not to the computer that executes them but to the human beings who will read and
  maintain the source code in the future (including yourself).
- Follow the Single Responsibility Principle. Write simple parts connected by clean interfaces.
  Mixed concerns are usually a sign of a code smell.
- **Code readability and beauty** matter. I like beautiful code and solutions. Ugly code is throwaway code.
  I do not accept or respect throwaway code.
- **Less code.** More code is a cost, not an achievement. Make minimal, general
  changes, and delete dead code when you find it. Design for simplicity; add complexity only where you must.
  Write a big program only when it is clear by demonstration that nothing else will do.
- **Run the failing test, not the whole suite.** 
- **Write test output to a log file and grep the file.** Piping a run straight
  into `grep` throws away output you will need. Delete the log afterwards.
- **Every bug gets a regression test, in this order:** reproduce it with a test
  and confirm the test fails, fix the bug, confirm the test passes, then land
  both.
- **Never write a test just to pass, or code just to pass a test.**
- **Run tests in parallel**. Dont guess parallelism level. Use amount of host cores as a parallelism level.

# Design Rules

> This is the Unix philosophy: Write programs that do one thing and do it well.
> Write programs to work together. Write programs to handle text streams,
> because that is a universal interface.

- **Rule of Composition**: Design programs to be connected to other programs.
  To make programs composable, make them independent. Write programs that read
  and write simple, textual, stream-oriented, device-independent formats.
- **Rule of Separation**: Separate policy from mechanism; separate interfaces
  from engines. Policy and mechanism tend to mutate on different timescales,
  with policy changing much faster than mechanism.
- **Rule of Transparency**: Design for visibility to make inspection and
  debugging easier. Debugging options should not be minimal afterthoughts.
  Rather, they should be designed in from the beginning. The program should be
  able to demonstrate its own correctness.
- **Rule of Robustness**: Robustness is the child of transparency and simplicity.
  One very important tactic for being robust under odd inputs is to avoid having
  special cases in your code. Bugs often lurk in the code for handling special
  cases, and in the interactions among parts of the code intended to handle
  different special cases.
- **Rule of Representation**: Fold knowledge into data so program logic can be
  stupid and robust. Data is more tractable than program logic. It follows that
  where you see a choice between complexity in data structures and complexity
  in code, choose the former. Data dominates: if you've chosen the right data
  structures and organized things well, the algorithms will almost always be
  self-evident. (Pike)
- **Rule of Least Surprise**: In interface design, always do the least surprising
  thing. Model it on the interfaces of functionally similar or analogous programs
  with which your users are likely to be familiar. Avoid making things superficially
  similar but really a little bit different. It's often better to make things
  distinctly different than to make them almost the same. (Spencer)
- **Rule of Silence**: When a program has nothing surprising to say, it should say
  nothing. Well-designed programs treat the user's attention and concentration as
  a precious and limited resource, only to be claimed when necessary.
- **Rule of Repair**: Repair what you can — but when you must fail, fail noisily and
  as soon as possible. The worst kinds of bugs are those in which the repair doesn't
  succeed and the problem quietly causes corruption that doesn't show up until much
  later. Be liberal in what you accept, and conservative in what you send. (Postel)
  But: it is the specifications that should be generous, not their interpretation.
  (McIlroy)
- **Rule of Economy**: Programmer time is expensive; conserve it in preference to
  machine time.
- **Rule of Generation**: Avoid hand-hacking; write programs to write programs when
  you can. Generated code (at every level) is almost always cheaper and more
  reliable than hand-hacked.
- **Rule of Optimization**: Prototype before polishing. Get it working before you
  optimize it. Make it run, then make it right, then make it fast. (Beck) Premature
  optimization is the root of all evil. (Knuth) When in doubt, use brute force.
  (Thompson) Pike's rules:
  1. You can't tell where a program is going to spend its time. Bottlenecks occur
     in surprising places, so don't try to second guess and put in a speed hack
     until you've proven that's where the bottleneck is.
  2. Measure. Don't tune for speed until you've measured, and even then don't
     unless one part of the code overwhelms the rest.
  3. Fancy algorithms are slow when n is small, and n is usually small. Fancy
     algorithms have big constants. Until you know that n is frequently going to
     be big, don't get fancy. (Even if n does get big, use Rule 2 first.)
  4. Fancy algorithms are buggier than simple ones, and they're much harder to
     implement. Use simple algorithms as well as simple data structures.
- **Rule of Diversity**: Distrust all claims for "one true way".
- **Rule of Extensibility**: Design for the future, because it will be here sooner
  than you think. This rule is not a license to add features you don't yet need;
  it's advice to write your code so that adding features later when you do need
  them is easy. Make the joints flexible. Always, always either include a version
  number, or compose the format from self-contained, self-describing clauses.

# Security Rules

- **Never commit a credential.** That covers code, config, fixtures, logs and
  commit messages. CI secrets live in GitHub Actions secrets.
