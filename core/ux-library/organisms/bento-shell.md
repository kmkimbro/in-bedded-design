---
id: BENTO-SHELL
name: Bento shell
status: active
starter: false
last_updated: 2026-12-21
components: [Grid, Box, Flex, Dialog.Root, Dialog.Content, IconButton, Tiles, PageHeader]
journeys: []
personas: []
heuristics: [H-007, H-013, H-014, H-015]
---

# Bento shell

## Purpose
The app's layout as one bento: the branch tree, the overview tiles and the stage are three cards side by side on the canvas. Nothing is docked to the edge of the window, and the page you pick drops into the stage.

## When to use
- The frame of an internal tool or dashboard with a tree of sections and a few areas people jump between.

## When NOT to use
- A single-purpose screen with no navigation (a dialog flow, a prototype in its own tab).

## Structure
A `Grid` with three columns from `md` up (`auto auto minmax(0, 1fr)`), `gap="4"` and `p="4"`:
1. **Tree card**: the branch map, held in view (`position: sticky`), full height, with the brand at the top and the theme toggle and refresh at the foot
2. **Tiles**: OVERVIEW-TILE, held in view, full height
3. **Stage**: a solid panel that holds the page. The page starts with a TITLE-CARD; its cards are BENTO-CARDs and panels one gray step off the stage

Below `md`: a top bar with the brand, the toggles and a menu button that opens the tree in a `Dialog`; the tiles in a row; then the stage.

## Rules
- **BENTO-SHELL-01** | major | No navigation is docked to the window's edge. The tree, the tiles and the stage are cards with the canvas showing around them.
  - check: there is a `--space-4` gap between each card and the window edge, and between cards.
- **BENTO-SHELL-02** | major | All three cards are fills with `--radius-5` and no border or shadow line (DS-04).
  - check: computed border-width 0 and no box-shadow on the tree, tiles and stage.
- **BENTO-SHELL-03** | major | The stage is one step apart from the cards on it: the stage uses the panel fill, cards on it use the next gray step (gray-2 in light, gray-3 in dark).
  - check: in light and dark, a card on the stage and the stage measure different backgrounds.
- **BENTO-SHELL-04** | minor | A new page drops into the stage: a short slide down and fade over `--duration-4` with `--ease-out`, and only a fade with reduced motion (H-014, H-015).
  - check: the page's enter animation uses those tokens; with `prefers-reduced-motion: reduce` there is no transform.
- **BENTO-SHELL-05** | blocking | The tree is reachable at every size: in the tree card from `md` up, from the menu button below it.
  - check: at 390 px wide, the menu button opens the full tree in a dialog with a title; picking a page closes it.
- **BENTO-SHELL-06** | major | The tree and the tiles stay in view while the stage scrolls on wide screens.
  - check: scroll a long page at 1440 × 900; the tree and tiles don't move.

## Do
- Keep the canvas one step darker than the cards (gray-3 in light, the page background in dark), so the cards read as cards.

## Don't
- Don't add a header bar across the top on wide screens. The title card does that job.
- Don't add a second navigation (an icon rail, tabs) next to the tree.

## States
- **Loading**: the stage shows a spinner and "Loading…", the tree and tiles show their frame.
- **Error**: a `Callout` at the top of the stage says what failed and how to fix it (H-004).

## Examples
- Canopy: `hub/src/App.jsx`.

## Changelog
- 2026-12-21: Created from Canopy's layout.
