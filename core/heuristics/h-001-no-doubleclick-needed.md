---
id: H-001
title: No double-click needed
category: efficiency
severity: major
applies_to: [all]
check_by: inspect-code
status: active
starter: true
source: "Nielsen #7 (flexibility and efficiency of use)"
---

# No double-click needed

> Starter heuristic. Edit it to match how your team works, or retire it.

## Rule
Every action can be done with a single click or tap. Double-click is only ever a shortcut for something that also has a single-click path.

## How to check
1. Search the changed code for double-click handlers (`onDoubleClick`, `dblclick`).
2. For each one, find the single-click or menu path that does the same thing.
3. In the prototype, try every primary task using only single clicks.

## Pass
Every double-click action also has a visible single-click path (a button, menu item or link).

## Fail
Rows open only on double-click, so people who single-click think nothing happened.

## Exceptions
Text selection and canvas tools where double-click is a platform convention, as long as a single-click path exists too.
