---
id: EMPTY-STATE
name: Empty state
status: active
starter: true
last_updated: 2026-12-18
components: [Flex, Box, Heading, Text, Button]
journeys: []
personas: []
heuristics: [H-011]
---

# Empty state

> Starter organism, built from Radix Themes. Replace the rules with yours.

## Purpose
Tells people why there's nothing here and what to do next.

## When to use
- Any list, table, dashboard or search with no content to show.

## When NOT to use
- While content is still loading. Use the loading state.

## Structure
All inside `<Flex direction="column" align="center" gap="3" py="8">`:
1. Optional decorative image or icon in a `Box`
2. `<Heading size="4">` that says what's empty, and `<Text size="2" color="gray">` that says why
3. One `Button` for the next step

## Rules
- **EMPTY-STATE-01** | major | The text says why it's empty: nothing created yet, filters match nothing, or no access.
  - check: each of the three causes shows a different message.
- **EMPTY-STATE-02** | major | There is exactly one clear next step.
  - check: one Button or link that creates, imports, clears filters or requests access.
- **EMPTY-STATE-03** | minor | Images and icons in the empty state are decorative and hidden from screen readers.
  - check: the image has an empty alt, or the icon has aria-hidden.

## Do
- Write the heading in the user's words ("No invoices yet").

## Don't
- Don't show an empty state while loading.

## States
- **First use**: explain the feature and offer to create the first item.
- **No results**: offer to clear filters.
- **No access**: say who can grant it.

## Examples
- Add links to screens that get this right.

## Changelog
- 2026-12-17: Created as a starter example.
- 2026-12-18: Moved to Radix Themes components.
