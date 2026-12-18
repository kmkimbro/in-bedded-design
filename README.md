# in:bedded design

A multi-agent design process for Claude Code that builds from real production code.

```
          ┌─────────────────────────────── CORE ───────────────────────────────┐
          │ Design system · UX library (organisms) · User vault · Heuristics   │
          └────────────────────────────────────────────────────────────────────┘
               ▲ every agent reads it and checks against it   │ learns from every project
               │                                               ▼
 /discovery ─▶ Discovery ─▶ Exploration ─▶ Test ─▶ Refinement ─▶ Delivery
                  ◆ gate        ◆ gate     (you)                  ◆ gate
```

The **PM** moves each project forward on its own. You approve at three gates (◆): the journey map, which concepts to test, and the final PR. Slash commands let you jump in any time.

## What's in here

Everything is built around the **CORE**: the design system, the user research vault and the UX heuristics. Every agent reads it, builds from it and checks its work against it. See [`core/README.md`](core/README.md).

```
CLAUDE.md                      Always-on rules (build from production, new branch, the CORE)
design-system.config.yaml      The ONE file to edit per repo: paths, Linear, Granola, stage and audit rules
core/                          The CORE
  design-system/                 Radix: how to build with it, tokens.md, components.json (the allowed components)
  ux-library/organisms/          Organisms: groups of components + checkable rules (3 starters)
  vault/personas/                User vault: personas
  vault/journeys/                User vault: journey maps and workflows
  vault/research/                User vault: synthesised findings, each with its sources
  heuristics/                    General UX rules as pass/fail checks (13 starters)
  templates/                     organism, heuristic, persona, journey, research-finding, brief
roadmap/                       Dated roadmap sweeps
projects/                      One folder per design project (see "A project folder" below)
  _templates/                    project, decisions, states, concept, test plan/session, synthesis, CORE proposals
scripts/check-core.mjs         Checks the CORE: formats, ids, links, and claims with no source
scripts/sync-radix.mjs         Refreshes components.json from your installed Radix Themes
scripts/click-tracker.js       Dev-only click tracking for test sessions (rage and dead clicks)
scripts/summarize-clicks.mjs   Summarizes a click export for test synthesis
.claude/
  settings.json                Registers the branch-protection hook
  hooks/protect-main.sh        Blocks commits/pushes to main/master
  hooks/project-status.sh      Tells each new session which projects are active
  hooks/audit-due.sh           Continuous audit: re-audits a prototype that changed since its last audit
  skills/
    pm/                        /pm — the project manager: checks exit criteria, moves phases, asks at gates
    discovery/                 /discovery — start a project: brief, journey map, ticket, sandbox, states
    explore/                   /explore — 3+ distinct concepts, critic, audit, pick what to test
    test/                      /test — test plan, links, click tracking, log sessions
    refine/                    /refine — synthesize tests, build and audit until PASS
    deliver/                   /deliver — states, screenshots, draft PR, CORE proposals
    audit/                     /audit — checks anything against the CORE, saves a report
    roadmap/                   /roadmap — sweeps calls, Slack and tickets for roadmap items
    brief-intake/              Guided 5W1H brief; asks about gaps (flag-and-continue)
    stage-gate/                Exploration vs production rules
    organism-manager/          Add / update / retire / check organisms
    add-heuristic/             Add / update / retire a UX heuristic
    add-persona/               Enter a persona, with a source for every claim
    add-journey/               Enter a journey map or workflow, with a source for every stage
    add-research/              Turn a Granola call into a sourced research finding
  agents/
    journey-mapper.md          Discovery: drafts the journey map from the vault, research and Granola
    ticket-writer.md           Discovery: creates the design ticket
    sandbox-builder.md         Discovery: branch + checkout of the latest main, dev server running
    states-writer.md           Discovery → Delivery: the states one-pager
    builder.md                 Builds from real tokens/components (concepts and refinement)
    critic.md                  Exploration: reviews concepts before you see them
    auditor.md                 Read-only check against the CORE, pass/fail per rule
    test-kit.md                Test: adds click tracking to the prototype
    test-synthesizer.md        Refinement: ranked struggles from sessions and clicks
    delivery-packager.md       Delivery: screenshots, PR description, draft PR
    core-learner.md            Delivery: proposes what the CORE should learn
    roadmap-planner.md         Suggests roadmap items from calls and conversations, feeds the vault
```

## Check the CORE

```
node scripts/check-core.mjs
```

It needs only Node (which Claude Code already uses). It reports errors (missing fields, bad severities, duplicate rule ids, links to files that don't exist, components that aren't in your code) and warnings (rules with no `check:` line, persona claims and journey stages with no source). Agents run it whenever they change the CORE, and the auditor runs it before every audit.

## Setting up on your work computer

1. **Copy** everything in this folder into the root of your work repo.
   If the repo already has a `CLAUDE.md` or `.claude/settings.json`, merge rather than overwrite.
2. **Make the hook executable:**
   ```
   chmod +x .claude/hooks/*.sh
   ```
3. **Set up Radix** (the design system) in the product repo: `npm install @radix-ui/themes`, import `@radix-ui/themes/styles.css`, and wrap the app in `<Theme>`. Then run `node scripts/sync-radix.mjs` to refresh the component list from your installed version. See [`core/design-system/README.md`](core/design-system/README.md).
4. **Edit `design-system.config.yaml`:**
   - `design_system.theme`: your `<Theme>` settings (accent color, gray, radius, scaling)
   - `paths.tokens` and `paths.components`: your app's token overrides and your own components built from Radix
   - `git.base_branch`: usually `main`
   - `tickets.default_team`: your Linear team key
5. **Connect Linear, Granola and (optionally) Slack to Claude Code** (Claude Code uses its own MCP setup, separate from the Claude app).
   Add each with `claude mcp add` using the MCP server URL from Linear's and Granola's docs, then run `/mcp` in Claude Code to sign in.
   Use project scope (`--scope project`) if you want the connection saved in the repo for teammates.
6. **Fill the CORE:**
   - `/add-persona` and `/add-journey` to enter personas and journeys from Figma, with where each claim came from
   - `/organism-manager` to add organisms as you finish them, and to replace the 3 starter organisms
   - `/add-heuristic` to add your own UX rules, and to edit or retire the 13 starter heuristics
   - run `node scripts/check-core.mjs` to see what's missing
7. **Commit** the `.claude/`, `core/`, `projects/`, `roadmap/`, `scripts/`, `.gitignore`, `CLAUDE.md` and config to the repo.

## Using it

```
/discovery LIN-482                               from a Linear ticket
/discovery core/vault/research/x.md              from a research finding
/discovery users can't bulk-edit invoices        from a description
/discovery                                       from nothing (it interviews you)
```

After that the PM runs the project. What happens on its own, and where you come in:

| Phase | Agents do (in parallel where they can) | You |
|---|---|---|
| **Discovery** | Brief from ticket/research/Granola · journey map with sources and gaps · design ticket · sandbox on latest main · states one-pager | Answer gap questions · ◆ approve the journey |
| **Exploration** | 3 different directions · one builder per concept · critic sends weak or look-alike ones back · audit each | ◆ pick concepts to test |
| **Test** | Test plan · click tracking · links | Test on your own or with someone · `/test add <notes or Granola meeting>` |
| **Refinement** | Synthesis of struggles from sessions and clicks · build → audit loop until PASS | Only if the direction is unclear |
| **Delivery** | Final states · before/after screenshots · draft PR with problem, solution, decisions, evidence · CORE proposals | Approve CORE changes · ◆ sign off the PR |

- `/pm` shows where things are and continues. `/pm status` lists every project.
- `/explore`, `/test`, `/refine`, `/deliver` jump to or redo a phase.
- Set `pipeline.mode: ask-first` (or `mode:` in one project's `project.md`) to be asked before every phase.
- Remove a gate from `pipeline.gates` to let the PM pass it on its own.
- Set `pipeline.notify.slack_channel` to also get gate questions in Slack (needs the Slack connector).
- Audits also run on their own: whenever a project's prototype changes, the next stop re-audits it (`audit.continuous`).

### A project folder

```
projects/LIN-482-bulk-edit/
  project.md          Phase, gates, branch, sandbox, what it's waiting on, history (the PM's state)
  decisions.md        Every decision, why, what was rejected, rule exceptions
  brief.md            5W1H brief
  journey-map.md      Journey with a source for every stage, gaps
  states.md           Every screen and state (the one-pager)
  concepts/           README (directions), a.md b.md c.md, critique.md
  tests/              plan.md, sessions/, clicks/, synthesis.md
  audits/             Every audit report, dated
  delivery/           pr.md, screenshots/
  core-proposals.md   What the CORE should learn from this project
```

### Roadmap

```
/roadmap                                         since the last sweep (or 14 days)
/roadmap 30 #customer-feedback                   30 days, plus a Slack channel
```

The roadmap planner reads Granola calls, Slack and Linear, and suggests problems to work on, each with its evidence and confidence. It also suggests updates to personas and journeys, so research feeds the vault and not only the roadmap. Run it on a schedule to get a summary in Slack.

### Audit

```
/audit                                           the current branch
/audit design/LIN-482-bulk-edit                  a branch
/audit src/pages/checkout                        files or a folder
/audit inviting a teammate                       a flow in the product
```

Other commands: `/brief-intake`, `/stage-gate`, `/organism-manager`, `/add-heuristic`, `/add-persona`, `/add-journey`, `/add-research`.

## Moving this from your personal computer

Easiest: push this folder to a private Git repo, then clone or copy it at work. You get version history as you refine it.
Check your company's policy on bringing outside files onto work machines first.
