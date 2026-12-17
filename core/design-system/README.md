# Design system

Three layers. Each layer is built only from the one below it.

```
Sub-atomics (tokens)  →  Components  →  Organisms
   in code                 in code        core/ux-library/organisms/
```

## Sub-atomics
Tokens for color, typography, spacing, radius, elevation and motion. They live in code at `paths.tokens` (see `design-system.config.yaml`).
Agents never hardcode a value that a token covers.

Write notes here only for things the token files can't say, such as which color pairs are approved for text (H-008).

## Components
The component library lives in code at `paths.components`. Agents open a component's source to confirm its real props and variants before using it.

Write notes here only for usage guidance that isn't in the code, such as "use `Chip` for filters, `Tag` for status."

## Organisms
Groups of components with rules. They live in the UX library, `core/ux-library/organisms/`, one file per organism, using `core/templates/organism.md`.

The UX library is expected to change often. Use `/organism-manager` to add, update or retire one, and let Delivery propose new ones (see the CORE learning loop in `/deliver`).
