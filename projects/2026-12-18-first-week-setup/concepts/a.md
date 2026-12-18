---
concept: a
name: Next job first
direction: Setup is the problem, so skip it. Ask only for the next job (who, when, what kind), show value in about two minutes, and fill in history later through a light, optional setup checklist.
route: "#/a"
status: draft
---

# Concept A: Next job first

## The bet
The barrier isn't importing badly, it's being asked to set up at all. If the first thing a new photographer does is add the one shoot that's coming up, and the product turns it into something useful straight away (a "next up" card, prep steps for that type of shoot, a reminder two days before), they get value before any setup. History (past clients, the spreadsheet, the gallery tool) becomes optional and comes later, from a checklist that never blocks anything. B makes import better and C automates it; A postpones it.

## How it works
Code: `.sandboxes/2026-12-18-first-week-setup/prototype/src/concepts/a/` (`index.jsx`, `Home.jsx`, `JobForm.jsx`, `SetupProgress.jsx`, `HistoryDialog.jsx`, `data.js`). A prototype-only "Show state" select at the top jumps to every state below.

- **Stage 3, first look.** A short skeleton while the new account loads (states row 4), then the EMPTY-STATE organism: "No jobs yet", why it's empty (the account is new), and one button, "Add your next job" (row 5). No import, chooser or checklist yet. If the account doesn't load: a plain message and Try again (row 7).
- **Stage 3 to 6, the only question.** "What's your next shoot?": client name, shoot date ("a rough date is fine"), and an optional shoot type shown as six choices. Errors under the field with the fix (missing name or date, a date in the past). While saving, the button shows it's working and the fields are disabled. If saving fails offline, a message next to the button says everything typed is still there, and the button becomes Try again (row 57). Leaving with typed input asks first ("Discard this job?") and names the client (H-012).
- **Stage 6, first real job (the value moment).** A green confirmation names the job and invites more ("Got more booked? Add them now while you're here.") with an inline soft "Add another job" button, so a participant can reach the brief's "next few jobs" in one sitting. Every later save repeats it ("Saved X. N upcoming jobs so far."). In the form after the first job, "Save and add another" keeps going, and the blank form says what was just saved, with "Done, see my jobs". Then then a "Next up" card: client, type, date, "In 23 days", a short "Before the shoot" checklist for that type of shoot (labelled in the UI with a gray "Placeholder steps" badge and "Example steps written for this prototype, not based on research", here and on the job page), a note that a reminder comes two days before, and one primary action, Open job (row 42). Open job shows the job's details and its prep list, where the inquiry-to-delivery journey takes over (the prototype ends there). Later jobs are listed under it, plus a Clients tab. Also: jobs loading (row 43), clients but no upcoming jobs (row 44, a different message from first use), jobs didn't load (row 46).
- **Stage 7, rest of the first week.** The "Finish setting up, when it suits you" card (NOT IN SYSTEM): 4 steps (next job, other booked jobs, past clients, gallery tool), "N of 4 done. Your jobs already work without the rest.", a progress bar, and the single next step picked out. Past clients opens a dialog: a spreadsheet, another app, or paper or memory. Paper or memory means no typing now: past clients join the list when they book again. A spreadsheet or another app reads a file (with progress), then shows what came in, in the same dialog: "48 past clients added from clients-2026.xlsx", a table of the first 5 (name, email or phone, last shoot, including one with no contact details), "and 43 more", with Undo import next to it and "See all 48 clients" (opens the Clients tab) (H-013). Undo asks first and names the count (H-003, row 26). The home message repeats the count with Undo. A file it can't read says why and how to fix it (row 12). Connecting the gallery tool shows progress, then connected, or on the row why it failed and Try again (row 39). States: half done (row 47), back after leaving a job unsaved ("Pick up where you left off", discard asks first, row 48), loading without a jump (row 52), hidden by the person and reopened from the menu (row 51), and complete: one short "You're all set up" with a fade, then it goes away (row 50).

## Built from
- **Organisms:** EMPTY-STATE (`starter: true`), used for first use (row 5), no upcoming jobs (row 44) and no clients. It follows the organism's structure: Flex column, center, gap 3, py 8; Heading size 4 in the user's words; gray Text that says why (EMPTY-STATE-01, with a different message for each cause); one Button (EMPTY-STATE-02); the icon is `aria-hidden` (EMPTY-STATE-03). It's never shown while loading (EMPTY-STATE Don't): Skeleton instead.
- **Radix Themes:** Flex, Box, Card (including `asChild` button cards for later jobs), Heading, Text, Button (`loading`), IconButton, Badge, Callout, TextField (text and native date), RadioCards, CheckboxGroup, Progress, Skeleton, Separator, Tabs, DataList, DropdownMenu, Select, Dialog, AlertDialog, VisuallyHidden. Radix Icons only. No custom CSS: the only motion is `motion.css`'s `.motion-fade` on the setup-complete card, plus Radix's own overlay animations.
- **NOT IN SYSTEM (labelled with a gray Badge in the UI):**
  - **Setup progress checklist**: candidate organism "Setup progress" (Card + Heading + Progress + Text + Button + IconButton + Radix Icons). It would need rules for: how many steps; that it never blocks the product; one picked-out next step per card (H-010); where it goes when hidden (menu item); and when it goes away for good.
- **Candidate organisms (built from system parts, no organism covers them):**
  - **Next-job card**: Card + Badge + Heading + CheckboxGroup + Button. The "value moment" pattern: one job, its prep, one primary action.
  - **Quick-add job form**: three fields, with the shoot type as RadioCards instead of a Select so the options stay visible (H-013).
  - **Past-clients source chooser** (RadioCards in a Dialog): overlaps with states row 6 (start-point chooser). Here it comes later, not first.

## Who it's best for
- **Maya (paper or memory, path B).** She has no spreadsheet to import and uses no business software (`personas/maya-newcomer-photographer.md`; 45% use none, `research/2026-12-18-most-photographers-run-the-business-alone-without-software.md`). Asking only for the next job means she never meets an import screen. Path B has no research behind it (journey-map Gaps), so this is a guess.
- **Dana**, if the persona's "tried a CRM once and quit during setup" is right. That's marked (assumption) in `personas/dana-reyes-solo-photographer.md`. She works mostly on her phone (63.8%, `research/2026-12-18-booking-back-and-forth-is-the-biggest-challenge.md`), and three fields on a phone suit that. "Getting started felt daunting" and "slow to set up" come from `research/2026-12-18-client-software-is-slow-to-set-up-and-doesnt-connect.md` (informal poll, single source).
- **Not Greg.** Years of records are what keep switchers on their old tool (same research file), and A puts those off until later.

## Risks
- **The value moment is a guess.** Journey stage 6 is assumption only: no research shows that a job with prep steps and a reminder feels worth it. The prep lists per shoot type are invented (`data.js`). If people don't see value there, A only delays the drop-off.
- **History may never arrive.** Making import optional could leave Dana with half her clients in the product and the spreadsheet still in use, which is the stage 7 drift A is meant to prevent. Whether the checklist pulls people back is untested (stage 7 is assumption only).
- **Up to three "Add a job" entry points on home** right after a save (the new inline "Add another job" in the confirmation, the checklist step and the one under Later). All are secondary, so H-010 passes, but it's redundant. The inline one is the one the critique asked for; the others could go in refinement.
- **Import is thin on purpose.** No column matching or row review before import. After import, a 5-row preview with the count shows what landed (H-013), but the only fix is still Undo of the whole import, not per row. States rows 14-20 (pre-import review) still aren't covered. The preview rows are invented.
- **H-006:** the setup-step buttons and the ghost Back and menu buttons use size 2 or 3 (over 24 px). The primary buttons are size 3 (about 36 px), under the 44 px heuristic's mobile ideal for primary touch targets.
- **H-009:** the photographer's name comes from sign-up and is never asked again. Contact details are left for later rather than asked up front, which is the bet, but it means the first job can't be messaged from the product yet.
- **H-014/H-015:** the only custom motion is the fade on the setup-complete card (a `motion.css` token pattern that reduces itself). There's no `--duration-5` emphasis.
- **Rule exceptions taken on purpose:** none.
- Everything above rests on `starter: true` heuristics and organisms.

## Pre-test fixes (critique, 2026-12-18)
1. **"Add another job" after the first save**: inline soft button in the save confirmation, plus a "just saved" note and "Done, see my jobs" on the add-another form. New Show-state item: "Form: one saved, adding the next". (`a/index.jsx`, `a/Home.jsx`, `a/JobForm.jsx`)
2. **Import preview (H-013)**: the import dialog ends on a "what came in" step: count, a Radix `Table` (surface, size 1) of the first 5 clients, "and 43 more", Undo import and "See all 48 clients". New Show-state item: "Past clients imported: what came in (H-013)". (`a/HistoryDialog.jsx`, `a/data.js` `IMPORTED_PREVIEW`)
3. **Prep lists labelled placeholder**: gray soft high-contrast Badge "Placeholder steps" and a one-line note, on the Next-up card and the job page. (`a/Home.jsx` `PrepHeading`)
- Built only from Radix Themes (Table, Badge, Callout, Button) and Radix Icons; no new CSS, no new NOT IN SYSTEM elements. No rule exceptions taken.
- New candidate organism (small): **Import result preview**: Callout + Table sample + count + Undo + "See all". B's and C's success screens could share it.

## Audit
**FAIL** at exploration stage, 2026-12-18 ([report](../audits/2026-12-18-concept-a.md)). 2 blocking, 3 major, 1 minor failing; 5/10/4 passing; 1 blocking can't check.
- H-008 · blocking: solid tomato buttons measure 3.87:1 (theme-level); soft accent controls 4.36:1 and green success Callouts 4.27:1 (step 11 on step 3). Fix in concept: `highContrast` on soft Buttons, Badge and Callouts. Solid buttons need a theme decision.
- H-007 · blocking: focus falls to <body> when controlled dialogs close (JobForm.jsx:196, Home.jsx:471, index.jsx:324, index.jsx:340), when setup progress is hidden, and on screen changes. Fix: Dialog.Trigger or onCloseAutoFocus; focus the new screen's heading.
- H-006 · major: CheckboxGroup prep items have a 21.6 px pitch (Home.jsx:162, 302); primary buttons are size 3 (~36 px), under the 44 px mobile pass line.
- H-012 · major: typed job input is lost on reload or shell navigation; the resume-draft state is only reachable from the Show state picker.

The solid-button contrast (3.87:1) comes from the tomato accent and affects all three concepts. It is a theme decision, not a concept fix.
