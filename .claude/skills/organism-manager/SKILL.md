---
name: organism-manager
description: Add, update, retire or check an organism (a group of components with rules) in the CORE's UX library. Use when the user creates or changes an organism, or when a build or audit flags a candidate organism.
---

# Organism Manager

Organisms are the part of the CORE that changes most, so keep every file consistent and checkable.

## Add
1. Ask for (or take from a candidate organism in a handoff or audit): name, purpose, the components it uses, and when to use it.
2. Give it an `id` in UPPER-KEBAB (e.g. `FILTER-BAR`). Check it isn't taken.
3. **Verify every component exists** in `core/design-system/components.json` (Radix Themes as `Name` or `Name.Part`, allowed Primitives, app components) or in `paths.components`. If one doesn't exist, say so. Don't write it in. If Radix has no such component, suggest how to compose it from Radix components, and add it to `app_components` once it exists in code.
4. Write the **Rules**. Each one must pass or fail, so agents can check it:
   `- **<ID>-01** | <blocking, major or minor> | <the rule>`
   `  - check: <how to test it>`
   Suggest rules based on the components, journeys and heuristics, but the user decides. Turn vague guidance ("keep it clean") into **Do / Don't** instead.
5. Link related journeys, personas and heuristics by file name or id.
6. Write the file from `core.templates/organism.md` into `core.organisms/<kebab-name>.md`. Set `status: active` (or `candidate` if the user wants to try it first), `starter: false`, and `last_updated` to today.
7. Run `node scripts/check-core.mjs` and fix any errors for this file.

## Update
1. Read the current file.
2. Make only the requested changes, re-verify any components that were added, and update `last_updated`.
3. Never reuse or renumber a rule id. To drop a rule, strike it through and add "(retired YYYY-MM-DD)".
4. Add a line to the **Changelog** describing what changed, and run the checker.

## Retire
Set `status: retired`, add a changelog line saying why and what replaces it. Don't delete the file: projects may still reference it.

## Check
Run `node scripts/check-core.mjs`, then also report: organisms not updated in 6+ months, organisms still marked `starter: true`, and organisms no journey links to.
