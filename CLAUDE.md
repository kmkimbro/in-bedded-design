# Design Process — Always-On Rules

These rules apply to every session in this repo. They are never skipped.
Settings (paths, branch names, tools) live in `design-system.config.yaml` — read it before any design work.

## 1. Always build from production
- The design system is **Radix Themes** (`design_system` in the config, and `core/design-system/README.md`). Follow its order: Radix component + props → layout and text components → a Radix Primitive → an app component → custom CSS with Radix tokens.
- Use ONLY Radix tokens and components (`core/design-system/tokens.md`, `core/design-system/components.json`), your app's token overrides (`paths.tokens`) and your real app components (`paths.components`).
- Never hardcode colors, font sizes, spacing, radii, shadows or durations. Always use a token.
- Never invent a component. If something needed doesn't exist, stop and say so, and suggest what it could be built from.
- Never copy a component's code to modify it locally. Use it as-is through its props and variants.
- Before using a component, read its source to confirm its real props and variants (for Radix: its docs or `node_modules/@radix-ui/themes/src/components/<name>.props.tsx`). Don't guess.
- Use each Radix color step only for its job (backgrounds 1-2, components 3-5, borders 6-8, solids 9-10, text 11-12). Never override the `<Theme>` props per screen without a logged decision.

## 2. Always work on a new branch
- Before changing ANY file, create a new branch from `git.base_branch`, named as in the config
  (`design/LIN-482-short-name`, or `design/YYYY-MM-DD-short-name` when there is no ticket).
- Only skip this if the user explicitly says so in this conversation (e.g. "work on the current branch").
- Never commit or push to a protected branch. A hook enforces this.

## 3. The CORE
The CORE (`core/`, see `core/README.md`) is what every agent builds from and checks itself against.
- Read the relevant organisms in `core.organisms` and the active heuristics in `core.heuristics` fresh for every build. Never rely on memory of them.
- Follow each organism's Rules and Do / Don't exactly. Every rule has an id (`FILTER-BAR-02`, `H-003`); use it when you talk about a rule.
- If no organism fits, compose from existing components, follow the closest organism's rules,
  and flag the result as a **candidate organism** in the handoff.
- Breaking a rule on purpose is allowed only when it is written down with its id and the reason (in the project's decision log).
- Files with `starter: true` are examples. Mention it when a decision rests on one.
- After changing anything in `core/`, run `node scripts/check-core.mjs` and fix its errors.

## 4. Users and evidence
- Personas and journeys in the user vault (`core.personas`, `core.journeys`) are the foundation: build for them.
- Raw customer calls live in Granola. Synthesised findings live in `core.research`, each with its sources.
- When you make a claim about users, cite where it came from (persona, journey, research file, or Granola meeting).
- Say when you're guessing. If a journey stage or persona claim is marked `(assumption)`, or nothing covers what you need, say so plainly ("this step has no research behind it").

## 5. Stage
- Every build is either **exploration** or **production**. In a project, the phase sets it: Exploration and Test are exploration, Refinement and Delivery use `pipeline.refinement.stage`. Outside a project, if it's unknown, ask.
- Follow the stage rules in the config and in the `stage-gate` skill.

## 6. Projects move on their own
- Design work runs as a project in `paths.projects`, through Discovery → Exploration → Test → Refinement → Delivery.
- The `pm` skill moves a project forward whenever a phase's exit criteria are met. Don't wait to be asked between gates.
- Stop only at the gates in `pipeline.gates`, or when a project is `mode: ask-first`.
- Keep the project's `project.md` current and add every real decision to its `decisions.md`.

## Starting work
- `/discovery <ticket, research file or problem>` starts a new project. Everything after that runs on its own.
- `/pm` shows where a project is and continues it. `/explore`, `/test`, `/refine`, `/deliver` jump to or redo a phase.
- `/audit` checks anything (a branch, files, a prototype, a flow in the product) against the CORE.

## Internal tools and the design hub
- The design hub (`hub/`, see `hub/README.md`) shows every prototype, the work in flight, internal tools and the CORE. Keep `project.md` and `decisions.md` current and it stays current.
- Internal tools are listed in `hub/tools.json`. Run `node hub/scripts/tool.mjs` to see them and how to call them. Use one when it does the job better than building by hand (for example, Icon Restyler for an icon Radix Icons doesn't have, in exploration only, labelled NOT IN SYSTEM).
- `node hub/scripts/build-data.mjs` prints the hub's data as JSON, to answer questions like "what's waiting on me?".
