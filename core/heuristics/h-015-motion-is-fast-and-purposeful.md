---
id: H-015
title: Motion is fast and has a job
category: efficiency
severity: minor
applies_to: [all]
check_by: inspect-code
status: active
starter: true
source: "core/design-system/motion.md"
---

# Motion is fast and has a job

> Starter heuristic. Edit it to match how your team works, or retire it.

## Rule
Every animation shows where something came from or went, or confirms an action; uses the motion tokens; and never makes people wait longer than `--duration-4` (300 ms) between a click and its result.

## How to check
1. List each animation in the change and write its job in a few words (e.g. "menu opens from its trigger"). No job → fail.
2. Check durations and easings are motion tokens (`--duration-N`, `--ease-*`), not raw values.
3. Check exits are shorter than entrances, and only opacity, transform (or height for expand/collapse) are animated.
4. Check nothing between a click and its result is longer than `--duration-4`, controls still work mid-animation, and nothing loops except loading indicators.

## Pass
A dialog fades and scales in over 200 ms with `--ease-out`, and out over 150 ms.

## Fail
A page waits for a 600 ms entrance animation before the button can be clicked.

## Exceptions
A single `--duration-5` emphasis on a rare success moment, such as finishing onboarding.
