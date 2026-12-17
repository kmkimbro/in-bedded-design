---
id: H-012
title: Never lose someone's work
category: errors
severity: major
applies_to: [forms, editors]
check_by: walkthrough
status: active
starter: true
source: "Nielsen #3 and #5"
---

# Never lose someone's work

> Starter heuristic. Edit it to match how your team works, or retire it.

## Rule
Typed input survives errors, page reloads and accidental navigation, either by autosave or by warning before it's thrown away.

## How to check
1. Fill in a form or editor partway.
2. Trigger a validation error, a network failure, and navigate away.
3. Check the input is still there, or the person was warned first.

## Pass
Input is kept after errors, and leaving with unsaved changes asks first.

## Fail
A failed submit clears every field.

## Exceptions
Short single-field inputs like search.
