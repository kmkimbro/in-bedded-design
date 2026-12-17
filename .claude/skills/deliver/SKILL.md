---
name: deliver
description: The Delivery phase of a design project. Packages the work, final states one-pager, before/after screenshots, a draft PR with the problem, what we solved, decisions, audit and test evidence, then proposes what the CORE should learn from the project. Use when the user types /deliver, or when the PM starts Delivery after Refinement passes its audit.
argument-hint: "[project-slug | (empty = the active project)]"
---

# Delivery

Goal: hand over everything the project built, and make the CORE smarter for next time.

## 1. Load
Find the project as the `pm` skill does. Set `phase: delivery`.

## 2. Final checks
Use the `audit` skill on the branch one last time (production). If it fails, go back to `refine` instead of delivering.
If `brief.remind_gaps_before_pr` is true and the brief still has ⚠️ or ❌ items, list them in the PR's "Open questions" section.

## 3. Package
Start the **delivery-packager** subagent with the project folder. It:
- finalises `states.md` against what was built
- takes before (base branch) and after (project branch) screenshots for each state when `pipeline.delivery.screenshots` is true and a browser is available, saved in `delivery/screenshots/`
- writes `delivery/pr.md`: problem, who it's for, what we solved, how (with screenshots), decisions and rejected options (from `decisions.md`), test evidence (from the synthesis), audit verdict, rule exceptions, open questions, and links to the ticket and project folder
- pushes the branch and opens a **draft** PR with that description, linked to the ticket

Write the PR link into `project.md`.

## 4. Learn
If `pipeline.delivery.learn` is true, start the **core-learner** subagent with the project folder. It writes `core-proposals.md`. Show the person the proposals in a short list and ask which to apply. Apply approved ones with `organism-manager`, `add-heuristic`, `add-persona`, `add-journey` or `add-research`, then run `node scripts/check-core.mjs`. Proposals the person doesn't answer stay in the file, unchecked, for later.

## 5. Hand back
1. Add a Delivery entry to `decisions.md`.
2. Tick the Delivery checklist.
3. Hand back to `pm`. It asks the **delivery-signoff** gate. On a yes, mark the PR ready for review, set `phase: done`, and add a closing line to History.
