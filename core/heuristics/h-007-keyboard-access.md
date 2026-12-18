---
id: H-007
title: Everything works with a keyboard
category: accessibility
severity: blocking
applies_to: [all]
check_by: walkthrough
status: active
starter: true
source: "WCAG 2.2 2.1.1 and 2.4.7"
---

# Everything works with a keyboard

> Starter heuristic. Edit it to match how your team works, or retire it.

## Rule
Every interactive element can be reached with Tab, used with Enter or Space (or arrow keys where expected), and shows a visible focus ring.

## How to check
1. Walk each primary task using only the keyboard.
2. Check focus order follows the visual order.
3. Radix components handle keyboard and focus for you: be most careful with custom elements and Primitives you styled yourself. Check focus is visible on every element and isn't trapped (except in an open modal, which returns focus when closed).

## Pass
Every task in the journey can be finished without a mouse.

## Fail
A custom dropdown that opens on click but ignores Enter and arrow keys.

## Exceptions
None.
