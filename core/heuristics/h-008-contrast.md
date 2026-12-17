---
id: H-008
title: Text has enough contrast
category: accessibility
severity: blocking
applies_to: [all]
check_by: inspect-code
status: active
starter: true
source: "WCAG 2.2 1.4.3 and 1.4.11"
---

# Text has enough contrast

> Starter heuristic. Edit it to match how your team works, or retire it.

## Rule
Body text has at least 4.5:1 contrast with its background, large text and UI component edges at least 3:1, using token pairs that are known to pass.

## How to check
1. List every text and background token pair in the change.
2. Check each pair against the contrast ratio (tokens make this repeatable).
3. Check disabled, placeholder and helper text too, since they're the usual failures.

## Pass
Every pair meets the ratio, or is a disabled control (which is exempt).

## Fail
Light grey helper text on a white card at 2.8:1.

## Exceptions
Disabled controls and pure decoration.
