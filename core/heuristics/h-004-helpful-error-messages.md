---
id: H-004
title: Errors say what went wrong and how to fix it
category: errors
severity: major
applies_to: [forms, all]
check_by: inspect-ui
status: active
starter: true
source: "Nielsen #9 (help users recognize, diagnose and recover from errors)"
---

# Errors say what went wrong and how to fix it

> Starter heuristic. Edit it to match how your team works, or retire it.

## Rule
Every error message appears next to where the problem is, in plain words, and says how to fix it.

## How to check
1. Trigger each validation and failure state (empty required field, bad format, network failure).
2. Read each message: does it say what happened and what to do next?
3. Check it appears next to the field or action, not only at the top of the page.

## Pass
"Enter a date after 1 Jan 2026" shown under the date field.

## Fail
"Invalid input" or "Error 422" shown in a banner far from the field.

## Exceptions
None.
