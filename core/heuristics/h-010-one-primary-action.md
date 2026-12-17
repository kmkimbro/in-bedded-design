---
id: H-010
title: One primary action per area
category: consistency
severity: minor
applies_to: [all]
check_by: inspect-ui
status: active
starter: true
source: "Common design system practice"
---

# One primary action per area

> Starter heuristic. Edit it to match how your team works, or retire it.

## Rule
Each screen region (a page, a modal, a card) has at most one primary-styled button.

## How to check
1. Count primary-variant buttons in each region of each screen in the change.

## Pass
One clear primary action per region, with other actions secondary or tertiary.

## Fail
A modal with Save, Save and close, and Publish all styled as primary.

## Exceptions
Separate cards in a list may each have their own primary action, if the organism says so.
