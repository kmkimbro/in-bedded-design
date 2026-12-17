---
name: audit
description: Audit anything against the CORE (UX heuristics, organism rules, design system, personas and journeys) and save a pass/fail report. Use when the user types /audit, asks to audit or review a design, a branch, a prototype or a flow in the product, and automatically after every build and before delivery.
argument-hint: "[branch | path | URL | project-name | flow description | (empty = current branch)]"
---

# Audit

Checks a target against the CORE and saves a report. The auditor subagent does the checking. This skill works out the target, hands everything over, and saves the result.

Input: `$ARGUMENTS` (may be empty).

## 1. Work out the target
- Empty → the current branch (`git rev-parse --abbrev-ref HEAD`). If that's `git.base_branch`, ask what to audit instead.
- An existing branch name → that branch.
- A path to a file or folder → those files. A folder inside `paths.projects` → that project.
- A URL → a running prototype.
- Anything else → a flow in the product, described in words, such as "checkout" or "inviting a teammate". Look for a matching journey in `core.journeys` and pass it along.

## 2. Work out the stage
Use the stage in the project's `project.md` or brief if there is one. Otherwise use production for the base branch and named product flows, and exploration for `design/` branches. Don't ask: say which you used in the summary.

## 3. Audit
Delegate to the `auditor` subagent. It can't see this conversation, so give it: the target and its type, the stage, and the paths to the brief, journey and project folder if there are any.

## 4. Save the report
- Inside a project: `{paths.projects}/<project>/audits/YYYY-MM-DD-HHMM.md`.
- Otherwise: `audits/YYYY-MM-DD-<short-target-name>.md`.
Save exactly what the auditor returned.

If there's an earlier audit of the same target, compare them and add a **Since last audit** section at the top: rules newly failing, rules now passing.

## 5. Tell the user
Keep it short:
- the verdict and the counts by severity
- the blocking failures, one line each
- how many rules couldn't be checked, and what would let them be checked
- the report's path

Then offer, in one line each and only when they apply:
- "Want the builder to fix the blocking issues?" (when it's a design branch)
- "Want me to add any of the suggested CORE changes?" (when the auditor suggested some; use `organism-manager` for organisms, and the heuristic template for heuristics)

When the audit was run automatically by another step (a build, the pipeline), skip the offers and return the verdict and report path to that step.
