---
name: add-persona
description: Add or update a user persona in the CORE's user vault using the standard template, with a source for every claim. Use when the user wants to enter a persona (e.g. from Figma) or change one.
---

# Add Persona

1. Ask the user to paste or describe the persona (they may copy it from Figma).
2. Map it onto `core.templates/persona.md`. Ask only about fields that are missing. Leave a field blank rather than invent it.
3. **Provenance.** End every Goal and Frustration with where it came from: `(source: <research file>)`, `(source: Granola "<meeting>", YYYY-MM-DD)`, or `(assumption)`. Ask the user where a claim came from when it isn't clear. If they don't know, mark it `(assumption)`. Never drop the marker.
4. Set `confidence` from the sources: `assumed` (mostly assumptions), `single-source`, `several-sources`, or `validated` (tested with real users).
5. Link the persona to existing journeys in `core.journeys` by file name. If a journey they mention doesn't exist yet, offer to add it with `add-journey`.
6. Save to `core.personas/<kebab-name>.md` with `last_reviewed` set to today, then run `node scripts/check-core.mjs` and fix any errors it reports for this file.
7. When updating, change only what was asked and update `last_reviewed`.
