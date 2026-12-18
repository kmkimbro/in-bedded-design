---
id: H-014
title: Respect reduced motion
category: accessibility
severity: major
applies_to: [all]
check_by: inspect-code
status: active
starter: true
source: "WCAG 2.2 2.3.3 (animation from interactions); core/design-system/motion.md"
---

# Respect reduced motion

> Starter heuristic. Edit it to match how your team works, or retire it.

## Rule
When the person's system asks for reduced motion, nothing slides, scales, zooms, parallaxes or autoplays. Only short fades remain.

## How to check
1. Find every animation and transition in the change: CSS `animation`/`transition`, `@keyframes`, and Motion (`motion.`, `animate`, `layout`, `AnimatePresence`).
2. For CSS: check each movement is inside `@media (prefers-reduced-motion: no-preference)`, or uses the motion tokens and `motion.css` patterns (which reduce themselves).
3. For Motion: check `<MotionConfig reducedMotion="user">` wraps the app, or the component uses `useReducedMotion()`.
4. If a browser is available, turn on reduced motion (emulate `prefers-reduced-motion: reduce`) and walk the journey.

## Pass
With reduced motion on, things still appear and disappear (with a fade), but nothing moves across the screen.

## Fail
A drawer still slides in and list items still fly into place with reduced motion on.

## Exceptions
Loading spinners and progress bars, which show status.
