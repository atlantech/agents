---
name: "doc"
description: "Use when the task involves reading, creating, or editing `.docx` documents, especially when formatting or layout fidelity matters; prefer `python-docx` plus the bundled `scripts/render_docx.py` for visual checks."
---


# DOCX Skill

## When to use
- Read or review DOCX content where layout matters (tables, diagrams, pagination).
- Create or edit DOCX files with professional formatting.
- Validate visual layout before delivery.

## Workflow
1. Prefer visual review (layout, tables, diagrams).
   - Use `scripts/render_docx.py` or DOCX -> PDF -> PNG rendering flow.
   - If these tools are missing, install them or ask the user to review rendered pages locally.
2. Use `python-docx` for edits and structured creation (headings, styles, tables, lists).
3. After each meaningful change, re-render and inspect the pages.
4. If visual review is not possible, extract text with `python-docx` as a fallback and call out layout risk.
5. Keep intermediate outputs organized and clean up after final approval.

## Required Output
- Final document path and what changed.
- Verification method used (visual render or text fallback).
- Paths to rendered pages when generated.
- Explicit residual layout risk if visual verification was not possible.

## Quality expectations
- Deliver a client-ready document: consistent typography, spacing, margins, and clear hierarchy.
- Avoid formatting defects: clipped/overlapping text, broken tables, unreadable characters, or default-template styling.
- Charts, tables, and visuals must be legible in rendered pages with correct alignment.
- Use ASCII hyphens only. Avoid U+2011 (non-breaking hyphen) and other Unicode dashes.
- Citations and references must be human-readable; never leave tool tokens or placeholder strings.

## Hard-Blocking Rules
- Do not claim layout correctness without visual review unless explicitly impossible and documented.
- Do not leave placeholder text/tool artifacts in final DOCX output.
- Do not skip re-render loop after meaningful formatting changes.

## References
- Setup, dependencies, and rendering commands: `references/setup.md`
- Bundled renderer: `scripts/render_docx.py`
