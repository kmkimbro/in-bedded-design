---
id: H-016
title: Concepts are interesting, not what we already know
category: concept
severity: blocking
applies_to: [concepts]
check_by: walkthrough
status: active
starter: false
source: "Kellee (design lead), 2026-12-21: anytime you come up with an idea in exploration it needs to be interesting, don't try to design what you know. Concept vs. iteration from her lecture, core/training/innovation.md"
---

# Concepts are interesting, not what we already know

## Rule
In Exploration, every concept questions an assumption about the problem, so that none of them is the obvious answer, and `concepts/README.md` names the obvious answer that the concepts are deliberately not. The concepts are different mechanisms, not iterations of one idea: a concept is a new idea solving the same problem; an iteration is the same idea with a small adjustment (`core/training/innovation.md`).

## How to check
1. Read `concepts/README.md` and every `concepts/<letter>.md`.
2. Find the **obvious answer**: what a team would ship from the problem title alone, using patterns everyone already knows (an inbox, a badge, a filter, a settings page, a dashboard, a wizard). `concepts/README.md` must name it under "The obvious answer". If it doesn't, the check fails.
3. For each concept, compare its bet with the obvious answer. It fails if it is the obvious answer, or the obvious answer with a different layout, look or placement.
4. For each concept, name the assumption it questions: who does the step, where it happens, when it happens, what triggers it, or whether the step needs to exist at all. Borrowing a model from another field also counts. If you can't name an assumption, it fails.
5. Surprise test: cover the concept's name and read only the problem. If you would have guessed this concept, it fails.
6. Iteration test: write each concept's mechanism in one line, leaving out layout, naming, metaphor and visuals. If two concepts get the same line, the second one fails as an iteration.

## Pass
Problem: "Workbench messages get missed." The obvious answer, named in the README, is an unread badge and a messages inbox. Concept A sends the question to whoever is standing at that machine, on their phone, instead of to the account. Concept B makes the MP never need to read the message: the job pauses itself and shows the one decision needed on the kanban card. Concept C replaces typing with a voice note or a photo from the shop floor. Each one questions who, where or whether.

## Fail
The same problem, with Concept A an inbox page, Concept B an inbox in a side drawer, and Concept C unread badges with email digests. All three are the obvious answer in different places. Also a fail: a README with no "obvious answer" named. Also a fail, by the iteration test: three return concepts called "Return diary", "Parcel passport" and "Hand-off card", when all three are, underneath, a screen that summarises the return's status. Their mechanisms are the same line. The lecture's set passes: a wizard, a QR code you scan at drop-off, and an assistant you ask.

## Exceptions
The obvious answer may be built as an extra **baseline** concept, labelled "baseline", to test the others against. It doesn't count toward `pipeline.exploration.concepts`. In production work, or in Refinement, a familiar pattern is often the right call, so this rule only applies to Exploration.
