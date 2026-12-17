---
name: add-research
description: Turn a customer call from Granola, or an insight from the user, into a synthesised research finding tagged to personas and journeys, with its source. Use when an important finding should be kept in the user vault.
---

# Add Research

Raw calls stay in Granola. Only **synthesised findings** worth keeping go in `core.research`.

1. Get the source: a Granola meeting (search for it with the Granola connector) or something the user tells you.
2. Draft the finding with `core.templates/research-finding.md`:
   - one clear finding per file, written as a statement
   - `sources`: at least one, such as `'Granola: "<meeting title>", YYYY-MM-DD'`. A finding with no source isn't a finding.
   - the evidence: a short quote or paraphrase per source
   - tags: the personas and journeys it relates to (by file name)
   - confidence: `single-source`, `several-sources` or `validated`
3. Before saving, check whether an existing finding already says the same thing. If so, add this as more evidence there instead of creating a duplicate, and raise its confidence.
4. **Contradiction check:** if the finding conflicts with a persona or journey, tell the user. The vault may be out of date.
5. **Upgrade assumptions:** if a persona claim or journey stage marked `(assumption)` is backed by this finding, offer to change it to `(source: research/<file>)`.
6. Show the draft to the user, then save to `core.research/YYYY-MM-DD-short-name.md` and run `node scripts/check-core.mjs`.
