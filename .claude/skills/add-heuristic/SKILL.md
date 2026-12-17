---
name: add-heuristic
description: Add, update or retire a UX heuristic (a general UX rule written as a pass/fail check) in the CORE. Use when the user wants to add a UX rule like "don't make people double-click", change one, or when an audit suggests one.
---

# Add Heuristic

Heuristics are general UX rules that apply to any product. Rules that only apply to one organism belong in that organism instead (use `organism-manager`).

## Add
1. Get the rule from the user in their own words.
2. Rewrite it so it can only **pass or fail**. "Make errors helpful" becomes "Every error message appears next to the problem and says how to fix it." Show the user the rewrite.
3. Fill `core.templates/heuristic.md`:
   - `id`: the next free `H-NNN` (never reuse one, even from a retired rule)
   - `category`, `severity` (blocking, major or minor), `applies_to` (all, or kinds of UI)
   - `check_by`: `inspect-code` if it can be checked by reading code, `inspect-ui` if it needs the running UI, `walkthrough` if it needs someone to step through a journey
   - `source`: where the rule comes from
   - **How to check** as numbered steps an agent can follow, plus **Pass**, **Fail** with a concrete example, and **Exceptions**
4. Save to `core.heuristics/<id-lowercase>-<short-name>.md` with `starter: false`, and run `node scripts/check-core.mjs`.

## Update
Change only what was asked. Keep the id.

## Retire
Set `status: retired` and add a line at the bottom saying why. Don't delete it: old audits refer to it.

## Replacing a starter
When the user edits a `starter: true` heuristic to match their team, set `starter: false`. When no starter files are left, offer to set `audit.include_starter_rules: false` in the config.
