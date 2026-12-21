---
id: BENTO-CARD
name: Bento card
status: active
starter: false
last_updated: 2026-12-21
components: [Flex, Box, Text, Badge, Pin]
journeys: []
personas: []
heuristics: [H-001, H-006, H-007, H-008, H-015]
---

# Bento card

## Purpose
The one card shape for anything you can open: a prototype, a concept, a rule, a component, a pull request, a tool. Every grid of things is a grid of these, so every page reads the same.

## When to use
- A collection of items people scan and open (Prototypes, Roots sections, Work, Tools, Roadmap).
- One item that links somewhere and needs a picture or a big glyph to be recognised at a glance.

## When NOT to use
- The title of a page. Use TITLE-CARD.
- A number that summarises a section next to the tree. Use OVERVIEW-TILE.
- Content you read in place (a brief, a table, a form). Put it in a panel: the same fill and radius, no link and no arrow (`Box` with the `hub-card hub-panel` classes in Canopy).

## Structure
In Canopy this is the `Pin` app component (`hub/src/components/shared.jsx`). Top to bottom, all inside one link:
1. Head: the title (`Text size="3" weight="bold"`, one line, truncated) and an arrow on the right (`ArrowRightIcon`, or `ExternalLinkIcon` when it leaves the app)
2. Middle: one picture. A cover screenshot, a live component on a plain sheet, or a big glyph (an id like `H-003`, a number like `#4`)
3. Foot: up to two `Badge`s (soft or solid), then one line of gray meta joined with ` · `

## Rules
- **BENTO-CARD-01** | major | The card is a fill, never an outline: solid panel colour, `--radius-5`, no border and no shadow line at rest (DS-04).
  - check: computed `border-width` is 0 and `box-shadow` is none on the card at rest, in light and dark.
- **BENTO-CARD-02** | major | Every card in one grid is the same size, whatever its content.
  - check: all cards in a grid measure the same width and height (±1 px) at every breakpoint.
- **BENTO-CARD-03** | blocking | The whole card is one link with one accessible name, and it works with a keyboard.
  - check: Tab lands on the card once; Enter opens it; the link's name includes the title; a focus ring shows (H-007).
- **BENTO-CARD-04** | major | The title is one line. Longer text goes in the meta line, the `title` attribute or the page it opens, never in a paragraph under the card.
  - check: no card shows more than one line of title and one line of meta.
- **BENTO-CARD-05** | major | The accent fill is only for a card that needs the person (waiting on them, blocking, failing). Every other card is neutral gray (DS-05).
  - check: each accent card maps to a waiting, blocking or failed state in the data.
- **BENTO-CARD-06** | minor | Hover lifts the card by at most `--space-1` over `--duration-1`, and nothing moves with reduced motion on (H-014, H-015).
  - check: hover transform ≤ `--space-1`; with `prefers-reduced-motion: reduce` the transform is none.
- **BENTO-CARD-07** | major | Badges on a card are `soft` or `solid` and say a state (Draft, Needs you, Blocking), at most two per card.
  - check: no `outline` or `surface` badges; two or fewer per card.

## Do
- Show the thing itself in the middle: a screenshot, the live component, the rule's id. People recognise pictures faster than titles.
- Order cards so the ones that need the person come first.

## Don't
- Don't mix card sizes in a grid to make it look "dynamic". Use the bento layout for variety, not the cards.
- Don't put buttons inside a card. The card is the button.
- Don't use Radix `Card` with `surface` or `classic`: they draw a border.

## States
- **Default**: neutral fill.
- **Needs you**: accent fill (`--accent-3`), with a `Needs you` badge.
- **Hover / focus**: lift and shadow; focus ring on keyboard focus.
- **No picture**: show the big glyph instead, never an empty box.

## Examples
- Canopy: Prototypes, Roots > Heuristics, Roots > Design system, Work, Tools (`hub/src/components/shared.jsx` `Pin`).

## Changelog
- 2026-12-21: Created from Canopy's cards.
