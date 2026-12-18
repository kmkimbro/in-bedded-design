# States one-pager: First-week setup and import

Every state this feature can be in, so nothing is designed only for the happy path.
Written in Discovery from the journey map, updated in Refinement, final in Delivery.

**Status:** Discovery draft, 2026-12-18. No product app exists (test company), so these screens are described from `journey-map.md`, the organisms in `core/ux-library/organisms` and the heuristics in `core/heuristics`, not from built code. There is no "not built" column yet: everything is unbuilt.

**Read with care:**
- Both organisms used (`EMPTY-STATE`, `BULK-ACTION-TABLE`, plus `FILTER-BAR` where a list passes about 20 rows) and every heuristic are `starter: true`. Rules cited here rest on starter examples.
- The journey map is `confidence: single-source`, built only from secondary research. Stages 6 and 7 and path B (paper or memory) have **no research behind them**.
- **Source** says `journey stage N` when the screen comes from that stage's Doing or Opportunities, the organism name when the state comes from its States list, and `assumption` when nothing covers it. Many rows are `assumption`: the journey says *that* records get imported, not *how* the screens should behave.
- Column matching (rows 14-16), the start-point chooser (row 6), the sign-up form, the add-by-hand form and the connections list have **no organism**. They are composed from Radix and follow the closest organism's rules. Each is a **candidate organism** (column matching is already flagged as one in the journey map, stage 4).
- The project is in **exploration** stage. All of `stages.production.require_states` (default, hover, focus, active, disabled, loading, empty, error) are covered: per screen where they change what the person sees, and in the cross-cutting rows (53-57) where Radix's built-in behaviour handles them the same way on every screen.

## Screens, in journey order
1. Sign-up (stage 2)
2. First look: empty home and start-point chooser (stage 3)
3. Path A: spreadsheet upload, then column matching (stage 4)
4. Review rows before import, shared by paths A and C (stage 4)
5. Path B: add clients and jobs by hand (stage 4)
6. Path C: import from another tool (stage 4)
7. Connections (stage 5)
8. Clients and upcoming jobs after setup (stage 6)
9. Setup progress when the person comes back (stage 7)
10. Cross-cutting: interactive states and connection loss (all stages)

## States

| # | Journey stage | Screen / area | State | What the person sees | What they can do | Organism | Rules that matter | Source |
|---|---|---|---|---|---|---|---|---|
| 1 | 2 Choosing and signing up | Sign-up | default | Sign-up form with visible labels, and one line on what setup involves: bring clients from a spreadsheet, start from scratch, or move from another tool | Create an account | none (composed from Radix) | H-005, H-006, H-010 | journey stage 2 (opportunity: show what setup takes before sign-up). Wording of the setup preview: assumption |
| 2 | 2 Choosing and signing up | Sign-up | loading | Create-account button disabled, with a label saying it's working | Wait | none | H-002 | assumption |
| 3 | 2 Choosing and signing up | Sign-up | error | Message under the field that's wrong (email already used, password too short) or next to the button (no connection), saying how to fix it. Everything typed is still there | Fix and resubmit, or sign in instead if the email is taken | none | H-004, H-012 | assumption |
| 4 | 3 First look | Home / client list | loading | Skeleton of the list while the new workspace loads. Not the empty state | Wait | EMPTY-STATE (Don't: no empty state while loading) | H-002 | EMPTY-STATE |
| 5 | 3 First look | Home / client list | first use | Empty state in the person's words, e.g. "No clients yet": says it's empty because the account is new, and offers one next step: bring in your clients and next jobs | Start setup (one button); open the app menu as normal | EMPTY-STATE | EMPTY-STATE-01, EMPTY-STATE-02, EMPTY-STATE-03, H-011, H-010 | journey stage 3 (research: setup feels daunting, informal poll) |
| 6 | 3 First look | Start-point chooser | default | "Where do your clients live now?" with three choices: a spreadsheet (A), paper or memory (B), another tool (C), each with what happens next. A quieter "Skip for now" | Pick one; skip | none (candidate organism) | H-010, H-013, H-006, H-007 | journey branches A/B/C (shares from research). The chooser itself: assumption |
| 7 | 3 First look | Home / client list | error | The workspace didn't load: plain message where the list would be, and a retry | Retry | none | H-004 | assumption |
| 8 | 3 First look | Home / client list | empty (skipped setup) | Empty state that says nothing has been added yet and offers to add the next client by hand, with import still reachable from the setup progress (row 49) | Add a client | EMPTY-STATE | EMPTY-STATE-01, EMPTY-STATE-02, H-011 | assumption |
| 9 | 4 Bringing records in (A) | Spreadsheet upload | default | Where to put the file: a "Choose file" button (works on a phone) and a drop area on desktop, the file types that work, and an option to paste rows | Choose a file, drop a file, paste rows, go back to the chooser | none (part of the import candidate organism) | H-001, H-005, H-006, H-007, H-010 | journey stage 4 path A. File types and paste option: assumption |
| 10 | 4 Bringing records in (A) | Spreadsheet upload | hover / active (drag over) | Drop area highlights while a file is dragged over it (desktop only). No movement when reduced motion is on | Drop the file | none | H-001 (a click path always exists), H-014, H-015 | assumption |
| 11 | 4 Bringing records in (A) | Spreadsheet upload | loading | Progress while the file is read, with the file name | Wait; cancel | none | H-002 | assumption |
| 12 | 4 Bringing records in (A) | Spreadsheet upload | error | Next to the upload area: why the file can't be read (wrong type, too big, password-protected) and how to fix it (e.g. save it as CSV) | Choose another file; go back | none | H-004 | assumption |
| 13 | 4 Bringing records in (A) | Spreadsheet upload | empty | The file opened but has no rows (only headers, or a blank sheet). Says so, and offers to choose another file | Choose another file | EMPTY-STATE | EMPTY-STATE-01, EMPTY-STATE-02, H-011 | assumption |
| 14 | 4 Bringing records in (A) | Column matching | default | Each column from the sheet, with a sample value from it, matched to a field (name, email, phone, shoot date, shoot type). Matches the product can work out are already filled in and can be changed | Change a match; mark a column "don't import"; continue | none (candidate organism, flagged in the journey map) | H-009, H-013, H-005, H-007 | journey stage 4 (no organism for import or column mapping). Fields: assumption; what real sheets contain is unknown |
| 15 | 4 Bringing records in (A) | Column matching | partial | Some columns aren't matched. They're marked "won't be imported" so nothing is guessed silently, and the person can still continue | Match them, or continue without them | none (candidate organism) | H-013, H-004 | assumption |
| 16 | 4 Bringing records in (A) | Column matching | error / disabled | No column is matched to the client's name (the one field assumed required). Continue is disabled, with the reason shown next to it | Match a name column; go back | none (candidate organism) | H-004, H-008 (disabled text exempt, reason text is not) | assumption (which fields are required is undecided) |
| 17 | 4 Bringing records in (A, C) | Review rows before import | default (nothing selected) | Table of rows about to be imported, upcoming jobs first, with totals ("142 clients, 9 upcoming jobs"). One primary button for the page ("Import 142 clients"). No bulk actions yet | Read rows, select rows, edit a row, import, go back to matching | BULK-ACTION-TABLE | BULK-ACTION-TABLE-01, H-010, H-013 | journey stage 4 (opportunity: start with what's next; review rows before saving); BULK-ACTION-TABLE |
| 18 | 4 Bringing records in (A, C) | Review rows before import | some selected | Action bar with "3 selected", one primary bulk action ("Leave out of import") and a "More" menu | Leave rows out, mark as duplicates (assumption), clear selection | BULK-ACTION-TABLE | BULK-ACTION-TABLE-02, BULK-ACTION-TABLE-05, H-003 (exception: nothing is saved yet) | BULK-ACTION-TABLE |
| 19 | 4 Bringing records in (A, C) | Review rows before import | all selected | Scope message: "All 25 on this page" with "Select all 142 rows" | Act on all, or narrow the selection | BULK-ACTION-TABLE | BULK-ACTION-TABLE-03 | BULK-ACTION-TABLE |
| 20 | 4 Bringing records in (A, C) | Review rows before import | partial (rows with problems) | Rows with problems (no name, a date that can't be read, a likely duplicate) are marked in the row with what to fix. A count and a filter "Rows with problems" above the table | Fix in place, leave out, or import the rest | BULK-ACTION-TABLE, FILTER-BAR (over about 20 rows) | H-004, FILTER-BAR-02, FILTER-BAR-04 | assumption (what problems real data has is unknown) |
| 21 | 4 Bringing records in (A, C) | Review rows before import | empty (filter matches nothing) | "No rows with problems" with Clear filter | Clear the filter | FILTER-BAR, EMPTY-STATE | FILTER-BAR-05, EMPTY-STATE-01, EMPTY-STATE-02, H-011 | FILTER-BAR |
| 22 | 4 Bringing records in (A, C) | Review rows before import | loading (import running) | Progress ("Importing 87 of 142"), import and bulk actions disabled | Wait; leave the screen (assumption: import carries on) | BULK-ACTION-TABLE (Action running) | H-002, H-014 | BULK-ACTION-TABLE; carrying on in the background: assumption |
| 23 | 4 Bringing records in (A, C) | Review rows before import | success | "142 clients and 9 upcoming jobs imported", Undo, and one next step: see your upcoming jobs | Go to upcoming jobs; undo the import | none | H-003, H-010, H-015 | journey stage 4 → 6 handoff; wording: assumption |
| 24 | 4 Bringing records in (A, C) | Review rows before import | error (partial failure) | Which rows didn't import and why; those rows stay listed and selected for fixing. The rest are in | Fix and retry the failed rows; leave them out | BULK-ACTION-TABLE (Partial failure; Don't clear selection after a failed action) | H-004, H-012 | BULK-ACTION-TABLE |
| 25 | 4 Bringing records in (A, C) | Review rows before import | error (whole import failed) | Nothing imported; says why (e.g. connection lost) and that the matching and edits are kept | Retry | none | H-004, H-012 | assumption |
| 26 | 4 Bringing records in (A, C) | Review rows / client list | destructive: undo the import | Confirmation naming the count ("Remove 142 imported clients"), then an Undo toast | Confirm or cancel; undo | BULK-ACTION-TABLE (AlertDialog + Toast) | BULK-ACTION-TABLE-04, H-003 | BULK-ACTION-TABLE |
| 27 | 4 Bringing records in (B) | Add by hand | default | Short form for one client and their next job, labelled fields, only name required (assumption). Aimed at the next few jobs, not the whole history | Save; save and add another | none (composed from Radix) | H-005, H-009, H-010, H-006 | journey stage 4 path B (opportunity: fast manual path). **Path B has no research** |
| 28 | 4 Bringing records in (B) | Add by hand | error | Message under the field (e.g. a date that can't be read), typed input kept | Fix and save | none | H-004, H-012 | assumption |
| 29 | 4 Bringing records in (B) | Add by hand | loading | Save button disabled with a label while saving | Wait | none | H-002 | assumption |
| 30 | 4 Bringing records in (B) | Add by hand | success | The client appears in the list; a short confirmation; one next step (add another, or done) | Add another; go to the list | none | H-010 | assumption |
| 31 | 4 Bringing records in (B) | Add by hand | leaving with unsaved input | Typed input is kept as a draft, or the person is asked before it's thrown away | Keep editing; discard | none | H-012, H-003 | assumption |
| 32 | 4 Bringing records in (C) | Import from another tool | default | Pick the old tool from a list (or "Other"), with steps for exporting from it, then upload the export | Pick a tool; upload; switch to the spreadsheet path | none (part of the import candidate organism) | H-013, H-005, H-010 | journey stage 4 path C; persona greg-studio-owner (one poll comment). Which tools: unknown |
| 33 | 4 Bringing records in (C) | Import from another tool | loading | Progress while the export is read | Wait; cancel | none | H-002 | assumption |
| 34 | 4 Bringing records in (C) | Import from another tool | error | The export isn't recognised or the tool isn't supported: says so plainly and offers the spreadsheet path instead | Try another file; use spreadsheet import | none | H-004 | assumption |
| 35 | 4 Bringing records in (C) | Import from another tool | partial | What will come across (clients, jobs) and what won't (e.g. contracts, invoices, gallery links), before anything is saved. Then the review table (rows 17-26) | Continue; go back | none | H-013, H-004 | assumption (research only says stored records keep people on old tools) |
| 36 | 5 Connecting tools | Connections | default | A short list of tools to connect (a gallery tool such as Pixieset, email, calendar), each with what connecting does, and Skip | Connect one; skip | none (composed from Radix) | H-010 (one primary per card, if the organism allows), H-006, H-013 | journey stage 5 (gallery-tool gap is in research; email and calendar: assumption) |
| 37 | 5 Connecting tools | Connections | loading | The tool's card shows it's connecting (including the trip to the other service's sign-in and back) | Wait; cancel | none | H-002 | assumption |
| 38 | 5 Connecting tools | Connections | success | Card shows "Connected" and what will happen now (e.g. new clients sent to the gallery tool) | Disconnect (confirmed, names the tool and the effect) | none | H-003 | assumption |
| 39 | 5 Connecting tools | Connections | error | On the card: the connection failed, or the person declined access on the other service. Says which, and how to retry | Retry; skip | none | H-004 | assumption |
| 40 | 5 Connecting tools | Connections | no permission | In a studio account, a team member who can't connect tools sees who can (the owner) | Ask the owner (assumption) | EMPTY-STATE (No access: say who can grant it) | EMPTY-STATE-01 | assumption (studios and teams have no research; Greg's team is invented) |
| 41 | 5 Connecting tools | Connections | disabled (not supported) | The person's tool isn't on the list: says it isn't supported yet, without a dead button | Go on without it | none | H-004, H-008 | assumption |
| 42 | 6 First real job | Clients and upcoming jobs | default | Upcoming jobs first, the next one most prominent, with one primary action to open it (hands off to stage 1 of inquiry-to-delivery). Phone-first layout | Open the next job; reply to an inquiry; add a client | none (list), FILTER-BAR when over about 20 clients | H-010, H-013, H-006 | journey stage 6 (**assumption only**: no research on when people first feel value) |
| 43 | 6 First real job | Clients and upcoming jobs | loading | Skeleton, not the empty state | Wait | EMPTY-STATE (Don't) | H-002 | EMPTY-STATE |
| 44 | 6 First real job | Clients and upcoming jobs | empty (clients but no upcoming jobs) | Says there are clients but no upcoming jobs, and offers to add the next job | Add a job | EMPTY-STATE | EMPTY-STATE-01, EMPTY-STATE-02, H-011 | assumption |
| 45 | 6 First real job | Clients and upcoming jobs | empty (filters match nothing) | "No clients match these filters" with Clear filters; chips stay visible | Clear filters; remove one chip | FILTER-BAR, EMPTY-STATE | FILTER-BAR-02, FILTER-BAR-03, FILTER-BAR-05, EMPTY-STATE-01 | FILTER-BAR |
| 46 | 6 First real job | Clients and upcoming jobs | error | The list didn't load: plain message and retry where the list would be | Retry | none | H-004 | assumption |
| 47 | 7 Stick or drift | Setup progress | partial | Setup half done (e.g. clients in, no connections). Progress is shown, the product is already usable, and the one next useful step is offered | Do the next step; carry on using the product | none (candidate organism: setup progress) | H-002, H-010, H-013 | journey stage 7 opportunity (**assumption only**: no research on abandonment) |
| 48 | 7 Stick or drift | Setup progress | interrupted import | Coming back after leaving mid-matching or mid-review: the draft import is kept, with "Pick up where you left off" or discard | Resume; discard (confirmed, names what's lost) | none | H-012, H-003, H-013 | assumption |
| 49 | 7 Stick or drift | Setup progress | default (not started) | After skipping setup: a small, dismissible reminder of the three ways to bring clients in | Start setup; dismiss | none | H-010, H-013 | assumption |
| 50 | 7 Stick or drift | Setup progress | success | Setup complete: the progress area goes away after one short confirmation (one rare emphasis allowed, still reduced-motion safe) | Carry on | none | H-015 (exception: --duration-5 on finishing onboarding), H-014 | assumption |
| 51 | 7 Stick or drift | Setup progress | dismissed | The person hid the progress area; it can be found again (e.g. in settings) | Reopen it later | none | H-013 | assumption |
| 52 | 7 Stick or drift | Setup progress | loading | Progress area keeps its space while it loads, no jump | Wait | none | H-002 | assumption |
| 53 | all | Every screen | hover | Radix hover styles on buttons, rows and cards. Nothing important appears only on hover, since setup may happen on a phone | Same as default | all | H-006, H-008 | config `require_states`; phone use: research (63.8% do client work on the phone, not setup specifically) |
| 54 | all | Every screen | focus | Visible focus ring on every control, focus order follows the visual order, dialogs return focus when closed | Do every task by keyboard | all | H-007, H-008 | config `require_states` |
| 55 | all | Every screen | active (pressed) | Pressed feedback on buttons, choices and table rows, within motion tokens | Same as default | all | H-001, H-015, H-014 | config `require_states` |
| 56 | all | Every screen | disabled | Disabled controls stay readable, and the reason is shown next to them (e.g. Continue in row 16, bulk actions in row 22) | Fix what's blocking | all | H-004, H-008, BULK-ACTION-TABLE-01 | config `require_states`; assumption |
| 57 | all | Any setup step | error (connection lost) | Offline message near the action; anything typed, matched or reviewed is kept and retried | Retry when back online | none | H-004, H-012, H-002 | assumption (phone setup on poor signal is a guess) |

**Total: 57 states across 10 screens or areas.**

## Open questions
1. **Required fields.** Which fields must a client have to import (row 16 assumes name only)? This decides how strict column matching and the add-by-hand form are.
2. **What the data looks like.** Rows 12-16, 20 and 35 guess at file types, columns and problems. Real (anonymised) spreadsheets and competitor exports would replace these guesses (journey question 2).
3. **Is path C in scope?** Rows 32-35 are only needed if import from another tool stays in this project (journey question 3). Greg is low priority in the roadmap.
4. **Path B.** Is "next few jobs only, skip the history" right for paper-or-memory starters (rows 8, 27)? No research covers path B (journey question 5).
5. **Phone or desk for import.** Rows 9-10 assume both a phone file picker and a desktop drop area. The brief says phone-first, but importing a spreadsheet is likely a desk task (journey question 6).
6. **Does a long import carry on in the background** if the person leaves the screen (row 22), or must they wait?
7. **Duplicates.** Does import check for duplicates against clients already in the product, or only within the file (rows 18, 20)?
8. **Undo an import** (rows 23, 26): for how long can a whole import be undone, and what happens to jobs edited since?
9. **Connections in week one.** Which are must-haves beyond a gallery tool, and what does each actually do once connected (rows 36-41, journey question 7)?
10. **Team accounts.** Does setup need roles at all (row 40)? There's no research on studios, and Greg's team is invented.
11. **What "done" means for setup** (rows 47-51): which steps count, and is "first real job opened" the finish line (journey question 4)?
12. **Start-point chooser** (row 6): ask where clients live now, or go straight to import with manual add as the fallback? The three-way choice comes from research shares, not from how people describe themselves.
13. **Candidate organisms.** Column matching, the start-point chooser and setup progress have no organism. Should any become one after Exploration?
