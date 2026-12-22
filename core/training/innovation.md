---
title: "Unlocking potential: an analogue approach to innovating in software"
author: Kellee
format: lecture
slides: training/innovation
slide_count: 57
used_by: [explore, critic, H-016]
starter: false
---

# Unlocking potential: an analogue approach to innovating in software

Kellee's lecture on how to come up with ideas that are actually new. Exploration follows this process, the critic checks concepts against it, and H-016 enforces the part about concepts versus iterations.

> "Good design is innovative." Dieter Rams

The slides are in the gallery below. This page is the short version agents read.

## When should we innovate?

Ask three questions before you start. Not every problem needs a new idea.

1. How important is this to the user, the business, or the design team?
2. Is the problem straightforward or complicated?
3. Can I solve it with a heuristic evaluation? If yes, fix it against the heuristics and skip the ideation.

## What gets in the way

| Blocker | What to do instead |
|---|---|
| **Too detailed too fast.** Going to high fidelity because it's convenient. | **Move slower.** Taking time to understand the problem helps you remember what you're solving for. |
| **It's scary.** Presenting new ideas feels risky because of fear of rejection. | **It's a conversation.** A new concept is there to start a discussion, not to be right. |
| **Sticking to the design system.** You keep making the same thing because you work in one system. | **Collaborate early.** Understand the components and explore with the dev team early. |
| **Concept vs. iteration.** We mistake an iteration for a concept. | **Know the difference.** An iteration is the same idea with a small adjustment. A concept is a new idea that solves the same problem. |

## How to innovate

**Get off the computer.** Go outside and get messy. Ideas start on paper and sticky notes, not in Figma or code.

1. **Write the problem statement.** What is the problem, and why it's a problem.
   Example: "The returns process is overly complicated and lacks transparency," because of buried instructions, no way to track a return, and too many steps.
2. **Break the problem down** into its pain points: buried instructions; unable to track returns; too many steps.
3. **Write "how might we" questions.** Take the antonym of each pain point (buried → uncovered, can't track → transparent tracking, too many steps → fewer steps) and turn it into a question with an outcome.
   "How might we uncover instructions to make returning items easier?"
   "How might we be more transparent about return status to build trust with our customers?"
   "How might we make returns take fewer steps, so they're faster?"
4. **Ideate.** Put several ideas under every question, including silly ones: an AI assistant, a wizard or tracker, a QR code reader, scratch-offs, a "TurboTax for tracking", a flying squirrel character to make it more fun. Quantity first.
5. **Evaluate the ideas against the journey.** Lay the stages out (comes online, finds return information, logs in, completes steps, returns items, tracks, gets refund) and see where each idea helps.
6. **Build the ideas in context.** Each concept is a different mechanism for the same problem, shown in the real flow: C1 Wizard, C2 QR code, C3 Assistant. Not three layouts of one idea.
7. **Test them with stakeholders and listen** to the feedback.
8. **Present three:** the concept that worked best; the one that worked but sparked less joy, or is the safest and easiest to build; and the one nobody really liked.

## The shape of it

Research and synthesis start in noise and uncertainty, then find patterns and insights. Concepts and prototypes narrow that down. Design is the clean line at the end. Don't jump to the clean line.

## How agents use this

- **Exploration** (`/explore`) runs steps 1 to 6 in writing before building anything, in the concepts README: problem statement, pain points, how might we questions, the idea list for each question (silly ones too), and the evaluation against the journey. Then it picks three ideas that are different *mechanisms*.
- **The critic** sends back any pair of concepts where one is an iteration of the other: the same mechanism with a different layout, name or metaphor.
- **Presenting** (the concepts-picked gate) labels the three as best, safest, and the wild one, rather than A, B, C with no point of view.
