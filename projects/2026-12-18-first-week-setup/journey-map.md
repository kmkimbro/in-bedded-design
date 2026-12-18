---
name: First-week setup and import
type: journey
last_reviewed: 2026-12-18
starter: false
confidence: single-source
personas: [dana-reyes-solo-photographer, maya-newcomer-photographer, greg-studio-owner]
organisms: [empty-state, bulk-action-table]
---

# First-week setup and import

From "I should get proper software" to a photographer who runs their next real job in the product, or quietly goes back to the spreadsheet. This sits **before stage 1 (Inquiry) of `core/vault/journeys/inquiry-to-delivery.md`**, which has no stage for it.

**This is secondary research only.** Granola, Slack and Linear were not available, so no customer calls, support threads or product data were used. Every source below is a published study, an informal poll or a photographer's blog, synthesised in `core/vault/research/2026-12-18-*.md`. Most figures come from software vendors (ShootProof/Zenfolio, HoneyBook). The setup pain itself rests on one informal poll (SLR Lounge, 173 responses) and personal accounts, so `confidence` is `single-source`. Feelings are estimates from the pain points, not measured. The "Thinking" column is paraphrase, not quotes; the only quote used is quoted in the research file it comes from.

Branches by starting point (shares from `research/2026-12-18-most-photographers-run-the-business-alone-without-software.md`, S1; S2 reports the spreadsheet and paper figures the other way round):
- **A. Spreadsheet** (about 31%): Dana's likely path
- **B. Paper or memory** (about 29%): Maya's likely path
- **C. Another tool** (a minority: 21.9% use a CRM or booking system): Greg's path

## Trigger
Something makes the photographer decide to try client software. **What that is has no research behind it (assumption).** Candidates from the vault: losing track of who is waiting on a reply (Dana, sourced to the booking study), or frustration with the current tool (Greg). For switchers, the research only shows what keeps them from switching (stored records), not what makes them start.

## Stages

| # | Stage | Doing | Thinking | Feeling | Pain points | Opportunities | Organisms | Source |
|---|---|---|---|---|---|---|---|---|
| 1 | Running it by hand | Tracks clients and jobs in a spreadsheet (A), on paper or in their head (B), or in another tool (C). Works alone | It mostly lives in my head, and that's getting risky (paraphrase) | -1 | 45% use no business software; over 60% work alone. One photographer: "our business basically lived inside my brain" before client software. What tips them into looking: unknown | Meet them where they start (a spreadsheet, a blank page, an old tool), not where a competitor's user starts | | research/2026-12-18-most-photographers-run-the-business-alone-without-software.md; research/2026-12-18-client-software-is-slow-to-set-up-and-doesnt-connect.md (S10 quote). Trigger: assumption |
| 2 | Choosing and signing up | Compares tools, signs up for a trial or plan, likely on the phone | Is this worth the money and the effort? (paraphrase) | 0 | Price is one of the complaints about client software. For Maya, monthly cost is the barrier (assumption). Device used to sign up: unknown | Show what setup will take before sign-up (pricing itself is out of scope in the brief) | | research/2026-12-18-client-software-is-slow-to-set-up-and-doesnt-connect.md; persona maya-newcomer-photographer.md (cost barrier is assumption); phone use from research/2026-12-18-booking-back-and-forth-is-the-biggest-challenge.md (63.8%) |
| 3 | First look: the empty product | Lands in an empty client list, dashboard or setup checklist | Where do I even start? (paraphrase) | -1 | ⚑ problem. Getting started felt daunting (17hats user); slow to set up (Sprout Studio user) | First-use empty state with one clear next step: add or import your clients and next jobs (EMPTY-STATE-01, EMPTY-STATE-02) | empty-state (starter: true) | research/2026-12-18-client-software-is-slow-to-set-up-and-doesnt-connect.md (informal poll, single source) |
| 4 | Bringing records in | A: uploads or copies the spreadsheet. B: types clients and jobs in by hand, or starts fresh. C: exports from the old tool and tries to import | Do I really have to retype all of this? Will it come across right? (paraphrase) | -2 | ⚑ problem. Years of stored client records keep people on their old tool (17hats user). What the spreadsheets, notes and exports actually contain: unknown. Whether paper users retype or start fresh: unknown | Import that starts with what's next (upcoming jobs) rather than everything; review imported rows before saving; a fast manual path for B | bulk-action-table (starter: true) for reviewing imported rows; no organism for import or column mapping (candidate organism) | research/2026-12-18-client-software-is-slow-to-set-up-and-doesnt-connect.md; research/2026-12-18-most-photographers-run-the-business-alone-without-software.md (starting-point shares); persona greg-studio-owner.md. Shape of the data and the B path: assumption |
| 5 | Connecting the tools they keep | Links email, calendar and the gallery tool they already use | Will this talk to Pixieset, or am I typing everything twice? (paraphrase) | -1 | ⚑ problem. Products that don't connect (Pixieset users); 51.1% already copy client details into gallery software by hand. Which connections people expect in week one: unknown | Connect to the gallery tool rather than replace it (the finding's own implication) | | research/2026-12-18-client-software-is-slow-to-set-up-and-doesnt-connect.md; research/2026-12-18-gallery-delivery-is-still-done-by-hand.md; persona dana-reyes-solo-photographer.md (needs: connects to her gallery tool) |
| 6 | First real job in the product | Handles the next inquiry or upcoming booking from the product, mostly on the phone | Is this actually faster than my old way? (paraphrase) | +1 | Whether this is the moment people feel value: unknown. Reply speed matters (44.5% race to answer before a competitor), which is why the next inquiry may be the test | Make the first real job the goal of setup, handing off to stage 1 of inquiry-to-delivery | | assumption (context only from research/2026-12-18-booking-back-and-forth-is-the-biggest-challenge.md) |
| 7 | Rest of the first week: stick or drift | Keeps using it for new jobs, or slips back to the spreadsheet, paper or old tool | Assumption only: nothing in research covers this | 0 | ⚑ problem. Dana "tried a CRM once and quit during setup" is marked (assumption). No research on why people abandon a CRM, or how many do | Show progress and the next useful thing to do; make half-finished setup still useful | | assumption (persona dana-reyes-solo-photographer.md marks it assumption; inquiry-to-delivery.md Gaps) |

## Pain points
- Stage 3: getting started feels daunting and slow (source: research/2026-12-18-client-software-is-slow-to-set-up-and-doesnt-connect.md, informal poll)
- Stage 4: stored records make switching hard (source: same file, one 17hats user). For spreadsheet and paper starters, nothing describes the import pain directly (assumption)
- Stage 5: tools don't connect, and client details already get retyped into gallery tools (source: same file; research/2026-12-18-gallery-delivery-is-still-done-by-hand.md)
- Stage 7: quitting during setup (assumption)

## Where the problem sits
The brief's problem ("setting up feels daunting, and switchers can't easily bring their records, so they don't start or quit during setup") spans **stages 3, 4, 5 and 7**. Stages 3 to 5 have some secondary evidence for the pain. Stage 7, the outcome the brief most cares about (quitting), has none.

## Outcome
The photographer has their real clients and next jobs in one place, has run at least one real job through the product, and keeps using it after the first week. (The "first session" success bar in the brief is an assumption, with no baseline.)

## Gaps
- **Stage 6 (First real job) is assumption only.** No research on when photographers first feel that software pays off.
- **Stage 7 (Stick or drift) is assumption only.** No research on abandonment during setup, its rate or its reasons. The brief's main claim depends on it.
- Stage 1: the trigger for trying software has no research.
- Stage 2: device used for sign-up and setup is unknown; the 63.8% phone figure is about client work, not setup.
- Stage 4: what the data looks like (spreadsheet columns, paper notes, competitor exports) is unknown. The paper-or-memory path (B) has no research at all.
- Stage 5: which connections matter in week one is unknown beyond the gallery tool.
- Greg's path (C) rests on one poll comment; most of Greg's persona is assumption, and there's nothing on studios or commercial photographers.
- The spreadsheet (31%) and paper (29%) shares are reported the other way round by S2; the primary report needs checking.
- All feelings are estimates.
- Granola, Slack and Linear were not available: no first-party evidence was searched.

## Questions (most important first)
1. Stage 7: do you have anything first-party on people quitting during setup (trial data, support tickets, cancellation reasons, calls)? Nothing in research covers it, and the brief's main claim rests on it.
2. Stage 4: what do the starting records actually look like? A few real (anonymised) spreadsheets, and which tools switchers export from, would decide how import works. Nothing in research describes the data.
3. Stage 4: should import from another tool (Greg, path C) be in scope for this project, or focus on spreadsheet and paper starters (Dana, Maya), who are most of the market?
4. Stage 6: what counts as "first value": the next upcoming job entered, the next inquiry replied to, or something else? The brief's success bar ("in the first session") is an assumption.
5. Stage 4: for paper-or-memory starters (path B), is it fine to start with only upcoming jobs and skip the history? No research covers this path.
6. Stages 2 to 4: does setup and import happen on the phone or at a desk? The brief says phone-first, but the only phone figure is about client work, not setup.
7. Stage 5: which connections are must-haves in week one (a gallery tool such as Pixieset, email, calendar)? Only the gallery-tool gap is in the research.

## Contradictions and tensions with the vault
- No direct contradictions with `inquiry-to-delivery.md` or the research. This map fills the gap the roadmap noted ("the journey has no stage before Inquiry"); consider adding it there as stage 0 once approved.
- Tension with the brief: "phone-first" is a constraint, but importing a spreadsheet or an export from another tool is likely a desktop task (assumption). It needs an answer (question 6).
- Tension with the brief: Greg is listed as a persona, but the roadmap (vault update 8) suggests keeping him low priority until there is research.
- Maya's needs (a free plan, templates) and cost barrier are all assumptions, and pricing is out of scope, so she shapes stage 2 only lightly here.
