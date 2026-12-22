---
name: explore
description: The Exploration (concept) phase of a design project. Comes up with at least three genuinely different concepts from the brief, journey map and CORE, builds them in the sandbox, has a critic and the auditor check them, then asks which to test. Use when the user types /explore, or when the PM starts Exploration after the journey is approved.
argument-hint: "[project-slug | (empty = the active project)]"
---

# Exploration

Goal: turn the approved problem into concepts worth testing. The person sees them only after a critic and the auditor have been through them.

## 1. Load
Find the project as the `pm` skill does. Read `project.md`, `brief.md`, `journey-map.md`, `states.md` and `decisions.md`. Set `phase: exploration`. Stage rules for this phase: **exploration** (see `stage-gate`).

## 2. Directions
Write `concepts/README.md` with `pipeline.exploration.concepts` (at least 3) directions. First, under **The obvious answer**, write what a team would ship from the problem title alone. Every direction must be more interesting than that: don't design what you already know (**H-016**). Each direction is a **different bet** about the problem, not a different look:
- tie each one to a specific pain point or opportunity in the journey map, and the persona it serves best
- vary the approach: e.g. remove a step, change where the decision happens, automate it, or restructure the information
- name the assumption each one questions (who does the step, where, when, what triggers it, whether it needs to exist), or the field it borrows a model from
- say which organisms each would use, and where it would need something NOT IN SYSTEM
- say what we'd learn by testing it

Before building, check the directions against each other and against the obvious answer: if two make the same bet, or one is the obvious answer in a new layout, replace it. The obvious answer may be built only as an extra concept labelled **baseline**.

## 3. Build
Start one **builder** subagent per concept, in parallel. Give each: the brief, journey map, states one-pager, its direction from `concepts/README.md`, the stage (exploration), the sandbox path and branch from `project.md`, and its concept letter. Each builds its concept at its own route or folder (e.g. `/concepts/a`) so they can be compared side by side, commits on the project branch, and fills `concepts/<letter>.md` from the `concept.md` template.

## 4. Critic, then audit
1. Start the **critic** subagent with the project folder. If it says a concept should be sent back, send its notes to that concept's builder once (up to `pipeline.exploration.critic_rounds`), then run the critic again.
2. Use the `audit` skill on each concept (auditor, stage exploration). Write each verdict into its `concepts/<letter>.md`.

## 5. Put the concepts in Canopy
The person reviews concepts inside Canopy, not on GitHub or a separate link. Run `node hub/scripts/bundle-prototypes.mjs <project-slug>`: it builds the sandbox prototype into the hub and takes a cover picture of each concept. Each `concepts/<letter>.md` needs its `route` (e.g. `"#/a"`). The project's page then opens on a **Concepts** tab, and each concept card opens the working prototype inside the hub, clickable, with the other concepts one tab away. Rebuild and refresh the hub after this step.

## 6. Log and hand back
1. Add to `decisions.md`: the directions chosen, directions dropped and why, and any rule ids broken on purpose.
2. Tick the Exploration checklist in `project.md`.
3. Hand back to the `pm` skill. It asks the **concepts-picked** gate. The person's pick goes into each concept's `status` (picked / parked / dropped) and into `decisions.md`.
