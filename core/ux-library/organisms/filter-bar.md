---
id: FILTER-BAR
name: Filter bar
status: active
starter: true
last_updated: 2026-12-18
components: [Flex, TextField.Root, TextField.Slot, Badge, IconButton, DropdownMenu.Root, DropdownMenu.CheckboxItem, Select.Root, Button]
journeys: []
personas: []
heuristics: [H-005, H-006, H-011, H-013]
---

# Filter bar

> Starter organism, built from Radix Themes. Replace the rules with yours.
> Radix has no Chip: a filter chip here is a `Badge` with an `IconButton` inside. Once your app has a real `FilterChip`, add it to `app_components` in `core/design-system/components.json` and use it here.

## Purpose
Lets people narrow a list or table to what they care about, and always see which filters are on.

## When to use
- Above a list or table with more than about 20 items, or more than one way to slice it.

## When NOT to use
- For fewer than about 20 items. Show them all.
- For switching between whole views. Use tabs.

## Structure
All inside `<Flex align="center" gap="2" wrap="wrap">`:
1. `TextField.Root` with a `TextField.Slot` holding a magnifying-glass icon (left)
2. A chip for each active filter: `<Badge size="2" variant="soft">` with label text and an `<IconButton size="1" variant="ghost" aria-label="Remove <filter>">` (middle)
3. `DropdownMenu.Root` "More filters", with a `DropdownMenu.CheckboxItem` per filter, when filters overflow
4. `<Button variant="ghost">Clear all</Button>` when 2 or more filters are on
5. `Select.Root` for sort (right)

## Rules
- **FILTER-BAR-01** | major | Never show more than 5 filter chips. Extra filters go into the "More filters" menu.
  - check: count visible filter chips (Badge with a remove IconButton) in the bar; pass if 5 or fewer.
- **FILTER-BAR-02** | blocking | Every active filter is visible as a chip and can be removed in one click.
  - check: apply each filter; a chip appears with a remove button that clears just that filter.
- **FILTER-BAR-03** | major | When filters are on, a "Clear all" action is visible.
  - check: with 2 or more filters on, a "Clear all" control is visible in the bar.
- **FILTER-BAR-04** | minor | The search input says what it searches.
  - check: the label or placeholder names the fields searched ("Search invoices by number or customer").
- **FILTER-BAR-05** | major | Filtering to zero results shows the empty state with a way to clear filters.
  - check: apply filters that match nothing; the list shows an empty state with "Clear filters" (see EMPTY-STATE).

## Do
- Keep the order of chips the order they were applied.
- Remember filters when people leave and come back, within a session.

## Don't
- Don't hide active filters inside a closed menu.
- Don't apply filters people didn't choose.

## States
- **No filters**: search and sort only.
- **Filters on**: chips + Clear all.
- **Zero results**: empty state with Clear filters.
- **Loading**: keep chips visible, show the list's loading state.

## Examples
- Add links to screens that get this right.

## Changelog
- 2026-12-17: Created as a starter example.
- 2026-12-18: Moved to Radix Themes components.
