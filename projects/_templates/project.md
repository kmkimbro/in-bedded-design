---
name: Short name of the project
slug: YYYY-MM-DD-short-name     # folder name; TICKET-ID-short-name when there is a ticket
ticket: none                    # e.g. LIN-482
phase: discovery                # discovery | exploration | test | refinement | delivery | done
mode: auto                      # auto | ask-first (overrides pipeline.mode for this project)
branch: ""                      # design/... branch the prototype lives on
sandbox: ""                     # path to the sandbox checkout, e.g. .sandboxes/<slug>
dev_url: ""                     # where the running prototype is, e.g. http://localhost:3000/concepts/a
cover: ""                       # optional screenshot (URL or path) shown on the project's card in the design hub
pr: ""                          # draft PR link, once Delivery opens it
created: YYYY-MM-DD
gates:
  journey-approved: pending     # pending | approved | skipped
  concepts-picked: pending
  delivery-signoff: pending
---

# <Project name>

The PM keeps this file up to date. It's how any session picks the project back up.

## Now
What's happening right now, and what the next step is. One or two lines.

## Waiting on
What the project is blocked on (a gate, test sessions, an answer). "Nothing" when it's moving.

## Phase checklist

### Discovery
- [ ] Brief (`brief.md`)
- [ ] Ticket
- [ ] Sandbox on the latest base branch
- [ ] Journey map draft (`journey-map.md`) with gaps and questions
- [ ] States one-pager (`states.md`)
- [ ] **Gate: journey-approved**

### Exploration
- [ ] Concept directions (`concepts/README.md`)
- [ ] Concepts built in the sandbox (`concepts/a.md`, `b.md`, `c.md`)
- [ ] Critic review (`concepts/critique.md`)
- [ ] Audit of each concept
- [ ] **Gate: concepts-picked**

### Test
- [ ] Test plan and links (`tests/plan.md`)
- [ ] Click tracking on
- [ ] Sessions logged (`tests/sessions/`)

### Refinement
- [ ] Synthesis of struggles (`tests/synthesis.md`)
- [ ] Changes built and audited until PASS

### Delivery
- [ ] Final states one-pager
- [ ] Before / after screenshots
- [ ] Draft PR with problem, solution, decisions, audit and test evidence
- [ ] CORE proposals (`core-proposals.md`)
- [ ] **Gate: delivery-signoff**

## History
- YYYY-MM-DD: Project started.
