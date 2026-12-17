---
id: H-003
title: Destructive actions can be undone or confirmed
category: errors
severity: blocking
applies_to: [all]
check_by: inspect-ui
status: active
starter: true
source: "Nielsen #3 and #5 (user control, error prevention)"
---

# Destructive actions can be undone or confirmed

> Starter heuristic. Edit it to match how your team works, or retire it.

## Rule
Anything that deletes, overwrites, sends or charges can be undone, or asks for confirmation that names exactly what will happen.

## How to check
1. List every action that deletes, archives, overwrites, sends to someone else, or costs money.
2. For each, check for an Undo (toast or history) or a confirmation that names the object and the consequence.
3. Check the confirm button says the action ("Delete 3 invoices"), not "OK".

## Pass
Every destructive action has Undo, or a specific confirmation.

## Fail
A trash icon in a table row deletes the record immediately with no undo.

## Exceptions
Bulk-reversible actions inside a draft that hasn't been saved yet.
