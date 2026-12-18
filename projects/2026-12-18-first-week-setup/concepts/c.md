---
concept: c
name: Set up from your inbox
direction: Typing is the problem. Clients are already in email and the gallery tool, so connect those, build the client list from what's found, and let the photographer confirm.
route: "#/c"
status: draft
---

# Concept C: Set up from your inbox

## The bet
The pain isn't choosing a start point or mapping columns. It's typing. Dana's clients already exist in her email and her gallery tool, so the product should find them and she should only confirm. A and B still ask her to type or upload something; C asks her to connect two things and say "yes, that's right". Testing tells us whether people trust an app that reads their inbox, and whether the guesses are good enough to confirm instead of fix.

## How it works
Prototype: `src/concepts/c/` in the sandbox, route `#/c`. A "Show state" control, labelled "Prototype only", jumps to every state below. A second prototype-only control, **Test inbox**, switches between the tidy set (14 people, 10 right) and a **noisy set** (22 people): the tidy 14 plus a print lab whose order date reads as a booking, an album supplier, a lens-rental "booking", a photography newsletter, a venue newsletter that duplicates Priya & Sam's wedding, "Hannah L." from Hannah Lee's personal address (not joined), a past client with no future job, and an Instagram notification with only a username. Some noise is flagged "Check this"; four are deliberately marked "Looks right", because a real scanner will miss some. The scan counts, review, confirm and client list all follow the chosen set. The noise is invented: there's no research on what photographers' inboxes contain.

- **Stage 3, first look (empty product):** EMPTY-STATE first use. "No clients yet" says why (new account) and gives one next step, "Find my clients", with "We only read; we never send anything" under it (EMPTY-STATE-01, -02, -03, H-011). Loading is a skeleton, not the empty state (EMPTY-STATE Don't, H-002). A load error says what happened and offers Try again (H-004).
- **Stage 5 (done first here), connect:** "Where are your clients now?" A read-only promise sits above the list. One card per place (Email: Gmail or Outlook; Gallery tool: Pixieset or ShootProof). Each card says why we want it, **what we read** and **what we never do**, before anything is connected. Connect opens the other service's consent screen (mocked in a dialog labelled prototype-only), so both outcomes can be clicked:
  - allowed: the card shows "Connected to Gmail" and a Disconnect button that confirms, names the tool and the effect, then offers Undo (H-003)
  - permission denied: a message on the card says which service refused and how to retry, or to go on with the other one (H-004, states row 39)
  - connecting: the button shows it's working, "Waiting for Google sign-in…", with Cancel (H-002, row 37)
  - unsupported: choosing "Something else" shows which tools work and what to do instead, with no dead button. Instagram messages show as "Not supported yet" with no button (H-004, H-008, row 41)
  - team member without permission: EMPTY-STATE no access, "Only Greg can connect tools", one action, "Ask Greg to connect" (row 40; Greg's team is invented)
  - "How far back to look" (6, 12 or 24 months) gives control over the scope of what's read
  - the page's one solid button, "Find my clients", is disabled until something is connected, with the reason next to it (H-010, H-004). Below it, a card "Rather not connect anything?" with a visible secondary button, **Add clients without connecting** (soft gray, so "Find my clients" stays the one solid primary). The "access not allowed" message on a card points to it too
- **Decline path, add without connecting:** "Paste names from your notes, contacts or a spreadsheet, or type them. One person per line. An email is optional." A labelled TextArea, then, as you type, "We'll add N clients" with each person read back (name, email or "No email yet"), and lines it can't use named with the fix ("line 4 has an email but no name"). One primary, "Add N clients", goes straight to the client list ("Added 4 clients that you added", Undo, no-upcoming-jobs empty state). Without email connected, the stage 7 inquiry switch is replaced with "Your email isn't connected. That's fine: add new clients by hand as they come in, or connect it later." A prototype-only "Fill with an example list" button saves typing on a phone. Show-state items: blank, pasted list, clients added by hand.
- **Stage 4, scan:** a progress bar, a live count of people found, and one status row per source ("Looked at 1,814 of 3,128 emails") (H-002). "Stop and check the N found so far" stays available. If the connection drops, a message says the people already found are kept, with Try again or "Check the 8 found so far" (H-004, H-012). If nothing is found, EMPTY-STATE says why (nothing looked like a booking in that period) and offers "Change where we look".
- **Stage 4, review "who we found" (BULK-ACTION-TABLE):** a table of 14 people: client, where we found them, and the upcoming job we guessed. Each guess shows a confidence badge, **Looks right** or **Check this**, and every "Check this" row says why ("This is her due date, not a booked session"; "Might not be a client: these look like print lab orders"). "Show: All 14 / Needs a check 4" filters the list, with its own empty state when everything is checked. Opening a row shows **where we found this** (the quoted email line or gallery) and pre-filled fields to fix (H-009, H-005); a missing name gives an error under the field and keeps the input (H-004, H-012). Bulk: the count always shows (BULK-ACTION-TABLE-02); actions appear only when something is selected (-01); select-all names its scope, "All 14 people on this list" or "All 4 that need a check" (-03); one bulk action, "Leave out N", with "Mark as checked", "Remove job guesses" and "Clear selection" in More (-05). Leaving people out moves them to a "Left out" list with Put back, plus an Undo toast. Selection survives filtering, and the action bar says when selected rows are hidden (BULK-ACTION-TABLE Do).
- **Stage 4, confirm:** a summary card, "We'll add 14 clients and 8 upcoming jobs. 2 job dates are still guesses and will be marked 'Date to confirm'", and the page's one solid button, "Add 14 clients". While adding, a progress bar shows "Adding 9 of 14" and every action is disabled (BULK-ACTION-TABLE "Action running", H-002). On partial failure, the message names the 2 people who weren't added and why, those rows stay selected, and the choices are "Try 2 again" or "Continue without them" (BULK-ACTION-TABLE "Partial failure", Don't: never clear the selection).
- **Stage 6, client list and next job:** a success message with Undo. Undo opens a confirmation, "Remove 14 clients", then a toast with Undo (BULK-ACTION-TABLE-04, H-003). Below it, **Your next job** (the Alvarez family session, Sun 17 Jan 2027) with the screen's one primary action, "Open this job" (H-010). Then "Coming up", with "Date to confirm" badges on guessed dates, and "Other clients", including Grace, who is waiting on a reply. Opening a job shows client, source, where the date came from and the gallery link, and hands off to stage 1 of inquiry-to-delivery. Also built: loading skeleton, load error, and an EMPTY-STATE for "clients but no upcoming jobs" (rows 43, 44, 46).
- **Stage 7, hint only:** an opt-in switch, "Add new inquiries from Gmail for me to check". It's off by default, for trust.

## Built from
- **Organisms:** BULK-ACTION-TABLE (the review table, action bar, partial failure, undo the whole import) and EMPTY-STATE (first use, no access, scan found nobody, filter empty, no upcoming jobs). Both are `starter: true`.
- **Radix Themes:** Container, Flex, Box, Card, Heading, Text, Link, Button (incl. `loading`), Badge, Callout, Select, SegmentedControl, Table, Checkbox (incl. indeterminate), DropdownMenu, Dialog, AlertDialog, Progress, Spinner, Skeleton, Switch, DataList, Blockquote, Separator, TextField. Radix Icons only.
- **Radix Primitive:** Toast (`radix-ui`) for Undo, as BULK-ACTION-TABLE specifies, styled with tokens in `c.css` and animated with `motion-rise` from `motion.css`. Note: the `radix-ui` package is a dependency of `@radix-ui/themes` and isn't listed in the prototype's `package.json`.
- **Candidate organism (system parts only): "Quick paste list"**: Heading + TextArea + read-back Card list + amber Callout for unusable lines + one Button. Also usable by A's "paper or memory" and B's fallback.
- **Custom CSS (`c.css`, tokens only):** bullet-list spacing, long-email wrapping, the action-bar minimum height, the Toast viewport and toast, and the prototype bar background.
- **NOT IN SYSTEM** (each labelled in the UI with a gray "NOT IN SYSTEM" badge):
  1. **Connections list** (candidate organism): a Card per source with a provider Select, "we read / we never" lists, a status (idle, connecting, connected, denied, unsupported) and one soft action. It would need rules for read-scope disclosure, consent states, and disconnect with undo.
  2. **Scan source status rows** (part of the connections candidate): Card + Spinner or status icon + count text.
  3. **Confidence and evidence on found rows** (candidate organism, "found-record review", an extension of BULK-ACTION-TABLE): a status Badge (Looks right / Check this / Checked by you), a reason line, "Needs a check" filtering, and an evidence quote in the row dialog. It would need rules on when to show a reason, colour use for confidence, and how evidence is quoted without storing message text.
  - Also prototype-only, not product: the mocked consent dialog (stands in for Google's or Pixieset's own screen) and the "Show state" bar.

## Who it's best for
**Dana** (primary). Her inquiries are spread across email, texts and DMs and she loses track of who is waiting (persona; `research/2026-12-18-booking-back-and-forth-is-the-biggest-challenge.md`). She retypes client details into her gallery tool (`research/2026-12-18-gallery-delivery-is-still-done-by-hand.md`, 51.1% do this). She needs quick setup that connects to her gallery tool (`research/2026-12-18-client-software-is-slow-to-set-up-and-doesnt-connect.md`). Her tool mix (Gmail, Pixieset) is an assumption in the persona. Less fit for **Maya** (paper or memory: little in email, no research on path B) and **Greg** (another tool's export is the real source; that's concept B). Journey stages 4 and 5 (`journey-map.md`).

## Risks
- **Trust (untested, the main risk):** nothing in research says whether photographers will let an app read their email. Read scope is stated before connecting, the scope is chosen, the access is read-only, and disconnect is always possible, but whether that's enough is what testing has to answer. Refusing now leads to the gallery tool alone or to "Add clients without connecting", which still fills the list.
- **Guess quality is assumed.** The tidy set is 10 of 14 right. The noisy set (22 people, 8 of them noise, 4 of those wrongly "Looks right") is there so testing can tell "confirm" from "fix", but its mix is invented too. The "Check this" reasons are invented. At 22 rows, review passes about 20, where BULK-ACTION-TABLE suggests FILTER-BAR; not built.
- **Long review on a phone.** 14 rows in three columns is long at 400 px. 100+ people would need FILTER-BAR (over about 20 rows) and probably paging, which isn't built.
- **H-010:** each connection card has its own soft Connect button, alongside the page's solid "Find my clients". It rests on H-010's card exception, which no organism grants yet (there is no connections organism). Logged as a deliberate choice.
- **BULK-ACTION-TABLE-05 / H-010:** the bulk primary "Leave out N" is `variant="soft"`, not solid, so the page keeps one solid primary ("Add 14 clients"). It passes -05 (zero solids in the bar), but people may not read the bulk action as primary.
- **H-003:** "Leave out" is reversible inside a draft (H-003's exception), but Undo is offered anyway.
- **H-006:** row buttons, checkboxes and the Show-state control use size 2 or 1. The Checkbox and the size-1 prototype bar may fall under 24 px; they need measuring.
- **H-008:** confidence and status Badges are soft (step-11 text on a step-3 fill), which tokens.md flags for checking. Radix's built-in pairing still needs a contrast check.
- **H-013:** the reason for a guess shows in the row, but the evidence only shows in the dialog.
- **Toast display time / token gap:** the raw `duration={8000}` is now one named constant, `UNDO_TOAST_DURATION_MS` in `c/index.jsx`, with a comment. It's a display time, not a motion duration, so none of motion.css's `--duration-*` tokens fit. **Token gap**: the CORE has no token for how long a message with Undo stays on screen. Log it in decisions.md and propose a shared value for the CORE (B's toast should use the same one).
- **Scope gaps:** Outlook, ShootProof and the "Instagram not supported" card are assumptions about which connections matter in week one (journey question 7). Instagram is mentioned only because the persona says inquiries arrive by DM.

## Pre-test fixes (critique, 2026-12-18)
1. **Noisy test inbox**: `NOISE`, `FOUND_NOISY` and `INBOXES` in `c/data.js`; "Test inbox" select in the prototype bar (`c/index.jsx`); scan counts take the set's totals (`c/Scan.jsx`).
2. **Decline is a real path**: the link with a toast is replaced by a visible secondary button into `c/AddByHand.jsx` (paste or type, read back, add), and the client list handles clients added by hand (`c/Connect.jsx`, `c/Clients.jsx`).
3. **Raw toast duration**: `UNDO_TOAST_DURATION_MS` (token gap, above).
- Radix Themes only (TextArea, Card, Callout, Badge, Button, Select). No new CSS. No new NOT IN SYSTEM elements. No rule exceptions taken. The "Prototype only" badges mark the test-inbox select and the example-fill button.

## Audit
**FAIL** at exploration stage, 2026-12-18 ([report](../audits/2026-12-18-concept-c.md)). 2 blocking, 4 major, 4 minor failing; 9/10/6 passing; 1 blocking and 1 major can't check.
- H-007 · blocking: focus drops to <body> after Disconnect confirm (Connect.jsx:380-410), after "Leave out N" (Review.jsx:195), and after the mock consent dialog closes.
- H-008 · blocking: solid tomato buttons 3.87:1 (theme-level); soft Badges 4.09-4.27:1, soft Connect 4.36:1, green Callout 4.27:1.
- H-006 · major: row checkboxes 14.4 px (pass on spacing only), primary buttons 36 px, Switch 18 px tall.
- H-012 · major: edits in the row EditDialog are discarded on Escape/Cancel with no warning (Review.jsx:441-537).

The solid-button contrast (3.87:1) comes from the tomato accent and affects all three concepts. It is a theme decision, not a concept fix.
