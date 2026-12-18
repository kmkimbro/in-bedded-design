# Decision log: First-week setup for photographers

Every phase adds to this. It feeds the PR description, and it stops old arguments coming back.
Newest at the bottom. One entry per decision.

## 2026-12-18 · Discovery · Start with roadmap item #1
- **Decided:** frame the project as first-week setup and import, from roadmap item #1.
- **Why:** it's the market's starting point (45% use no business software) and ranked first in the sweep (`roadmap/2026-12-18.md`).
- **Rejected:** item #2, gallery delivery: clearer measured cost, but it only helps people already set up. Kept for a later project.
- **By:** agent (main session, on Kellee's /discovery with no argument) · **Confidence:** medium

## 2026-12-18 · Discovery · No ticket
- **Decided:** no Linear ticket for now.
- **Why:** this is a test company, and the Linear connector isn't available in this session.
- **Rejected:** creating a ticket in the real Linear workspace.
- **By:** agent · **Confidence:** high

## 2026-12-18 · Discovery · Three starting paths, before Inquiry
- **Decided:** map first-week setup as a new journey before stage 1 of inquiry-to-delivery, with three paths by starting point: a spreadsheet (Dana), paper or memory (Maya), another tool (Greg).
- **Why:** the research splits the market this way: 45% use no software, about 30% spreadsheets, about 30% paper or memory, 21.9% a CRM (`core/vault/research/2026-12-18-most-photographers-run-the-business-alone-without-software.md`).
- **Rejected:** one generic onboarding flow, because import differs for each starting point.
- **By:** agent (journey-mapper) · **Confidence:** medium

## 2026-12-18 · Discovery · Sandbox from the test company branch, not main
- **Decided:** the sandbox branch `design/2026-12-18-first-week-setup` starts from `design/2026-12-17-canopy-test-company`.
- **Why:** main doesn't have the test company's vault. There's no product app in the repo, so Exploration will need a small Radix Themes app in the sandbox.
- **By:** agent (sandbox-builder) · **Confidence:** high

## 2026-12-18 · Discovery · Candidate organisms
- **Decided:** flag column matching, the start-point chooser, setup progress, the connections list and the add-by-hand form as candidate organisms. Reuse EMPTY-STATE, BULK-ACTION-TABLE and FILTER-BAR (all `starter: true`).
- **Why:** nothing in the UX library covers import or setup.
- **By:** agent (journey-mapper, states-writer) · **Confidence:** medium

## 2026-12-18 · Discovery · No stop for journey approval
- **Decided:** the journey-approved gate is removed from `pipeline.gates`, so Discovery moves straight into Exploration. Open questions in the journey map are carried forward.
- **Why:** Kellee: the agent should only check with her when it needs to; otherwise it moves to the next phase on its own.
- **By:** Kellee · **Confidence:** high

## 2026-12-18 · Exploration · Three directions built
- **Decided:** build A "Next job first", B "Drop in your spreadsheet" and C "Set up from your inbox". Each is a different bet: remove the import (A), import a file with review (B), find clients automatically (C). No direction was dropped.
- **Why:** they cover the three starting points in the journey map (paper or memory, a spreadsheet, email and a gallery tool). The critic confirmed they are genuinely different (`concepts/critique.md`).
- **By:** agent (explore) · **Confidence:** medium

## 2026-12-18 · Exploration · Critic round
- **Decided:** B was sent back once (phone layout, resume an interrupted import, messy test sheet, Undo toast time, soft bulk action). A and C got small fixes (add another job, import preview, placeholder labels; noisy inbox, a real no-connect path, named toast duration).
- **Why:** `pipeline.exploration.critic_rounds: 1`. The critic rated A strongest.
- **By:** agent (critic) · **Confidence:** medium

## 2026-12-18 · Exploration · Rules bent on purpose
- **H-010:** C gives each connection card its own soft Connect beside the page's one solid button, relying on a card exception no organism grants yet.
- **BULK-ACTION-TABLE (structure, one primary in the action bar):** B and C make the bulk action soft so the page keeps one solid primary. BULK-ACTION-TABLE-05 still passes.
- **H-006:** all concepts keep primary buttons at size 3 (about 36 px), under the 44 px mobile pass line. Size 4 is about 43 px at 90% scaling. Left for Refinement.
- **Token gap (always-on rule 1, durations):** B (`UNDO_TOAST_MS`, 10 s) and C (`UNDO_TOAST_DURATION_MS`, 8 s) hold the Undo toast open with a named constant. The CORE has no token for how long a message stays up. B also uses a 767 px container query because Radix exposes no breakpoint variable. Both labelled NOT IN SYSTEM.
- **Theme appearance:** the prototype shell is pinned to light mode (config says inherit), so dark-mode contrast hasn't been checked.
- **By:** agent (builders) · **Confidence:** medium

## 2026-12-18 · Exploration · Audit
- **Decided:** all three concepts FAIL at exploration on H-007 (focus lost after dialogs and bulk actions) and H-008 (contrast). Present them for testing anyway, with the failures listed in each concept file, and fix them in Refinement on the picked concept.
- **Why:** these are fixable in code and don't change what each concept is testing. The solid-button contrast (white on tomato-9, 3.87:1) comes from the theme and needs Kellee's call.
- **By:** agent · **Confidence:** medium
