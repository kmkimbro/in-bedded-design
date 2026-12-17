# in:bedded design

A design process for Claude Code that builds from real production code: brief → stage → build → review → handoff.

## What's in here

Everything is built around the **CORE**: the design system, the user research vault and the UX heuristics. Every agent reads it, builds from it and checks its work against it. See [`core/README.md`](core/README.md).

```
CLAUDE.md                      Always-on rules (build from production, new branch, the CORE)
design-system.config.yaml      The ONE file to edit per repo: paths, Linear, Granola, stage and audit rules
core/                          The CORE
  design-system/                 Notes on atomics and components (the code is the source of truth)
  ux-library/organisms/          Organisms: groups of components + checkable rules (3 starters)
  vault/personas/                User vault: personas
  vault/journeys/                User vault: journey maps and workflows
  vault/research/                User vault: synthesised findings, each with its sources
  heuristics/                    General UX rules as pass/fail checks (13 starters)
  templates/                     organism, heuristic, persona, journey, research-finding, brief
projects/                      One folder per design project (brief, audits, ...)
scripts/check-core.mjs         Checks the CORE: formats, ids, links, and claims with no source
.claude/
  settings.json                Registers the branch-protection hook
  hooks/protect-main.sh        Blocks commits/pushes to main/master
  skills/
    design-project/            /design-project — runs the whole process
    audit/                     /audit — checks anything against the CORE, saves a report
    brief-intake/              Guided 5W1H brief; asks about gaps (flag-and-continue)
    stage-gate/                Exploration vs production rules
    organism-manager/          Add / update / retire / check organisms
    add-heuristic/             Add / update / retire a UX heuristic
    add-persona/               Enter a persona, with a source for every claim
    add-journey/               Enter a journey map or workflow, with a source for every stage
    add-research/              Turn a Granola call into a sourced research finding
  agents/
    builder.md                 Builds from real tokens/components on a branch
    auditor.md                 Read-only check against the CORE, pass/fail per rule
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
   chmod +x .claude/hooks/protect-main.sh
   ```
3. **Edit `design-system.config.yaml`:**
   - `paths.tokens` and `paths.components`: where your real tokens and components live
   - `git.base_branch`: usually `main`
   - `tickets.default_team`: your Linear team key
4. **Connect Linear and Granola to Claude Code** (Claude Code uses its own MCP setup, separate from the Claude app).
   Add each with `claude mcp add` using the MCP server URL from Linear's and Granola's docs, then run `/mcp` in Claude Code to sign in.
   Use project scope (`--scope project`) if you want the connection saved in the repo for teammates.
5. **Fill the CORE:**
   - `/add-persona` and `/add-journey` to enter personas and journeys from Figma, with where each claim came from
   - `/organism-manager` to add organisms as you finish them, and to replace the 3 starter organisms
   - `/add-heuristic` to add your own UX rules, and to edit or retire the 13 starter heuristics
   - run `node scripts/check-core.mjs` to see what's missing
6. **Commit** the `.claude/`, `core/`, `projects/`, `scripts/`, `CLAUDE.md` and config to the repo.

## Using it

```
/design-project LIN-482                          from a Linear ticket
/design-project core/vault/research/x.md         from a research finding
/design-project users can't bulk-edit invoices   from a description
/design-project                                  from nothing (it interviews you)
```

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
