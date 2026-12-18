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
