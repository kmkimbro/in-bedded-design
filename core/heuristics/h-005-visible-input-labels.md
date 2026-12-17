---
id: H-005
title: Every input has a visible label
category: accessibility
severity: blocking
applies_to: [forms]
check_by: inspect-code
status: active
starter: true
source: "WCAG 2.2 1.3.1 and 3.3.2"
---

# Every input has a visible label

> Starter heuristic. Edit it to match how your team works, or retire it.

## Rule
Every input, select and control has a visible label that is programmatically tied to it. Placeholder text is never the only label.

## How to check
1. Find every input, select, textarea, checkbox, radio and switch in the change.
2. Check each has a visible label connected by the component's label prop, `<label for>`, or `aria-labelledby`.
3. Flag any field where the placeholder is the only description.

## Pass
Every field keeps its label visible after the person starts typing.

## Fail
A search field with only placeholder text "Search…" and no label or aria-label.

## Exceptions
A single search field whose purpose is clear from an icon button with an accessible name, if the organism allows it.
