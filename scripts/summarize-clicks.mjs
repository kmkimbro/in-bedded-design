#!/usr/bin/env node
// Summarizes a click-tracker export for test synthesis.
//   node scripts/summarize-clicks.mjs tests/clicks/clicks-2026-12-17.json [--json]
import fs from "node:fs";

const file = process.argv[2];
if (!file) { console.error("Usage: node scripts/summarize-clicks.mjs <export.json> [--json]"); process.exit(2); }
const data = JSON.parse(fs.readFileSync(file, "utf8"));
const events = (data.events || []).slice().sort((a, b) => a.t - b.t);
const clicks = events.filter((e) => e.type === "click");

const byTask = new Map();
let current = null;
for (const e of events) {
  if (e.type === "task") { current = e.task; if (!byTask.has(current)) byTask.set(current, { task: current, start: e.t, end: e.t, clicks: 0, rage: 0, dead: 0, nonInteractive: 0, concepts: new Set() }); continue; }
  const key = e.task ?? current ?? "(no task)";
  if (!byTask.has(key)) byTask.set(key, { task: key, start: e.t, end: e.t, clicks: 0, rage: 0, dead: 0, nonInteractive: 0, concepts: new Set() });
  const s = byTask.get(key);
  s.end = Math.max(s.end, e.t);
  if (e.type !== "click") continue;
  s.clicks++;
  if (e.rage) s.rage++;
  if (e.dead) s.dead++;
  if (!e.interactive) s.nonInteractive++;
  if (e.concept) s.concepts.add(e.concept);
}

const tally = (list) => {
  const m = new Map();
  for (const c of list) { const k = `${c.concept ? `[${c.concept}] ` : ""}${c.label || c.target} @ ${c.url}`; m.set(k, (m.get(k) || 0) + 1); }
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([where, count]) => ({ where, count }));
};

const summary = {
  session: data.session,
  viewport: data.viewport,
  total_clicks: clicks.length,
  duration_s: events.length ? Math.round((events[events.length - 1].t - events[0].t) / 1000) : 0,
  rage_clicks: clicks.filter((c) => c.rage).length,
  dead_clicks: clicks.filter((c) => c.dead).length,
  tasks: [...byTask.values()].map((s) => ({ task: s.task, seconds: Math.round((s.end - s.start) / 1000), clicks: s.clicks, rage: s.rage, dead: s.dead, non_interactive: s.nonInteractive, concepts: [...s.concepts] })),
  top_rage: tally(clicks.filter((c) => c.rage)),
  top_dead: tally(clicks.filter((c) => c.dead)),
  top_clicked: tally(clicks),
  pages: [...new Set(events.map((e) => e.url))],
};

if (process.argv.includes("--json")) { console.log(JSON.stringify(summary, null, 2)); process.exit(0); }
console.log(`Session ${summary.session}: ${summary.total_clicks} clicks over ${summary.duration_s}s, ${summary.rage_clicks} rage, ${summary.dead_clicks} dead`);
console.log("\nTasks:");
for (const t of summary.tasks) console.log(`  ${t.task}: ${t.seconds}s, ${t.clicks} clicks, ${t.rage} rage, ${t.dead} dead, ${t.non_interactive} on non-interactive${t.concepts.length ? `, concept ${t.concepts.join("/")}` : ""}`);
const list = (title, rows) => { if (!rows.length) return; console.log(`\n${title}:`); for (const r of rows) console.log(`  ${r.count}× ${r.where}`); };
list("Rage clicks", summary.top_rage);
list("Dead clicks", summary.top_dead);
list("Most clicked", summary.top_clicked);
