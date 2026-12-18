# Critique: First-week setup concepts (Exploration)

Reviewer: critic agent, 2026-12-18. Stage: exploration. Read: brief, journey map, states, decisions, concepts README, a/b/c.md, all three personas, H-001 to H-015, the research file on setup, and the prototype code on `design/2026-12-18-first-week-setup` (commit `0f18024`, `prototype/src/concepts/{a,b,c}`).

Every heuristic and organism cited here is `starter: true`. The journey is `confidence: single-source`, and stages 6 and 7 have no research behind them. That matters most for the verdicts below.

## Summary

| Concept | Decision | One line |
|---|---|---|
| A · Next job first | **Keep** (fix 3 small things before test) | The only concept that works for every starting point on a phone. It falls short of the brief's "next few jobs and clients" bar, and its import is a black box. |
| B · Drop in your spreadsheet | **Send back** | Strongest on the brief's switcher criterion, but it's desk-shaped under a phone-first constraint, has nothing for stage 7, and its test data is too clean to answer its own test question. |
| C · Set up from your inbox | **Keep** (fix 2 things before test) | It's a real, testable bet on trust. Its persona fit is weaker than it claims, because Dana's inquiries also arrive by text and DM, which C can't read. |

**Strongest: A.** Explained at the end.

---

## A · Next job first

**Does it solve the brief?**
- *What / Who:* it goes straight at "setting up feels daunting" (stage 3, the only setup pain with any evidence: the SLR Lounge informal poll). It suits Maya and a phone-bound Dana.
- *Where:* stages 3, 6 and 7, on the phone. It's the only concept with a real stage 7 (setup progress, resume, hide, complete), and stage 7 is where the brief's main claim sits.
- *Success criteria:* only partly met. Criterion 1 asks for "at least their next few jobs **and clients** in the first session". A gets **one** job and one client name. Criterion 3 ("a switcher can bring records without retyping") technically passes through the checklist, but blind (see below).

**Who loses?** Greg: years of records get pushed behind an optional checklist (persona `greg-studio-owner.md`, single source). Dana-with-a-spreadsheet also loses some. Her history arrives only through a one-click import that shows a count ("48 past clients added") and nothing else.

**Heuristic risks**
- **H-013 / H-003**: past-client import (`a/HistoryDialog.jsx`) has no preview and no list of what came in. The only fix is Undo of the whole import. Since it only adds records, H-003 holds, but people can't recognise what landed, so H-013 is at risk. States rows 14-20 aren't covered.
- **H-006**: primary buttons are size 3 (about 36 px), under the 44 px mobile ideal for primary targets. This is the same across all three concepts.
- **H-010**: passes, but there are two "Add a job" buttons on home (checklist step and Later list). The concept file already flags this.
- **H-009**: fine. Contact details are left out on purpose, but then the first job can't be messaged, and "reply fast" is Dana's top goal (`booking-back-and-forth` research).

**Weakest assumption:** that one job with prep steps and a reminder feels worth it before any setup (stage 6). Research doesn't back this: journey stage 6 is assumption only, and the prep lists in `a/data.js` are invented. If that moment falls flat, A just moves the drop-off to day 3.

**Decision: Keep.** Before test:
1. After the first job saves, offer "Add another job" inline, so a participant can reach the brief's "next few jobs" bar in one sitting. Otherwise A can't be judged on criterion 1.
2. After a past-client import, show the imported list (or a sample with "see all 48") next to Undo, not only a count (H-013).
3. Label the per-shoot prep lists as placeholder content in the UI, so testers don't judge invented copy as the value moment.

---

## B · Drop in your spreadsheet

**Does it solve the brief?**
- *What / Who:* the most thorough answer to "do I really have to retype all of this?" (stage 4, feeling -2). It's the only concept that serves Greg properly ("what comes across / what doesn't").
- *Where:* this is where it fails the brief. The brief says **phone-first**, but B's core screens, an 8-card column matcher and a review table with a filter bar and bulk actions, are desk tasks. The concept admits this ("a long scroll") and doesn't design for it. Nothing for stages 5 or 7.
- *Success criteria:* best fit for criterion 3 and for criterion 1 if the person has a spreadsheet. Nothing toward "fewer people leave during setup" beyond making stage 4 smoother.

**Who loses?** Maya gets only a fallback form (path B has no research, but she's about 29% of the market by S1). Dana on her phone (63.8% do client work on the phone; that figure isn't about setup, journey question 6). Anyone interrupted mid-import: there's no "pick up where you left off" (states row 48).

**Heuristic risks**
- **H-012**: an import interrupted mid-matching or mid-review is held only in memory, with no resume (row 48). This matters most for B, because B's flow is the longest.
- **H-010**: with rows selected, the review screen has two solid buttons ("Leave N rows out" in the action bar, "Import N clients" in the footer). It passes by region only.
- **H-006**: the filter-chip remove IconButton is size 1 (about 21.6 px) at `b/review.jsx:207`, as FILTER-BAR specifies. It passes on spacing only, which is fragile on a phone.
- **H-003**: the Undo toast uses Radix's default auto-dismiss (about 5 s), which may be too short to find Undo.
- **Build**: `b/index.jsx` imports `radix-ui` (Toast), which isn't in `prototype/package.json` (C does the same). It only works because it's a transitive dependency.

**Weakest assumption:** that real spreadsheets are tidy enough to auto-match. Research doesn't back it: what spreadsheets contain is unknown (journey stage 4 gap; states open question 2), and the spreadsheet vs paper shares are reported the other way round in S2. The prototype's sheet (`b/data.js`) has 6 of 8 columns "sure", one header row and one row per client, so it can't answer B's own test question ("can someone with a **messy** sheet get through matching alone?").

**Decision: Send back.** Notes for the builder:
1. **Make it phone-viable or say clearly that it's desk-only.** On a narrow screen, collapse "Matched for you" behind a count and show only "Check these" columns. Show review as a list of problem rows first, with the full table behind "See all". If you decide import is desk-only, add a "Finish on your computer" step (send a link to yourself) and log that as a decision against the brief's phone-first constraint.
2. **Add resume (states row 48, H-012).** Leaving mid-matching or mid-review and coming back shows "Pick up where you left off: Clients 2026-27.xlsx, step 2 of 3", with discard confirmed and naming what's lost (H-003).
3. **Add a messy fixture** next to the tidy one, selectable from "Show state": first and last name in separate columns, a date column with free text ("sometime in May?" in a column, not just one cell), one row per payment for the same client (duplicates within the file), and a second tab. Without this, testing can't answer the question the concept was built to answer.
4. **Fix the Undo toast duration** so it stays long enough to act on, using one shared value (see the C note on raw durations), and declare `radix-ui` in `package.json`.
5. Optional: resolve the two solid buttons on the review screen when rows are selected (H-010). For example, hide or disable the footer import while a selection is active, and say why.

---

## C · Set up from your inbox

**Does it solve the brief?**
- *What / Who:* it removes typing for Dana and is the only concept that touches stage 5. It also follows the research's own implication ("connecting to the gallery tool may matter more than replacing it") and the 51.1% retyping figure (`gallery-delivery-is-still-done-by-hand`).
- *Where:* stages 4 and 5, with only a switch for stage 7. The review table has the same phone problem as B, though it's lighter (2 columns, 14 rows).
- *Success criteria:* meets criterion 1 for someone whose bookings run through email. It doesn't help Greg's export (criterion 3).

**Who loses?** Maya (DMs and a notes app, assumption). Greg (his records are in another tool). It also loses part of Dana herself: her persona's sourced frustration is that inquiries arrive across **email, texts and DMs**. C reads only email and the gallery tool, and marks Instagram "not supported". Anyone who declines inbox consent is left with the gallery tool and a link-styled "Add clients by hand".

**Heuristic risks**
- **H-010**: each connection card has its own soft Connect next to the page's solid "Find my clients". It leans on H-010's card exception, which only an organism can grant, and there is no connections organism.
- **H-008**: soft confidence Badges (step-11 text on step-3 fill) need a contrast check (tokens.md flags this pairing).
- **H-006**: row checkboxes, and the size-1 prototype bar (prototype-only), may be under 24 px.
- **H-013**: the reason for a guess is shown in the row, but the evidence only appears in the dialog.
- **Always-on rule 1 (no raw durations)**: `c/index.jsx:128` sets `duration={8000}` on Toast.Provider. It's a display time, not motion, but it's still a raw value. Make it a named, shared constant and log it.
- **Build**: same undeclared `radix-ui` dependency as B.

**Weakest assumption:** that photographers will let an app read their inbox, and that the guesses are good enough to confirm rather than fix. Research backs neither: there's nothing on trust, and the mock is 10 of 14 right with invented "Check this" reasons. A feasibility flag outside the research: broad read access to Gmail is a restricted Google scope that needs a security review before launch. That is real cost if C wins.

**Decision: Keep.** Before test:
1. Add a noisy-inbox fixture (print labs, suppliers, newsletters, a past client with no future job, the same person under two addresses), so the test can tell "confirm" apart from "fix".
2. Make the decline-consent path a first-class route, a button and not only a link. It should lead to something that still fills the list, such as the gallery tool alone or B-style paste, so refusal isn't a dead end. Without this, C fails anyone who says no, and that is the exact moment C exists to test.

---

## Across concepts

**Are they really different?** Yes. A postpones setup, B perfects import, C replaces import with connection. No send-back on sameness. Two convergences the test should account for:
- **B and C have the same back half** (BULK-ACTION-TABLE review, confirm, success with Undo, the "next job" card). They differ only in where rows come from. Test them on the source step and the review-under-mess, not on the shared screens.
- **All three use the same stage 6 bet**: one prominent "next job" card with "Open job". Stage 6 is assumption only, and nobody explored a different first-value moment, such as replying to a waiting inquiry. Dana's top goal is reply speed (44.5% race competitors). The inquiry inbox itself is out of scope, but replying to one client from the product isn't.

**Directions nobody tried**
1. **Gallery-tool-only sync** (for example, Pixieset first). This takes C's strongest evidence (51.1% retype into gallery software; Dana's sourced need to connect her gallery tool) without the inbox trust problem. It's the cheapest bet with the best research behind it.
2. **Phone-to-desk handoff.** Start on the phone, finish import at a computer. All three concepts dodge journey question 6, and the brief's phone-first constraint conflicts with B and C.
3. **Capture whatever's at hand**: paste free text from a notes app, forward an inquiry email, share a screenshot. This is the only kind of idea that gives Maya (path B, no research) more than "skip it".

## Top 3 issues overall
1. **Stage 7, the brief's core claim, is barely explored, and stage 6 is the same unproven bet in all three.** B builds nothing (no resume, H-012 / states row 48), C has a switch, and only A builds it. All three use the same invented "next job" value moment.
2. **Phone-first isn't met by the import concepts.** B's matcher and B and C's review tables are desk-shaped. Primary targets in every concept are size 3 (about 36 px), under the H-006 44 px mobile ideal. B's chip remove is size 1 (H-006). B's review has two solids with a selection (H-010).
3. **Fixtures are too clean to answer the concepts' own test questions.** B's sheet is 6 of 8 "sure" columns, C's inbox is 10 of 14 right, and A's prep lists are invented. H-004 and H-013 under real mess are untested. Undo timing is inconsistent: B uses the default toast, C uses a raw 8000 ms (H-003; always-on rule 1, no raw durations).

## Strongest: A
It's the only concept with no prerequisite. It needs no file and no consent, so it works for all three starting points (31% spreadsheet, 29% paper, CRM users) on a phone. It goes at the one setup pain with any evidence ("daunting", stage 3). And it's the only one that treats a half-finished setup as still useful, which is the journey's stage 7 opportunity and where the brief's main claim sits. Its risks (an invented value moment, a thin import) can be fixed or tested. B's and C's prerequisites (a tidy sheet; inbox consent) are risks no prototype tweak removes. The likely end state is A's front door with B's import behind the "past clients" step, and gallery-tool sync (an untried direction) as the stage 5 step.
