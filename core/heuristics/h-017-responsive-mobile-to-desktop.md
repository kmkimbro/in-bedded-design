---
id: H-017
title: Responsive from mobile to desktop
category: consistency
severity: blocking
applies_to: [all]
check_by: inspect-ui
status: active
starter: false
source: "Kellee (design lead), 2026-12-21: it should always be responsive, so mobile to desktop"
---

# Responsive from mobile to desktop

## Rule
Every screen works at phone (375px), tablet (768px) and desktop (1280px and 1440px) widths, with no horizontal scrolling, no clipped or overlapping content, and every action reachable, and the layout adapts with Radix responsive props rather than separate mobile and desktop builds.

## How to check
1. Open each screen and state of the build at 375, 768, 1280 and 1440 pixels wide (Playwright viewport, or the browser's responsive mode).
2. At each width, check that the page doesn't scroll sideways: `document.documentElement.scrollWidth` is not larger than the window width.
3. Check that no text, button or input is cut off, overlaps something else, or sits off screen, and that every action available on desktop is also reachable on the phone (it may move into a menu, sheet or dialog, but it must exist).
4. Check that touch targets on phone widths pass H-006.
5. In the code, check that layout changes use Radix responsive props (`{ initial, xs, sm, md, lg, xl }` on `Flex`, `Grid`, `Box`, `Text` and component `size`) and not hardcoded pixel media queries. Custom CSS may only use a media query when no responsive prop can do the job, with Radix's breakpoints (520, 768, 1024, 1280, 1640).
6. Check that the same component tree renders at every width: there is no separate mobile page or `isMobile` fork that drops features.

## Pass
A filter bar shows its filters in one row on desktop (`Flex direction={{ initial: "column", md: "row" }}`). On a phone they collapse behind a "Filters" button that opens a dialog with the same filters. Nothing scrolls sideways, and every filter is still there.

## Fail
A table with eight columns that scrolls sideways off the edge of a 375px screen and pushes the "Save" button out of view. Also a fail: a desktop layout built with fixed `width: 1200px`, or a phone version that hides the "Export" action with no other way to reach it.

## Exceptions
A wide data table may scroll sideways inside its own container on phones, as long as the page itself doesn't and the table's key column stays visible. Internal tools that are only ever used at a desk may set a minimum width, but only with a decision logged in the project's `decisions.md`. Exploration concepts still have to pass: a concept that only works on desktop can't be tested with people on the shop floor.
