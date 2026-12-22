# The CORE

The CORE is the source of truth for every design agent. Agents read it fresh for every task, build from it, and check their work against it. If something isn't in the CORE, agents treat it as a guess and say so.

```
core/
  design-system/        1. Design system: atomics → components → organisms
  ux-library/
    organisms/             The UX library: organisms and the rules that define them
  vault/                2. User research vault
    personas/              Who we design for
    journeys/              Journey maps and workflows (the steps people take)
    research/              Synthesised findings, each linked to its source
  heuristics/           3. General UX rules, written as pass/fail checks
  training/             How we design: lectures agents follow (Exploration reads innovation.md)
  templates/            The format for every file above
```

## The three parts

**1. Design system.** Three layers, each built from the one below:

| Layer | What it is | Where it lives |
|---|---|---|
| Sub-atomics | Radix tokens: 12-step color scales, space, type, radius, shadow (+ your motion tokens) | Radix Themes, notes in `core/design-system/tokens.md` |
| Components | Radix Themes components, a few Radix Primitives, and your app's own | Radix Themes, list in `core/design-system/components.json` |
| Organisms | Groups of components with rules (a filter bar, a bulk-action table) | `core/ux-library/organisms/` |

The design system is [Radix Themes](https://www.radix-ui.com/themes). Tokens and components come from the package, because that's what ships. `core/design-system/` says how to build with them and lists what's allowed. Organisms live here because they are rules, not code: "a filter bar is search + chips + sort, never more than 5 chips."

**2. User research vault.** Personas, journeys and research findings. Every claim in a persona or journey must point to where it came from (a research file, a Granola call, or "assumption"). This stops agents from confidently designing for made-up users.

**3. UX heuristics.** Rules that apply to any product, such as "don't make people double-click." They sit outside the UX library because they're general knowledge, not your system. Each one is written as a check that passes or fails, with a severity.

## How agents use it

- **Builders** read the organisms, personas and journeys before they build, and compose organism → components → tokens.
- **The auditor** (`/audit`) checks any build, branch, file or screen against the heuristics and organism rules, and reports pass/fail per rule with a severity.
- **The checker script** (`node scripts/check-core.mjs`) checks the CORE itself: required fields, valid severities, unique rule ids, links between files that actually exist, and claims with no source.

## Starter content

Files with `starter: true` in their frontmatter are examples written to show the format. They are not your rules yet. Edit them, replace them, or delete them. When you've replaced them all, set `audit.include_starter_rules: false` in `design-system.config.yaml`.

## Rule ids

Every checkable rule has an id, so audits can report on it and decisions can refer to it:

- Heuristics: `H-001`, `H-002`, ...
- Organism rules: `<ORGANISM-ID>-01`, such as `FILTER-BAR-01`

Never reuse an id. Retire a rule instead of deleting it.
