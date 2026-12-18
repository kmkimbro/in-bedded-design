# Sub-atomics: Radix tokens

Radix Themes ships its tokens as CSS variables. Components already use them through props, so most of the time you set a prop (`size="2"`, `gap="3"`, `color="red"`) and never write a variable. Use the variables directly only in custom CSS.

Checked against `@radix-ui/themes` 3.3.0. Source: [Radix Themes docs](https://www.radix-ui.com/themes/docs/theme/overview).

## Color

Every color is a **12-step scale**. Each step has one job. Using a step for the wrong job is how contrast and hierarchy break.

| Steps | Use for | Example |
|---|---|---|
| 1-2 | App and subtle backgrounds | `--gray-1` page, `--gray-2` sidebar, striped rows |
| 3-5 | Component backgrounds: normal, hover, pressed or selected | `--accent-3` soft button, `--accent-4` its hover |
| 6-8 | Borders and separators: subtle, normal, strong or focus | `--gray-6` dividers, `--gray-7` input borders |
| 9-10 | Solid fills: normal and hover | `--accent-9` solid button, `--accent-10` its hover |
| 11 | Low-contrast text | helper text, secondary labels |
| 12 | High-contrast text | body text, headings |

Names:
- **Accent** (the `<Theme accentColor>`): `--accent-1` … `--accent-12`
- **Gray** (the `<Theme grayColor>`): `--gray-1` … `--gray-12`
- **A named color**, e.g. for status: `--red-1` … `--red-12`, `--green-…`, `--amber-…`
- **Alpha** (transparent, for things that sit on top of other colors): add `a`, e.g. `--gray-a6`, `--accent-a3`
- **Functional**: `--accent-surface`, `--accent-indicator`, `--accent-track`, `--accent-contrast` (text on a step-9 fill), and the same for each color
- **Surfaces**: `--color-background`, `--color-panel-solid`, `--color-panel-translucent`, `--color-surface`, `--color-overlay`
- **Focus**: `--focus-1` … `--focus-12` (focus rings use `--focus-8`)

Rules agents follow (these back up H-008 and H-007):
- Text is step **11 or 12** only, on a step **1 or 2** background, or `--accent-contrast` on a step-9 fill.
- Status colors use a named scale through the component's `color` prop (`<Callout.Root color="red">`), not the accent.
- Never invent a color. Never use a raw hex, rgb or hsl value.
- Radix doesn't publish a numeric contrast guarantee, so H-008 is still checked, not assumed.

## Space

`--space-1` … `--space-9`. Layout props (`p`, `px`, `m`, `gap`) take `"1"` to `"9"`.
At 100% scaling: 4, 8, 12, 16, 24, 32, 40, 48, 64 px. Your app uses **90%** scaling, so they render at 3.6, 7.2, 10.8, 14.4, 21.6, 28.8, 36, 43.2, 57.6 px. Scaling also shrinks font sizes, line heights and component sizes.

## Typography

- Size: `--font-size-1` … `--font-size-9` (12 to 60 px at 100%, 10.8 to 54 px at your 90%), with matching `--line-height-N` and `--letter-spacing-N`. Use `<Text size="2">` / `<Heading size="6">`.
- Weight: `--font-weight-light`, `-regular`, `-medium`, `-bold`. Use the `weight` prop.
- Families: `--default-font-family`, `--heading-font-family`, `--code-font-family`. Set them once in `paths.tokens`.

## Radius

`--radius-1` … `--radius-6`, `--radius-full`, `--radius-thumb`. They follow `<Theme radius>`. Components take a `radius` prop (`none`, `small`, `medium`, `large`, `full`) only when a component must differ from the theme, and that's a decision to log.

## Shadow

`--shadow-1` … `--shadow-6`, from flat (inset, for fields) to the highest overlay. Cards and popovers already use the right one.

## Motion

Radix Themes has no motion tokens, so the CORE adds its own in [`motion.css`](motion.css), timed to match Radix's built-in animations: `--duration-1` … `--duration-5` (100 to 500 ms), `--ease-out`, `--ease-in`, `--ease-in-out`, `--ease-linear`, and `--motion-distance-1/2`. When to use which, the library choice and reduced motion are in [`motion.md`](motion.md).

## Theme

Your app uses `<Theme accentColor="tomato" grayColor="olive" radius="medium" scaling="90%" panelBackground="translucent">`, so `--accent-*` is tomato and `--gray-*` is olive. Set once on `<Theme>` (values in `design_system.theme` in the config): `appearance`, `accentColor`, `grayColor`, `radius`, `scaling`, `panelBackground`. A nested `<Theme>` is allowed only for a section that really is different, such as a dark marketing band, and must be logged in `decisions.md`.
