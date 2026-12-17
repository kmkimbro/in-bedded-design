---
name: roadmap
description: Run the roadmap planner, sweep recent Granola calls, Slack conversations and Linear tickets, and suggest roadmap items with evidence, plus updates to the user vault. Optionally posts the summary to Slack. Use when the user types /roadmap, asks what design should work on next, or on a schedule.
argument-hint: "[days | since YYYY-MM-DD] [#slack-channel ...] [topic]"
---

# Roadmap

1. Read `design-system.config.yaml`. Work out the window from `$ARGUMENTS` (default: since the last file in `roadmap/`, or 14 days) and any Slack channels or topic given.
2. Start the **roadmap-planner** subagent with the window, channels, topic and config path. It writes `roadmap/YYYY-MM-DD.md`.
3. Tell the person, briefly: the top items (one line each, with confidence), anything already tracked that got new evidence, and how many vault updates it suggests.
4. Offer, in one line each:
   - "Start Discovery on #1?" → `/discovery <problem>` (a new project, which then runs on its own)
   - "Apply the vault updates?" → for each one they approve, use `add-research`, `add-persona` or `add-journey`
5. If `pipeline.notify.slack_channel` is set and a Slack connector is available, post a short summary (top items and the file path) there. Never post anywhere else, and never create tickets without the person saying so.

## Running it on a schedule
To have this run by itself, schedule it with Claude Code (for example a weekly routine or a cron job running `claude -p "/roadmap"` in this repo). The summary then arrives in the Slack channel above.
