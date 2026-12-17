---
name: add-journey
description: Add or update a user journey map or workflow (the stages or steps a persona goes through to get a job done) in the CORE's user vault, with a source for every stage. Use when the user wants to enter or change a journey or workflow.
---

# Add Journey

1. Ask the user to paste or describe the journey or workflow (they may copy it from Figma or Journey Map Studio).
2. Decide the `type`:
   - **journey**: stages with what the person is doing, thinking and feeling (-2 to +2), pain points and opportunities. Fill the **Stages** table.
   - **workflow**: numbered steps in order, with decisions marked **Decision:**. Fill **Steps**.
3. Map it onto `core.templates/journey.md`. Ask only about missing fields.
4. **Provenance.** Every stage row gets a Source, and every step ends with `(source: …)` or `(assumption)`. List stages or steps with no research behind them under **Gaps**. Set `confidence` to match.
5. Link it to:
   - the personas who do it (`core.personas`, by file name)
   - the organisms used along the way (`core.organisms`, by file name), where known
6. Save to `core.journeys/<kebab-name>.md` with `last_reviewed` set to today.
7. Add this journey to each linked persona's `journeys` list and **Key journeys** section if it isn't there already.
8. Run `node scripts/check-core.mjs` and fix any errors it reports for these files.
