---
name: test
description: The Test phase of a design project, the human touch. Writes the test plan, turns on click tracking, gives the person links to test the picked concepts on their own or with someone, and logs sessions from notes, transcripts or Granola meetings. Use when the user types /test, wants to log a test session ("/test add ..."), or when the PM starts Test after concepts are picked.
argument-hint: "[project-slug] [add <notes, transcript path or Granola meeting>]"
---

# Test

Goal: real people try the picked concepts, and every session is captured in a form Refinement can use.

## 1. Load
Find the project as the `pm` skill does. Read `project.md`, `concepts/`, `journey-map.md` and `decisions.md`. Set `phase: test`.

## 2. Set up (once)
Skip anything already done.
1. **Test plan**: write `tests/plan.md` from the `test-plan.md` template. Tasks come from the journey map's stages and each concept's bet, written as goals. Use the same tasks for every concept.
2. **Click tracking**: if `pipeline.test.track_clicks` is true, start the **test-kit** subagent with the project folder. It adds lightweight click tracking to the picked concepts in the sandbox and reports how to export the data.
3. **Links**: make sure the sandbox's dev server is running (or tell the person how to start it), and list a link per picked concept.
4. Tell the person, briefly: the links, the tasks, and how to log a session (`/test add` with notes, a transcript, or the name of a Granola meeting). Then hand back to `pm`: it's now waiting on sessions.

## 3. Log a session (`/test add …`)
1. Get the material: typed notes, a transcript file, a Granola meeting (find it with the Granola connector), and click data from the test kit if there is any.
2. Fill `tests/sessions/YYYY-MM-DD-<n>.md` from the `test-session.md` template. No participant names: use a role or persona. Separate what happened (observations, quotes, task results) from what it might mean.
3. Save the click export next to it in `tests/clicks/` and link it in the session's `clicks` field.
4. Say how many sessions are logged out of `pipeline.test.min_sessions`, and hand back to `pm`. When there are enough, Refinement starts on its own.
