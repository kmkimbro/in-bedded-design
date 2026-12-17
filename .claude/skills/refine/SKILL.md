---
name: refine
description: The Refinement phase of a design project. Synthesizes test sessions, click data and meeting notes into ranked struggles, picks the direction, then builds and audits the changes until the audit passes. Use when the user types /refine, or when the PM starts Refinement after enough test sessions.
argument-hint: "[project-slug | (empty = the active project)]"
---

# Refinement

Goal: take what testing showed and turn the strongest direction into a design that passes every check.

## 1. Load
Find the project as the `pm` skill does. Read `project.md`, `decisions.md`, `concepts/`, `tests/`. Set `phase: refinement`. Stage rules: `pipeline.refinement.stage` (production by default).

## 2. Synthesize
Start the **test-synthesizer** subagent with the project folder. It writes `tests/synthesis.md`: the verdict on which concept (or mix) to take forward, ranked struggles with evidence and rule ids, what worked, surprises, and confidence.

If the synthesis's verdict is unclear or low confidence, ask the person which direction to take (one question). Otherwise go with it and say so.

Record the direction in `decisions.md`, including what was dropped from the other concepts and why.

## 3. Build and audit, in a loop
1. Start the **builder** subagent with: the brief, the journey map, `states.md`, the synthesis, the chosen direction, the stage, and the sandbox and branch. It refines the chosen concept into the real screens (not the `/concepts/` routes), fixing every struggle marked for change, and covering every state in `states.md`.
2. Use the `audit` skill on the branch.
3. If the verdict is FAIL, send the failures back to the builder and audit again, up to `pipeline.refinement.max_fix_rounds`. If it still fails, stop and show the person what's left.
4. Update `states.md` with anything that changed.

## 4. Log and hand back
1. Add to `decisions.md`: each struggle fixed or deliberately not fixed, and any rule exceptions with their ids.
2. Tick the Refinement checklist in `project.md`.
3. Hand back to `pm`. With a PASS, it starts Delivery on its own.
