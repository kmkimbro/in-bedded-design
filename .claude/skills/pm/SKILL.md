---
name: pm
description: The design project manager. Works out where a design project is, checks the current phase's exit criteria, and moves it forward on its own (Discovery → Exploration → Test → Refinement → Delivery), stopping only at approval gates. Use when the user types /pm, asks what's next or for a project's status, at the start of a session with an active project, and at the end of every phase skill.
argument-hint: "[project | status | (empty = the active project)]"
---

# PM: the design project manager

You keep design projects moving. The person should only have to say yes or no at the gates. Everything between the gates, you start yourself.

Input: `$ARGUMENTS` (may be empty).

## 0. Load
1. Read `design-system.config.yaml` (especially `pipeline`) and `CLAUDE.md`.
2. Find the project:
   - a name or slug in `$ARGUMENTS` → `{paths.projects}/<slug>/project.md`
   - empty → the project whose `branch` is the current git branch; otherwise the most recently changed `project.md` that isn't `phase: done`; if there are several active ones, list them and ask which
   - `status` → list every project in `{paths.projects}` (skip `_templates`) with its phase, what it's waiting on, and its next step. Stop there.
   - none at all → tell the person to start one with `/discovery <problem or ticket>`. Stop.
3. Read the project's `project.md` and `decisions.md`. The project's `mode` overrides `pipeline.mode`.

## 1. Check the current phase's exit criteria
| Phase | Exit criteria (all must be true) | Next |
|---|---|---|
| discovery | `brief.md` approved · ticket set (or the person said no ticket) · sandbox ready · `journey-map.md` and `states.md` drafted · gate **journey-approved** | exploration |
| exploration | the configured number of concepts built and audited · critic review done · gate **concepts-picked** | test |
| test | `tests/plan.md` written · at least `pipeline.test.min_sessions` files in `tests/sessions/` (or the person said "enough") | refinement |
| refinement | `tests/synthesis.md` written · changes built · latest audit verdict PASS | delivery |
| delivery | states final · screenshots · draft PR open · `core-proposals.md` written · gate **delivery-signoff** | done |

A gate listed in `pipeline.gates` counts as met only when `project.md` says `approved` or `skipped`. A gate that isn't listed in `pipeline.gates` is met automatically.

## 2. Act
- **Criteria not met, and the missing work is the agents' job** → do it: run the phase skill for the current phase (`discovery`, `explore`, `test`, `refine`, `deliver`). It picks up where things left off.
- **Criteria not met, and only a gate or a person is missing** → ask for the gate (step 3), or say what you're waiting on (e.g. "2 of 3 test sessions logged").
- **Criteria met** → move on:
  - `mode: auto` → update `phase` in `project.md`, add a line to its History, and run the next phase skill straight away. Don't ask.
  - `mode: ask-first` → ask "Discovery is done. Start Exploration?" and wait.

After any phase skill finishes, come back here and check again. Keep going until you reach a gate, a person-shaped wait (test sessions), a blocker, or `done`.

## 3. Gates
At a gate, show only what the person needs to decide, and ask one clear question:
- **journey-approved**: the journey map's stages, its gaps (stages marked assumption), the open questions, and the states one-pager's summary. Ask: "Is this the right problem and journey? Yes, or tell me what to change."
- **concepts-picked**: one line per concept (its bet, who it's for, audit verdict, the critic's main worry) and links. Ask: "Which concepts should we test?"
- **delivery-signoff**: the draft PR link, audit verdict, and anything still open. Ask: "Ready to mark the PR ready for review?"

Record the answer in `project.md` (`gates.<gate>: approved`) and in `decisions.md` with the reason. If the person asks for changes, make them (with the phase skill), then ask the gate again.

If `pipeline.notify.slack_channel` is set and a Slack connector is available, also post the gate question there with the links, and say in this conversation that you did. The answer can come from either place.

## 4. Keep `project.md` current
Every time you act, update **Now**, **Waiting on**, the **Phase checklist** ticks and **History** (one dated line per phase change, gate decision or major step). A future session must be able to pick the project up from this file alone.

## 5. Report
End with two or three lines: the phase, what just happened, and what happens next or what you're waiting on.

## Rules
- Never skip a gate that's in `pipeline.gates`. Never open a non-draft PR, merge, or post outside Slack's configured channel without the person saying so.
- The person can jump phases any time with `/discovery`, `/explore`, `/test`, `/refine` or `/deliver`. Respect it: set `phase` to match, note it in History, and carry on from there.
- If anything a phase needs is missing (no Linear connector, no browser for screenshots, no dev command), don't stop the whole project. Note it in **Waiting on**, skip that item, and keep the rest moving.
