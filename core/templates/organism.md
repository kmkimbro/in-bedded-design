---
id: BULK-ACTION-TABLE          # UPPER-KEBAB. Prefix for this organism's rule ids.
name: Bulk-action table
status: active                 # active | candidate | retired
starter: false                 # true = example content, not a real rule yet
last_updated: YYYY-MM-DD
components: [Table.Root, Table.Row, Checkbox, Button, Flex]   # Radix names (Name.Part for parts) or your app components
journeys: [weekly-reconciliation]                # journey file names (no .md)
personas: [ops-manager]                          # persona file names (no .md)
heuristics: [H-003, H-007]                       # heuristics that matter most here
---

# Bulk-action table

## Purpose
What this organism is for, in one or two sentences.

## When to use
- …

## When NOT to use
- …

## Structure
The parts, top to bottom or left to right, using real component names.
1. `Flex` action bar: selection count (`Text`) + bulk actions (`Button`)
2. `Table.Root`: `Checkbox` in the first column

## Rules
One rule per line, in this exact shape, so agents and the checker can read it:
`- **<ID>-<NN>** | <blocking, major or minor> | <the rule>`
then an indented `check:` line saying how to test it as pass or fail.

- **BULK-ACTION-TABLE-01** | blocking | Bulk actions appear only when at least one row is selected.
  - check: with zero rows selected, no bulk action Button is visible or focusable.
- **BULK-ACTION-TABLE-02** | major | The toolbar always shows how many rows are selected.
  - check: selecting rows updates a visible count ("3 selected").

## Do
- Plain-language guidance that isn't strict enough to be a rule.

## Don't
- …

## States
Which states matter (empty, loading, error, partial selection…) and how each should behave.

## Examples
Links to screens, branches or Figma frames that get this right.

## Changelog
- YYYY-MM-DD: Created.
