---
id: OVERVIEW-TILE
name: Overview tile
status: active
starter: false
last_updated: 2026-12-21
components: [Grid, Flex, Box, Text, Tiles]
journeys: []
personas: []
heuristics: [H-006, H-007, H-008, H-013]
---

# Overview tile

## Purpose
Small square-ish cards next to the branch tree, one per area, each with a single number. They are quick links: click one and its page drops into the stage.

## When to use
- In the bento shell's middle column, for the areas people jump between all day.

## When NOT to use
- For a list of items. Use BENTO-CARD.
- For more than one number per area.

## Structure
In Canopy this is the `Tiles` app component (`hub/src/components/Tiles.jsx`). A `Grid` of 2 columns × 3 rows that fills the column's height (3 columns on phones). Each tile, centred:
1. The area's icon in a soft disc (decorative)
2. The number (`Text size="7" weight="bold"`)
3. The label (`Text size="2"`, one line)

## Rules
- **OVERVIEW-TILE-01** | major | Six tiles at most, each one area, each with one number that means something to the person (waiting, open, in flight).
  - check: six or fewer tiles; each shows exactly one number with a label.
- **OVERVIEW-TILE-02** | blocking | Each tile is one link to its area, works with a keyboard, and marks the current area with `aria-current="page"`.
  - check: Tab reaches each tile once; Enter opens the page in the stage; the current tile has `aria-current`.
- **OVERVIEW-TILE-03** | major | The tile for the area you're on is lit with the accent fill (`--accent-3`), with no border. Every other tile is neutral.
  - check: exactly one tile has the accent fill when you're in one of the six areas; no tile has a border.
- **OVERVIEW-TILE-04** | major | The tile for things waiting on the person shows its icon in the accent when the count is above zero.
  - check: with one or more waiting, the "Needs you" icon uses the accent; with zero, it's gray.
- **OVERVIEW-TILE-05** | major | Tiles fill the column's full height on wide screens, with even gaps, so nothing floats with empty space below.
  - check: the bottom of the last tile row lines up with the bottom of the branch tree card (±1 px).

## Do
- Use the same icon for an area everywhere: tile, branch node, title card.

## Don't
- Don't add a second line of detail under the label. The page has the detail.

## States
- **Current**: accent fill.
- **Something waiting**: accent icon on "Needs you".
- **Phone**: a 3 × 2 grid above the stage, no fixed height.

## Examples
- Canopy: the middle column on every page (`hub/src/components/Tiles.jsx`).

## Changelog
- 2026-12-21: Created from Canopy's Overview tiles.
