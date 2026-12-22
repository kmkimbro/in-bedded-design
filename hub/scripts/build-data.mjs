#!/usr/bin/env node
// Builds the hub's data: one JSON file with every prototype, the work in flight,
// the internal tools and the CORE, read from this repo and from the ticket source.
//
//   node hub/scripts/build-data.mjs                     prints it (agents can read this)
//   node hub/scripts/build-data.mjs --out data.json     writes it to a file
//   node hub/scripts/build-data.mjs --no-work           skips the ticket source (offline)
//
// The dev server calls buildHubData() on every page load, so the hub is always live
// while it runs. A production build bakes a snapshot in.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import YAML from "yaml";
import { loadWork } from "./work/index.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(HERE, "..", "..");

const rel = (p) => path.relative(REPO_ROOT, p).split(path.sep).join("/");
const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null);
const isDir = (p) => fs.existsSync(p) && fs.statSync(p).isDirectory();
const listMd = (dir) =>
  isDir(dir)
    ? fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".md") && !f.startsWith("."))
        .sort()
        .map((f) => path.join(dir, f))
    : [];

// ---------- markdown helpers ----------

export function splitFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text || "");
  if (!m) return { data: {}, body: text || "" };
  let data = {};
  try {
    data = YAML.parse(m[1]) || {};
  } catch {
    data = { _frontmatter_error: true };
  }
  return { data, body: text.slice(m[0].length) };
}

function section(body, heading) {
  const re = new RegExp(`^##\\s+${heading}\\s*$([\\s\\S]*?)(?=^##\\s|(?![\\s\\S]))`, "mi");
  const m = re.exec(body);
  return m ? m[1].trim() : "";
}

function firstHeading(body) {
  const m = /^#\s+(.+)$/m.exec(body);
  return m ? m[1].trim() : "";
}

function links(text) {
  const out = [];
  const seen = new Set();
  for (const m of (text || "").matchAll(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g)) {
    if (!seen.has(m[2])) (out.push({ label: m[1], url: m[2] }), seen.add(m[2]));
  }
  for (const m of (text || "").matchAll(/(?<![(\[])(https?:\/\/[^\s)|>]+)/g)) {
    if (!seen.has(m[1])) (out.push({ label: m[1], url: m[1] }), seen.add(m[1]));
  }
  return out;
}

// ---------- config ----------

export function loadConfig() {
  const text = read(path.join(REPO_ROOT, "design-system.config.yaml"));
  return text ? YAML.parse(text) : {};
}

// ---------- prototypes (projects) ----------

// project.md "cover:" is a URL, or an image file in the project folder (cover.jpg), inlined so the hub needs no file server.
const IMAGE_TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
function coverOf(dir, value) {
  if (!value || /^(https?:|data:)/.test(value)) return value;
  const file = path.join(dir, value);
  const type = IMAGE_TYPES[path.extname(file).toLowerCase()];
  if (!type || !fs.existsSync(file)) return "";
  return `data:${type};base64,${fs.readFileSync(file).toString("base64")}`;
}

const PHASES = ["discovery", "exploration", "test", "refinement", "delivery", "done"];

// core-proposals.md (written by the core-learner at Delivery): one checkbox per proposed CORE change.
// Unticked ones wait for a person; ticked ones were applied. Template: projects/_templates/core-proposals.md.
function parseProposals(text) {
  if (!text) return [];
  const out = [];
  let group = "";
  for (const line of text.split("\n")) {
    const h = line.match(/^##\s+(.+)/);
    if (h) {
      group = h[1].trim();
      continue;
    }
    const m = line.match(/^\s*-\s*\[( |x|X)\]\s*\*\*(.+?)\*\*\s*(?:\(([^)]*)\))?:?\s*(.*)$/);
    if (!m || /^<.*>$/.test(m[2])) continue;
    const [what, skill] = m[4].split("→").map((x) => x.trim());
    out.push({ group, title: m[2].trim(), kind: (m[3] || "").trim(), text: what.replace(/\.$/, ""), skill: (skill || "").replace(/`/g, ""), done: m[1] !== " " });
  }
  return out;
}

// The roadmap planner's latest sweep (roadmap/YYYY-MM-DD.md): suggested problems worth a new project.
function parseRoadmap(text) {
  const items = [];
  const body = section(text, "Suggested roadmap items") || "";
  let cur = null;
  for (const line of body.split("\n")) {
    const h = line.match(/^###\s+(\d+)\.\s+(.+)$/);
    if (h) {
      const [title, size = "", conf = ""] = h[2].split("·").map((x) => x.trim());
      cur = { rank: Number(h[1]), title, size, confidence: conf.replace(/^confidence\s*/i, ""), who: "", evidence: "", tracked: "", next: "" };
      items.push(cur);
      continue;
    }
    const b = cur && line.match(/^\s*-\s*(Who \/ where|Evidence|Already tracked|Next step):\s*(.*)$/i);
    if (b) cur[{ "who / where": "who", evidence: "evidence", "already tracked": "tracked", "next step": "next" }[b[1].toLowerCase()]] = b[2].replace(/`/g, "").trim();
  }
  return items;
}

function loadRoadmap(roots) {
  for (const dir of roots) {
    if (!isDir(dir)) continue;
    const files = fs.readdirSync(dir).filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f)).sort();
    if (!files.length) continue;
    const file = files[files.length - 1];
    const text = read(path.join(dir, file));
    return {
      date: file.replace(/\.md$/, ""),
      file: rel(path.join(dir, file)),
      sources: (text.match(/^Sources:\s*(.+)$/m) || [])[1] || "",
      items: parseRoadmap(text),
      sample: !dir.startsWith(path.join(REPO_ROOT, "roadmap")),
    };
  }
  return { date: "", file: "", sources: "", items: [], sample: false };
}

function parseDecisions(text) {
  if (!text) return [];
  const body = text.replace(/<!--[\s\S]*?-->/g, "");
  const out = [];
  for (const m of body.matchAll(/^##\s+(.+)$([\s\S]*?)(?=^##\s|(?![\s\S]))/gm)) {
    const [date, phase, ...rest] = m[1].split("·").map((s) => s.trim());
    const field = (name) => {
      const f = new RegExp(`\\*\\*${name}:\\*\\*\\s*(.+)`, "i").exec(m[2]);
      return f ? f[1].trim() : "";
    };
    out.push({
      date: date || "",
      phase: (phase || "").toLowerCase(),
      title: rest.join(" · ") || m[1].trim(),
      decided: field("Decided"),
      why: field("Why"),
      rejected: field("Rejected"),
      exceptions: field("Rule exceptions"),
      by: field("By"),
    });
  }
  return out;
}

// A section whose heading starts with the given words ("Questions" matches "## Questions (most important first)").
function sectionStarting(body, start) {
  for (const m of (body || "").matchAll(/^##\s+(.+)$([\s\S]*?)(?=^##\s|(?![\s\S]))/gm)) {
    if (m[1].trim().toLowerCase().startsWith(start.toLowerCase())) return m[2].trim();
  }
  return "";
}

// The rows of the first markdown table in a block of text, as objects keyed by the header.
function tableRows(text) {
  const lines = (text || "").split("\n").filter((l) => /^\s*\|/.test(l));
  if (lines.length < 2) return [];
  const cells = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
  const head = cells(lines[0]).map((h) => h.toLowerCase());
  return lines.slice(2).map((l) => Object.fromEntries(cells(l).map((c, i) => [head[i] || `col${i}`, c])));
}

// Discovery's outputs, shown on the prototype's page: the brief, the journey map (stages parsed for the
// visual map) and the states one-pager. Missing files give empty values.
function loadDiscovery(dir) {
  const md = (f) => {
    const t = read(path.join(dir, f));
    return t ? splitFrontmatter(t).body.replace(/<!--[\s\S]*?-->/g, "").trim() : "";
  };
  const journey = md("journey-map.md");
  const stages = tableRows(section(journey, "Stages")).map((r) => ({
    n: r["#"] || "",
    stage: r.stage || "",
    doing: r.doing || "",
    thinking: r.thinking || "",
    feeling: Number(String(r.feeling || "0").replace("+", "")) || 0,
    pains: r["pain points"] || "",
    opportunities: r.opportunities || "",
    organisms: r.organisms || "",
    source: r.source || "",
  }));
  const states = md("states.md");
  return {
    brief: md("brief.md"),
    journey: journey
      ? {
          trigger: section(journey, "Trigger"),
          stages,
          problem: sectionStarting(journey, "Where the problem"),
          outcome: section(journey, "Outcome"),
          gaps: section(journey, "Gaps"),
          questions: sectionStarting(journey, "Questions"),
        }
      : null,
    states,
    stateCount: tableRows(section(states, "States")).length,
  };
}

function loadProject(dir, projectsRoot) {
  const projectFile = path.join(dir, "project.md");
  const text = read(projectFile);
  if (!text) return null;
  const { data, body } = splitFrontmatter(text);
  const slug = data.slug && !/^YYYY/.test(data.slug) ? data.slug : path.basename(dir);
  const testPlan = read(path.join(dir, "tests", "plan.md"));
  const concepts = listMd(path.join(dir, "concepts"))
    .filter((f) => /\/[a-z]\.md$/.test(f))
    .map((f) => {
      const c = splitFrontmatter(read(f));
      return {
        concept: c.data.concept || path.basename(f, ".md"),
        name: c.data.name || firstHeading(c.body),
        direction: c.data.direction || "",
        route: c.data.route || "",
        status: c.data.status || "draft",
        file: rel(f),
        bet: section(c.body, "The bet"),
      };
    });
  // Concepts built in the sandbox are bundled into the hub (scripts/bundle-prototypes.mjs), so they open inside it.
  const bundle = path.join(HERE, "..", "public", "prototypes", path.basename(dir));
  for (const c of concepts) {
    if (fs.existsSync(path.join(bundle, "index.html")))
      c.embed = `./prototypes/${path.basename(dir)}/index.html${c.route ? (c.route.startsWith("#") ? c.route : "#" + c.route) : ""}`;
    const shot = path.join(bundle, "covers", `${c.concept}.jpg`);
    if (fs.existsSync(shot)) c.cover = `./prototypes/${path.basename(dir)}/covers/${c.concept}.jpg`;
    const audit = listMd(path.join(dir, "audits")).filter((f) => new RegExp(`concept-${c.concept}\\.md$`).test(f)).pop();
    const verdict = audit && /\b(PASS|FAIL)\b/.exec(read(audit) || "");
    c.audit = verdict ? verdict[1] : "";
  }
  const sessionsDir = path.join(dir, "tests", "sessions");
  const audits = listMd(path.join(dir, "audits")).map((f) => {
    const t = read(f);
    const verdict = /\b(PASS|FAIL)\b/.exec(t || "");
    return { file: rel(f), name: path.basename(f, ".md"), verdict: verdict ? verdict[1] : "" };
  });
  const gates = data.gates && typeof data.gates === "object" ? data.gates : {};
  const phase = PHASES.includes(String(data.phase)) ? String(data.phase) : "discovery";
  const clean = (v) => (v && !/^""$/.test(v) ? String(v) : "");
  return {
    slug,
    name: data.name && !/^Short name/.test(data.name) ? data.name : firstHeading(body) || slug,
    ticket: data.ticket && data.ticket !== "none" ? String(data.ticket) : "",
    phase,
    phaseIndex: PHASES.indexOf(phase),
    mode: data.mode || "auto",
    branch: clean(data.branch),
    devUrl: clean(data.dev_url),
    cover: coverOf(dir, clean(data.cover)) || concepts.find((c) => c.cover)?.cover || "",
    pr: clean(data.pr),
    created: data.created ? String(data.created) : "",
    gates,
    now: section(body, "Now"),
    waitingOn: section(body, "Waiting on"),
    history: section(body, "History"),
    concepts,
    testLinks: links(testPlan),
    testSessions: isDir(sessionsDir) ? listMd(sessionsDir).length : 0,
    audits,
    decisions: parseDecisions(read(path.join(dir, "decisions.md"))),
    proposals: parseProposals(read(path.join(dir, "core-proposals.md"))),
    discovery: loadDiscovery(dir),
    folder: rel(dir),
    sample: dir.startsWith(projectsRoot) ? false : true,
  };
}

export function loadProjects(config, { extraRoots = [] } = {}) {
  const roots = [path.join(REPO_ROOT, config.paths?.projects || "projects"), ...extraRoots];
  const out = [];
  for (const root of roots) {
    if (!isDir(root)) continue;
    for (const name of fs.readdirSync(root).sort()) {
      if (name.startsWith("_") || name.startsWith(".")) continue;
      const dir = path.join(root, name);
      if (!isDir(dir)) continue;
      const p = loadProject(dir, roots[0]);
      if (p) out.push(p);
    }
  }
  return out;
}

// ---------- the CORE ----------

function loadMdCollection(dir, map) {
  return listMd(dir).map((f) => {
    const { data, body } = splitFrontmatter(read(f));
    return { file: rel(f), slug: path.basename(f, ".md"), data, body, ...map(data, body, f) };
  });
}

function organismRules(body) {
  const rules = [];
  for (const m of body.matchAll(/^-\s+\*\*([A-Z0-9-]+-\d+)\*\*\s*\|\s*(\w+)\s*\|\s*(.+)$/gm)) {
    rules.push({ id: m[1], severity: m[2], text: m[3].trim() });
  }
  return rules;
}

export function loadCore(config) {
  const c = config.core || {};
  const p = (key, fallback) => path.join(REPO_ROOT, c[key] || fallback);
  const designSystem = p("design_system", "core/design-system");
  const componentsFile = path.join(REPO_ROOT, config.design_system?.components_manifest || "core/design-system/components.json");
  let components = { components: [], primitives: [], app_components: [] };
  try {
    components = JSON.parse(read(componentsFile) || "{}");
  } catch {}

  return {
    heuristics: loadMdCollection(p("heuristics", "core/heuristics"), (d, b) => ({
      id: d.id || "",
      title: d.title || firstHeading(b),
      severity: d.severity || "",
      category: d.category || "",
      status: d.status || "active",
      starter: d.starter === true,
    })),
    organisms: loadMdCollection(p("organisms", "core/ux-library/organisms"), (d, b) => ({
      id: d.id || "",
      title: d.name || firstHeading(b),
      status: d.status || "active",
      starter: d.starter === true,
      components: d.components || [],
      heuristics: d.heuristics || [],
      rules: organismRules(b),
    })),
    personas: loadMdCollection(p("personas", "core/vault/personas"), (d, b) => ({
      title: d.name || firstHeading(b),
      confidence: d.confidence || "",
      starter: d.starter === true,
    })),
    journeys: loadMdCollection(p("journeys", "core/vault/journeys"), (d, b) => ({
      title: d.name || firstHeading(b),
      type: d.type || "journey",
      confidence: d.confidence || "",
      starter: d.starter === true,
    })),
    research: loadMdCollection(p("research", "core/vault/research"), (d, b) => ({
      title: d.finding || firstHeading(b),
      date: d.date ? String(d.date) : "",
      confidence: d.confidence || "",
      sources: d.sources || [],
    })),
    // Talks and lectures the team designs by. Slides are images in hub/public/<slides>/ (kept out of git).
    training: loadMdCollection(p("training", "core/training"), (d, b) => {
      const dir = d.slides ? path.join(HERE, "..", "public", d.slides) : null;
      const slides = dir && isDir(dir) ? fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort().map((f) => `${d.slides}/${f}`) : [];
      return { title: d.title || firstHeading(b), type: d.format || "", author: d.author || "", slides };
    }),
    // The icon library (Radix Icons), as the embedded Icon Restyler serves it.
    iconCount: (() => {
      try {
        const lib = JSON.parse(read(path.join(HERE, "..", "public", "tools", "icon-restyler", "icons.json")) || "{}").radix || [];
        return Array.isArray(lib) ? lib.length : Object.keys(lib).length;
      } catch {
        return 0;
      }
    })(),
    designSystem: {
      docs: listMd(designSystem).map((f) => ({
        file: rel(f),
        slug: path.basename(f, ".md"),
        title: firstHeading(read(f)) || path.basename(f, ".md"),
        body: read(f),
      })),
      components: components.components || [],
      primitives: components.primitives || [],
      appComponents: components.app_components || [],
      version: components.version || "",
    },
  };
}

// ---------- tools ----------

export function loadTools() {
  const file = path.join(REPO_ROOT, "hub", "tools.json");
  try {
    return JSON.parse(read(file) || "{}").tools || [];
  } catch (e) {
    return [{ id: "error", name: "tools.json could not be read", description: String(e.message) }];
  }
}

// ---------- everything ----------

function repoInfo(config) {
  let url = "";
  try {
    url = execFileSync("git", ["-C", REPO_ROOT, "remote", "get-url", "origin"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {}
  const m = /github\.com[/:]([^/]+\/[^/.]+?)(?:\.git)?$/.exec(url);
  const slug = m ? m[1] : "";
  return { slug, url: slug ? `https://github.com/${slug}` : "", branch: config.git?.base_branch || "main" };
}

export async function buildHubData({ work = true, extraProjectRoots = [], extraRoadmapRoots = [] } = {}) {
  const config = loadConfig();
  const hub = config.hub || {};
  const projects = loadProjects(config, { extraRoots: extraProjectRoots });
  const workData = work ? await loadWork(hub.work || {}, config) : { sources: [], items: [], errors: [], skipped: true };

  // Link work to prototypes by ticket id or branch.
  for (const item of workData.items) {
    const match = projects.find(
      (p) =>
        (p.ticket && (item.key === p.ticket || (item.title || "").includes(p.ticket))) || (p.branch && item.branch === p.branch) || (p.pr && item.url === p.pr),
    );
    if (match) item.project = match.slug;
  }

  return {
    generatedAt: new Date().toISOString(),
    title: hub.title || "Design hub",
    repo: repoInfo(config),
    theme: config.design_system?.theme || {},
    gates: config.pipeline?.gates || [],
    ticketsTool: config.tickets?.tool || "",
    projects,
    work: workData,
    tools: loadTools(),
    core: loadCore(config),
    roadmap: loadRoadmap([path.join(REPO_ROOT, "roadmap"), ...extraRoadmapRoots]),
  };
}

// ---------- CLI ----------

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const outIndex = args.indexOf("--out");
  const data = await buildHubData({ work: !args.includes("--no-work") });
  const json = JSON.stringify(data, null, 2);
  if (outIndex === -1) process.stdout.write(json + "\n");
  else {
    const out = path.resolve(args[outIndex + 1]);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, json + "\n");
    console.error(`Wrote ${out}: ${data.projects.length} prototypes, ${data.work.items.length} work items, ${data.tools.length} tools.`);
  }
  for (const e of data.work.errors) console.error(`Work source ${e.source}: ${e.message}`);
}
