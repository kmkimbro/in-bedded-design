---
id: TITLE-CARD
name: Title card
status: active
starter: false
last_updated: 2026-12-21
components: [Flex, Box, Heading, Text, PageHeader]
journeys: []
personas: []
heuristics: [H-008, H-010]
---

# Title card

## Purpose
A page's title as one big card at the top of the stage: where you are, what this page is for, and the page's own controls. It is the node this page is on the branch map.

## When to use
- At the top of every page, the Overview included.

## When NOT to use
- Inside a card or a dialog. Use a `Heading` there.
- For a single item's detail header with its own progress or status (a prototype's page): that uses a panel with the item's name, still neutral and borderless.

## Structure
In Canopy this is the `PageHeader` app component (`hub/src/components/shared.jsx`). One `Flex` card, wrapping on small screens:
1. Left, bottom-aligned: an eyebrow with the parent section (`Text size="2" color="gray"`), the title (`Heading as="h1" size="8"`), and one line on what the page is for (`Text size="3" color="gray"`)
2. Right: the section's icon in a soft gray disc (decorative), and below it the page's controls (a `SegmentedControl` for the view, at most one `Button`)

## Rules
- **TITLE-CARD-01** | major | There is exactly one title card per page, and it is the first thing in the stage.
  - check: one `h1` per page, inside the title card, and no card above it.
- **TITLE-CARD-02** | major | The card is neutral: the panel fill, no border, no accent background (DS-04, DS-05).
  - check: computed background is the gray panel fill and border-width is 0, in light and dark.
- **TITLE-CARD-03** | minor | The eyebrow names the parent section on pages below a section (Roots > Heuristics), and is the greeting on the Overview.
  - check: every page under Roots or Prototypes shows its parent as the eyebrow.
- **TITLE-CARD-04** | major | The description is one sentence that says what the page is for, not how to use it.
  - check: one sentence; no instructions like "click" or "use the filters".
- **TITLE-CARD-05** | major | The icon is decorative and is the same icon as the section's tile and branch node.
  - check: the icon has `aria-hidden`; it matches the OVERVIEW-TILE and branch map icon for that section.
- **TITLE-CARD-06** | major | Page-level controls live inside the card, on the right, and there is at most one solid button (H-010).
  - check: view switches and the page's primary action are inside the card; zero or one `variant="solid"`.

## Do
- Keep the title short: the section's name, or the item's name.

## Don't
- Don't float a title on the canvas outside a card.
- Don't put search or filters in the title card. They sit just below it (FILTER-BAR).

## States
- **Overview**: eyebrow is the greeting, the title is the hub's name, the line says what waits on you.
- **Narrow screens**: the right column wraps under the text.

## Examples
- Canopy: every page (`hub/src/components/shared.jsx` `PageHeader`).

## Changelog
- 2026-12-21: Created from Canopy's page titles.
