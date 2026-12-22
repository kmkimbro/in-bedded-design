---
name: explore
description: The Exploration (concept) phase of a design project. Comes up with at least three genuinely different concepts from the brief, journey map and CORE, builds them in the sandbox, has a critic and the auditor check them, then asks which to test. Use when the user types /explore, or when the PM starts Exploration after the journey is approved.
argument-hint: "[project-slug | (empty = the active project)]"
---

# Exploration

Goal: turn the approved problem into concepts worth testing. The person sees them only after a critic and the auditor have been through them.

## 1. Load
Find the project as the `pm` skill does. Read `project.md`, `brief.md`, `journey-map.md`, `states.md` and `decisions.md`. Set `phase: exploration`. Stage rules for this phase: **exploration** (see `stage-gate`).

## 2. Directions: follow the innovation process
Read `core/training/innovation.md` (`core.training` in the config) fresh. It is the team's process for coming up with ideas, and this step follows it in writing, before anything is built. Stay low fidelity until step 2f: words and rough lists, no screens.

Write `concepts/README.md` with these sections, in order:
a. **Problem statement**: what the problem is, and why it's a problem (the pains behind it), from the brief and journey map.
b. **Pain points**: the problem broken into its separate pain points, each with its source (research file, journey stage, or "assumption").
c. **How might we**: for each pain point, its antonym (buried → uncovered, can't track → transparent tracking, too many steps → fewer steps), turned into "How might we <antonym> to <outcome>?".
d. **Ideas**: at least four ideas under each question, including at least one silly or wild one per question. Quantity first; don't judge yet. Draw on other fields and on things that aren't software (paper, objects, places, people, rituals).
e. **Evaluate against the journey**: lay out the journey stages and mark where each promising idea helps. Note which pain points each covers.
f. **The obvious answer**: what a team would ship from the problem title alone (**H-016**).
g. **The three concepts**: pick `pipeline.exploration.concepts` (at least 3) ideas that are different **mechanisms**, like the lecture's C1 Wizard, C2 QR code, C3 Assistant. A concept is a new idea solving the same problem; an iteration is the same idea with a small adjustment (**H-016**). Two "screens that summarise the chat" in different layouts are one concept. For each concept say:
   - its mechanism in one line, and the HMW questions and journey stages it answers
   - the persona it serves best
   - the assumption it questions (who does the step, where, when, what triggers it, whether it needs to exist), or the field it borrows a model from
   - which organisms it would use, and where it would need something NOT IN SYSTEM
   - what we'd learn by testing it
   - its role in the set: aim for one likely winner, one **safe** option (works, easiest to build), and one **wild** one most people may not like

Before building, check the three against each other with the iteration test: describe each one's mechanism without mentioning layout, naming or visuals. If two descriptions are the same, replace one with an idea from step d. If one is the obvious answer in a new layout, replace it. The obvious answer may be built only as an extra concept labelled **baseline**.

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
3. Hand back to the `pm` skill. It asks the **concepts-picked** gate, presenting the concepts by their role (the likely winner, the safe one, the wild one), as `core/training/innovation.md` says. The person's pick goes into each concept's `status` (picked / parked / dropped) and into `decisions.md`.
