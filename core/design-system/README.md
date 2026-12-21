# Design system: Radix

The design system is built on [Radix Themes](https://www.radix-ui.com/themes) (`@radix-ui/themes`, version in `design-system.config.yaml`). Three layers, each built only from the one below:

```
Sub-atomics (Radix tokens)  →  Components (Radix Themes)  →  Organisms
   tokens.md                       components.json               core/ux-library/organisms/
```

| Layer | Source of truth | Notes for agents |
|---|---|---|
| Sub-atomics | Radix Themes CSS variables, set by your app's `<Theme>`, plus the CORE's motion tokens | [`tokens.md`](tokens.md), [`motion.md`](motion.md) |
| Components | Radix Themes, plus a few Radix Primitives and your own app components | [`components.json`](components.json) |
| Organisms | Your rules for combining components | `core/ux-library/organisms/` |

## Setting it up in the product repo

1. `npm install @radix-ui/themes` (and `radix-ui` if you use a Primitive, `@radix-ui/react-icons` for icons).
2. Import the CSS once, at the root: `import "@radix-ui/themes/styles.css";`
3. Wrap the app in `<Theme>` with the props from `design_system.theme` in the config (accent color, gray, radius, scaling, appearance, panel background).
4. Put app-wide overrides (brand fonts) in the file at `paths.tokens`, using Radix's variable names where they exist, and import [`motion.css`](motion.css) after Radix's styles (or copy it in). Add `motion` (`npm install motion`) only when a screen needs layout or gesture animation, and put `<MotionConfig reducedMotion="user">` at the root.
5. Run `node scripts/sync-radix.mjs` to refresh `components.json` from the installed version. Run it again after every Radix upgrade.

## How agents build with Radix

In this order of preference:

1. **A Radix Themes component and its props.** Size, variant, color, `highContrast` and `radius` are props, not CSS. Check the component's props in its docs or in `node_modules/@radix-ui/themes/src/components/<name>.props.tsx` before using it.
2. **Layout components for layout.** `Box`, `Flex`, `Grid`, `Container`, `Section` and `Inset`, with their `p`, `m`, `gap`, `width` props set to the space scale (`"1"` to `"9"`). Not divs with CSS.
3. **Text components for text.** `Heading`, `Text`, `Strong`, `Em`, `Code`, `Link`, with `size` (`"1"` to `"9"`), `weight` and `color` props. Not styled spans.
4. **A Radix Primitive** from `components.json` → `primitives`, only when Themes has nothing for the job (Toast, Accordion, Toolbar...). Style it with Radix tokens only.
5. **An app component** from `components.json` → `app_components`, when your team has already composed one.
6. **Custom CSS**, as a last resort, using only Radix tokens (`var(--space-3)`, `var(--gray-a6)`, `var(--radius-3)`). Never a raw hex, px, rem or ms value.

Never:
- override the `<Theme>` props per screen (one accent color, one radius, one scaling for the app), unless a decision in the project's `decisions.md` says why
- restyle a Radix component's internals with class overrides (`.rt-Button { … }`)
- use a color step for something it isn't for (see the scale in `tokens.md`)

## House style: filled, not outlined

Our look is soft fills and no borders. Everything is a filled surface; nothing is drawn with an outline. Each rule has an id for audits.

| Id | Rule | In Radix props |
|---|---|---|
| **DS-01** | Inputs have no border. | `TextField.Root`, `TextArea` and `Select.Trigger`: `variant="soft" color="gray"`. Never `surface` or `classic`, which are the defaults, so always set it. |
| **DS-02** | Controls have no border. | `Checkbox`, `Radio`, `Switch` and `Slider`: `variant="soft"`. `SegmentedControl`, `RadioCards` and `CheckboxCards` have no soft variant, so they stay on their default `surface`. |
| **DS-03** | Buttons are solid, soft or ghost, never outlined. | `Button` and `IconButton`: `solid` for the one primary action (H-010), `soft` or `ghost` for the rest. Never `outline`, `surface` or `classic`. |
| **DS-04** | Surfaces are fills, not frames. | Cards and panels are a solid fill (`--color-panel-solid`, or one gray step off the surface they sit on) with `--radius-5` and no border or shadow line. Don't use `Card` with `surface` or `classic`; `Callout` is `soft`; `Table` is `ghost`; `Badge` is `soft` or `solid`, never `outline` or `surface`. |
| **DS-05** | Titles are neutral. | A page's title card is gray, like every other card. The accent is only for something that needs the person (a waiting prototype, a blocking rule), never for decoration. |

Breaking one of these on purpose needs a line in the project's `decisions.md` with the id and the reason, like any other rule.

## Icons

[Radix Icons](https://www.radix-ui.com/icons) (`@radix-ui/react-icons`) is the **only** icon library. No other icon set, no inline SVGs copied from elsewhere, no emoji as icons.
- Icons are drawn on a 15 px grid. Use them at their native size inside `IconButton`, `Button`, `TextField.Slot` and `Callout.Icon`, which size them for you.
- An icon that does something has an accessible name: `<IconButton aria-label="Remove filter">`. A decorative icon next to text gets `aria-hidden`.
- If the icon you need doesn't exist, use a text label instead, or in exploration mark it **NOT IN SYSTEM** and say what's missing. Don't add another library.

## Components Radix doesn't have

Radix Themes has no Chip, Toast, Accordion, Stepper, Date picker, Combobox or Pagination. When an organism needs one:
- check `components.json` → `primitives` and `app_components` first
- otherwise compose it from Themes components (e.g. a filter chip = `Badge` + `IconButton`), record it in `app_components` once it exists in code, and flag it as a candidate organism
- in exploration, a missing component can be mocked and labelled **NOT IN SYSTEM**

## Organisms
Groups of components with rules, in `core/ux-library/organisms/`, using Radix component names (`Table.Root`, `DropdownMenu.Item`, `TextField.Root`). Use `/organism-manager` to add, update or retire one.
