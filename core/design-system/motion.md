# Motion

Motion explains what changed: where something came from, where it went, and that the app heard you. If it doesn't do one of those, leave it out.

Tokens and ready-made patterns are in [`motion.css`](motion.css). Rules agents check are H-014 and H-015 in `core/heuristics/`.

## Library: CSS first, Motion when CSS can't

| Use | For | Why |
|---|---|---|
| **CSS with the tokens below** (default) | Hover and press feedback, opening and closing overlays (Dialog, Popover, DropdownMenu, Tooltip, Select), expand and collapse, toasts | Radix components already animate this way. Radix sets `data-state="open"` / `"closed"` and waits for the exit animation before removing the element, so no library is needed, and it matches the built-in timing. |
| **[Motion](https://motion.dev)** (`motion` package, `import { motion, AnimatePresence } from "motion/react"`) | Layout animation (items moving when a list reorders or filters), shared elements (a card growing into a page), drag and gestures, spring physics, number tickers | CSS can't animate layout changes or follow a gesture well. |

With Motion and Radix together: wrap the Radix part with `asChild` around a `motion.div`, give overlays `forceMount` so `AnimatePresence` controls the exit, and put `<MotionConfig reducedMotion="user">` at the app root so Motion respects reduced motion.

Never add another animation library (GSAP, react-spring, anime.js) without a logged decision.

## Tokens

| Token | Value | Use for |
|---|---|---|
| `--duration-1` | 100ms | Feedback: hover, press, toggle, focus ring |
| `--duration-2` | 150ms | Small surfaces: tooltip, popover, menu, select. Most exits |
| `--duration-3` | 200ms | Medium surfaces: dialog, drawer, expand/collapse, toast |
| `--duration-4` | 300ms | Large: page or section transitions, layout shifts |
| `--duration-5` | 500ms | Rare emphasis: onboarding, a success moment. Never routine UI |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Anything entering (Radix's own curve) |
| `--ease-in` | `cubic-bezier(0.7, 0, 0.84, 0)` | Anything leaving |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Something moving that stays on screen |
| `--ease-linear` | `linear` | Progress bars and spinners only |
| `--motion-distance-1` | `var(--space-1)` | Small slides: popovers, toasts |
| `--motion-distance-2` | `var(--space-3)` | Panels and drawers |

In Motion, use the same values: `transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}`. For springs, use `{ type: "spring", bounce: 0, duration: 0.3 }` unless a decision says otherwise. No bouncy springs in routine UI.

These are starter values that match Radix Themes. Change them here and in `motion.css` together.

## Patterns: which motion when

| Moment | Pattern | Duration in / out | Easing |
|---|---|---|---|
| Hover, press, toggle | Color or background change only | `--duration-1` | `--ease-out` |
| Tooltip, popover, menu, select | Fade + rise by `--motion-distance-1` (Radix does this) | `--duration-2` / `--duration-1` | out / in |
| Dialog, AlertDialog | Fade overlay, scale content from 0.96 (`.motion-scale`) | `--duration-3` / `--duration-2` | out / in |
| Drawer or side panel | Slide in from its edge | `--duration-3` / `--duration-2` | out / in |
| Expand / collapse (Accordion, Collapsible) | Height (`.motion-expand`) | `--duration-3` / `--duration-2` | out / in |
| Toast | Rise in from the edge, fade out | `--duration-3` / `--duration-2` | out / in |
| List items added, removed, reordered, filtered | Layout animation (Motion `layout`) | `--duration-3` | in-out |
| Page or section change | Fade, or a short slide in the direction of travel | `--duration-4` | in-out |
| Loading | Radix `Skeleton` or `Spinner`, no custom loaders | n/a | linear |
| Success moment | One small emphasis, then stop | `--duration-5` max | out |

Rules of thumb:
- **Exits are faster than entrances** (about two thirds of the time).
- **Animate opacity and transform only**, except height for expand/collapse. Never animate width, top, left or margins.
- **One thing moves at a time.** Stagger lists by at most 30ms per item, capped at 5 items.
- **Never make people wait for motion.** Controls work during an animation, and nothing over `--duration-4` sits between a click and its result.
- **Nothing loops** except loading indicators.

## Reduced motion

When the person has asked their system for reduced motion (`prefers-reduced-motion: reduce`):
- keep fades (they help people notice what changed), shortened to `--duration-2`
- remove slides, scales, parallax, autoplay and layout animation
- `motion.css` does this for the tokens and patterns; Motion does it with `<MotionConfig reducedMotion="user">`
- custom CSS animation goes inside `@media (prefers-reduced-motion: no-preference)` or uses the tokens, which shrink on their own
