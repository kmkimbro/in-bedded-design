---
id: H-002
title: Show that something is happening
category: visibility
severity: major
applies_to: [all]
check_by: inspect-ui
status: active
starter: true
source: "Nielsen #1 (visibility of system status)"
---

# Show that something is happening

> Starter heuristic. Edit it to match how your team works, or retire it.

## Rule
Any action that takes longer than about one second shows progress or a loading state within 100 ms.

## How to check
1. List every action that calls the network or does heavy work.
2. Check each has a loading, pending or progress state wired to it (spinner, skeleton, disabled button with label).
3. Throttle the network in the prototype and click each one.

## Pass
Every slow action shows feedback right away, and the trigger can't be pressed twice by accident.

## Fail
Clicking Save does nothing visible for 3 seconds, so people click it again.

## Exceptions
Actions that always finish in under one second.
