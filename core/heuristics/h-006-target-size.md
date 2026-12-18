---
id: H-006
title: Targets are big enough to hit
category: accessibility
severity: major
applies_to: [all]
check_by: inspect-ui
status: active
starter: true
source: "WCAG 2.2 2.5.8 (target size, minimum)"
---

# Targets are big enough to hit

> Starter heuristic. Edit it to match how your team works, or retire it.

## Rule
Every clickable or tappable target is at least 24 by 24 CSS pixels, or has enough spacing that a 24 px circle around it touches no other target.

## How to check
1. Measure icon buttons, chips, close buttons and inline links in the prototype. With Radix at your 90% scaling, `IconButton` and `Button` at `size="1"` are about 21.6 px, which is **under 24 px**: they pass only if nothing else clickable is within the spacing allowance around them. Prefer `size="2"` (about 28.8 px) for anything people click often. Also look for anything smaller, such as icons used as buttons without an `IconButton`, or custom CSS that shrinks a control.
2. Check spacing between small targets that sit next to each other.

## Pass
All targets meet 24 x 24, and primary touch targets on mobile are 44 x 44.

## Fail
A 16 px close icon right next to a 16 px edit icon.

## Exceptions
Inline links inside a sentence.
