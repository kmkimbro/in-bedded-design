---
id: H-011
title: Empty states help people start
category: recognition
severity: minor
applies_to: [lists, tables, dashboards]
check_by: inspect-ui
status: active
starter: true
source: "Common practice; Nielsen #10 (help)"
---

# Empty states help people start

> Starter heuristic. Edit it to match how your team works, or retire it.

## Rule
Every list, table or view that can be empty explains why it's empty and offers the next step.

## How to check
1. Find every collection view in the change.
2. Load each with no data, and with a filter that matches nothing.
3. Check the message explains why, and offers an action (create, import, clear filters).

## Pass
"No invoices match these filters. Clear filters"

## Fail
A blank table with column headers and nothing else.

## Exceptions
None.
