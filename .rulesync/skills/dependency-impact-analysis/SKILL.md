---
name: dependency-impact-analysis
description: "Use when a change may affect multiple modules, contracts, or runtime paths. Build a dependency blast-radius analysis that maps first- and second-order impacts, required tests, and documentation updates."
codexcli:
  interface:
    display_name: "Dependency Impact Analysis"
    short_description: "Map first and second-order change impact"
    default_prompt: "Build a dependency blast-radius map for this change and list blocking gaps in tests/docs/compatibility."
---

# Dependency Impact Analysis

## Workflow
1. Identify primary changed modules.
2. Map direct dependents and consumers.
3. Map second-order effects across routes/pages/components/state/tests/docs.
4. Build impact severity map.
5. Define mandatory tests and docs sync for each impacted area.

## Required Output

```markdown
## Dependency Blast Radius
- Change:
- Direct dependents:
- Secondary impact:
- Required tests:
- Required docs:
- Highest-risk impacts:
- Blocking gaps:
```

## Command-Ready Discovery
- `rg --files src tests docs`
- `rg -n "from '#src|import .*#src|route|page|component|hook|api|store|context" src tests`

## Hard-Blocking Rules
- Do not complete cross-module changes without second-order impact mapping.
- Do not claim low risk without concrete dependency evidence.
- Do not skip test/doc requirements for impacted modules.

## See Also
- `references/blast-radius-template.md`
