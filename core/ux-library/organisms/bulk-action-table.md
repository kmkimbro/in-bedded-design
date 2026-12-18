---
id: BULK-ACTION-TABLE
name: Bulk-action table
status: active
starter: true
last_updated: 2026-12-18
components: [Flex, Text, Button, DropdownMenu.Root, AlertDialog.Root, Table.Root, Table.Header, Table.Body, Table.Row, Table.ColumnHeaderCell, Table.Cell, Checkbox, Toast]
journeys: []
personas: []
heuristics: [H-002, H-003, H-007, H-010]
---

# Bulk-action table

> Starter organism, built from Radix Themes (and the Toast primitive for Undo). Replace the rules with yours.

## Purpose
Lets people select several rows and act on them at once.

## When to use
- People regularly do the same action to many items (approve, archive, assign).

## When NOT to use
- The action only ever applies to one item. Put it in the row.

## Structure
1. Action bar, above the table: `<Flex justify="between" align="center" gap="3">` with the count (`<Text size="2" weight="medium">3 selected</Text>`), one primary `Button`, and a `DropdownMenu.Root` "More" for the rest
2. `<Table.Root variant="surface">`: a `Checkbox` in the first `Table.ColumnHeaderCell` (select all) and in the first `Table.Cell` of every `Table.Row`
3. Destructive actions confirm with `AlertDialog.Root`, then show Undo in a `Toast` (Radix Primitive)

## Rules
- **BULK-ACTION-TABLE-01** | blocking | Bulk actions appear only when at least one row is selected.
  - check: with zero rows selected, no bulk action Button is visible or focusable.
- **BULK-ACTION-TABLE-02** | major | The toolbar always shows how many rows are selected.
  - check: selecting rows updates a visible count ("3 selected").
- **BULK-ACTION-TABLE-03** | major | "Select all" says whether it means this page or every matching row.
  - check: after select all, the toolbar text names the scope ("All 25 on this page" or "All 312 invoices").
- **BULK-ACTION-TABLE-04** | blocking | Destructive bulk actions name the count in the confirmation and can be undone.
  - check: the confirm button reads like "Archive 12 invoices", and an Undo appears afterwards (H-003).
- **BULK-ACTION-TABLE-05** | minor | At most one primary bulk action. Others go in a "More" menu after three.
  - check: count Buttons with `variant="solid"` (the default) in the action bar; pass if 1 or fewer.

## Do
- Keep the selection when people sort or page, and say so.

## Don't
- Don't clear the selection after a failed action.

## States
- **Nothing selected**: no toolbar actions.
- **Some selected**: count + actions.
- **All selected**: scope message + "Select all N" link.
- **Action running**: show progress, disable the actions (H-002).
- **Partial failure**: say which rows failed and keep them selected.

## Examples
- Add links to screens that get this right.

## Changelog
- 2026-12-17: Created as a starter example.
- 2026-12-18: Moved to Radix Themes components.
