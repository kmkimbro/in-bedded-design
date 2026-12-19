# Audit: branch `claude/design-hub` (hub/src)
Date: 2026-12-18 · Stage: production · Verdict: PASS
(Third audit by the auditor agent, at 4daec35. No blocking finding open.)

## History
| Audit | Commit | Verdict | Blocking | Major | Minor |
|---|---|---|---|---|---|
| 1 | 3d691e4 | FAIL | 2 (H-005 visible labels, H-008 contrast) | 7 | 3 |
| 2 | 6d3f143 | FAIL | 1 (H-008: soft accent buttons, menu labels) | 5 | 3 |
| 3 | 4daec35 | **PASS** | 0 | 3 | 3 |
| 4 (redesign) | 4f190f5 | FAIL | 1 (H-008: in Overview's waiting list the phase was shown only by the stepper's colour) | 0 | 4 |

## Since audit 4 (fixed in the next commit, not re-audited)
- H-008: the waiting list shows the PhaseBadge next to each name again; the stepper is extra.
- Board cards are h3 under their column's h2.
- Sidebar counts say what they count ("5 in flight", "4 open").
- Starter badges are back in the CORE lists.
- Dropped the blur that used a spacing token as its radius.
- Audit 4 confirmed text contrast passes on every new element (sidebar, covers, stat tiles, board, Add a tool card), in light and dark.

## Since audit 3 (fixed in the next commit, not re-audited)
- H-004: a failed copy now shows a red icon and a visible message, and network failures from the ticket sources say to check the connection or VPN.
- EMPTY-STATE-02 / H-011: Overview offers `/discovery` when every prototype is done and a link to Work when the work panel is empty. Tools without a repo offers the `hub/tools.json` path to copy.
- Tokens: `.hub-pre` size and colour moved to `Text` props.
- Conventions: unused import dropped; `SearchField` reuses `SearchInput`.

## Still open (minor)
- Raw px for layout widths (search field 220–360px, list columns 220px and 320px, DataList label widths). Radix and the CORE have no width token yet.

## Excepted (CORE-level questions, not hub fixes)
- H-008 / WCAG 1.4.11: Radix's TextField border is 1.57:1 (light) and 2.02:1 (dark).
- H-007 / WCAG 2.4.11: Radix's focus ring (`--focus-8`) is 2.41:1 on white.

## Passed in audit 3
H-001, H-002, H-003, H-005, H-006, H-007, H-008 (no text pair below 4.5:1 on 9 routes, light and dark, at rest and on hover), H-009, H-010, H-012, H-013, H-014, H-015, FILTER-BAR-01 to 05, EMPTY-STATE-01 and 03, tokens (no hardcoded values, no `.rt-*` overrides, Theme set once), icons (Radix Icons only, every icon-only control named), components (all in components.json, used with real props), motion (CSS only, motion.css tokens), production states (default, hover, focus, active, loading, empty, error), WCAG headings, titles, link underlines and live regions.

## Can't check
- Personas and journeys: the vault is empty, so nothing could be checked against user needs.

## Suggestions for the CORE (from the auditor)
1. tokens.md: with the tomato accent, soft and ghost accent Buttons, Badges and Code need `highContrast` in light mode (4.36:1 at rest, 3.95:1 on hover), and so do solid tomato Buttons (white on tomato-9 is 3.87:1). This came up in every audit.
2. Decide what to do about Radix defaults that fail contrast (TextField border, focus ring, DropdownMenu.Label at 3.82:1): a logged exception, or a token override in `paths.tokens`.
3. Add a rule that links inside running text use `underline="always"` (WCAG 1.4.1).
4. Add layout-width tokens or guidance, so px widths stop being recurring findings.
5. FILTER-BAR-01 and -02 conflict at 6+ filters; say overflow filters count as visible through the "N more" trigger. FILTER-BAR's structure should include a visible search label (H-005).
6. Add a rule for focus after a control removes itself and after a route change.
7. Candidate app components for `components.json` → `app_components`: SearchField, FilterChip, FilterBar, EmptyState, Command (Code + CopyButton), PhaseBadge, SeverityBadge, Markdown. Candidate organism: Error banner.
