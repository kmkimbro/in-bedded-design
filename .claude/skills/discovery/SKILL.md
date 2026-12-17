---
name: discovery
description: Start a new design project, or redo its Discovery phase. Understands the problem, then runs agents in parallel to draft the journey map, write the design ticket, set up a sandbox on the latest main, and write the states one-pager. Use when the user types /discovery, or starts any new piece of design work from a ticket, research, a description or nothing.
argument-hint: "[LIN-123 | path/to/research.md | description | project-slug | (empty)]"
---

# Discovery

Goal: understand the problem state before anything is designed. Most of this runs on its own; the person is asked only about real gaps and to approve the journey at the end.

Input: `$ARGUMENTS` (may be empty).

## 1. Start or resume the project
- If `$ARGUMENTS` names an existing project in `{paths.projects}`, resume it: read its `project.md`, set `phase: discovery`, and redo only what's missing or what the person asked to redo.
- Otherwise start a new one:
  1. Work out the input: a ticket id (matches `tickets.id_pattern`, fetch it with the Linear connector), a file path (read it), free text (a problem description), or nothing.
  2. Pick a slug: `TICKET-ID-short-name`, or `YYYY-MM-DD-short-name`.
  3. Create `{paths.projects}/<slug>/` with `project.md` and `decisions.md` from `{paths.project_templates}`. Set `phase: discovery`, `mode` from `pipeline.mode`, `created` today.

## 2. Brief
Use the `brief-intake` skill. It searches the vault, research, Granola and organisms, fills the 5W1H, asks the person only about gaps (flag-and-continue: never block), and saves `brief.md` in the project folder.

If the person isn't around to answer, keep the gaps marked ⚠️ / ❌ and carry on. The journey-approved gate will bring them back up.

## 3. Run the Discovery agents in parallel
Start these subagents at the same time. They can't see this conversation, so give each one the project folder path, the brief path, and the config path.
- **journey-mapper**: drafts `journey-map.md` from the vault, research and Granola, with a source or `assumption` for every stage, plus gaps and questions.
- **ticket-writer**: only if there's no ticket and `tickets.offer_to_create` is true. Creates the design ticket from the brief and returns its id. (If the person said no ticket, skip it and record that in `decisions.md`.)
- **sandbox-builder**: creates the `design/` branch and a sandbox checkout of the latest `git.base_branch`, installs, starts the dev server if it can, and reports the branch, path and URL.

When they return:
- Write the ticket id, branch, sandbox and dev URL into `project.md`. If a ticket was created, rename the project folder to the ticket-based slug and update links.
- Ask the person the journey-mapper's **questions**, a few at a time, most important first. Update `journey-map.md` with the answers (an answer from the person is a source: `(source: <name>, YYYY-MM-DD conversation)`). Offer to save important new insights with `add-research`.

## 4. States one-pager
The states one-pager needs the journey map, so it runs after it: start the **states-writer** subagent with the project folder. It writes `states.md`.

## 5. Log and hand back
1. Add Discovery decisions to `decisions.md` (problem framing, scope, what's out of scope, anything the person corrected).
2. Tick the Discovery checklist in `project.md`.
3. Hand back to the `pm` skill. It will ask the **journey-approved** gate, and on a yes start Exploration on its own.
