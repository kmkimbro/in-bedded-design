#!/usr/bin/env node
// Checks the CORE: heuristics, organisms, personas, journeys and research.
// No dependencies. Run from the repo root:
//   node scripts/check-core.mjs          readable report
//   node scripts/check-core.mjs --json   machine-readable report (used by agents)
// Exits with 1 when there are errors, 0 otherwise (warnings don't fail).

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const JSON_OUT = process.argv.includes("--json");

const SEVERITIES = ["blocking", "major", "minor"];
const CHECK_BY = ["inspect-code", "inspect-ui", "walkthrough"];
const CATEGORIES = ["visibility", "control", "consistency", "errors", "recognition", "efficiency", "accessibility", "content", "concept"];
const CONFIDENCE = ["assumed", "single-source", "several-sources", "validated"];

const findings = [];
const add = (level, file, message) => findings.push({ level, file: path.relative(ROOT, file) || file, message });

// ---------- tiny YAML-subset parser (flat keys, inline lists, simple block lists) ----------

function stripComment(value) {
  let inS = false, inD = false;
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (c === "'" && !inD) inS = !inS;
    else if (c === '"' && !inS) inD = !inD;
    else if (c === "#" && !inS && !inD && (i === 0 || /\s/.test(value[i - 1]))) return value.slice(0, i).trimEnd();
  }
  return value.trimEnd();
}

function scalar(v) {
  v = v.trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) return v.slice(1, -1);
  if (v === "true") return true;
  if (v === "false") return false;
  return v;
}

function parseValue(raw) {
  const v = raw.trim();
  if (v.startsWith("[") && v.endsWith("]")) {
    const inner = v.slice(1, -1).trim();
    return inner ? inner.split(",").map((x) => scalar(x)).filter((x) => x !== "") : [];
  }
  return scalar(v);
}

// Parses lines at one indent level into an object. Nested maps one level deep are supported.
function parseYamlBlock(lines) {
  const out = {};
  let currentKey = null;
  let currentIndent = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = stripComment(lines[i]);
    if (!line.trim()) continue;
    const indent = line.length - line.trimStart().length;
    const t = line.trim();
    if (t.startsWith("- ") && currentKey) {
      if (!Array.isArray(out[currentKey])) out[currentKey] = [];
      out[currentKey].push(scalar(t.slice(2)));
      continue;
    }
    const m = t.match(/^([A-Za-z0-9_\-]+):\s*(.*)$/);
    if (!m) continue;
    if (indent > currentIndent && currentKey && typeof out[currentKey] === "object" && !Array.isArray(out[currentKey])) {
      out[currentKey][m[1]] = m[2] === "" ? null : parseValue(m[2]);
      continue;
    }
    currentIndent = indent;
    currentKey = m[1];
    out[currentKey] = m[2] === "" ? {} : parseValue(m[2]);
  }
  // Empty maps that received list items were turned into arrays above; empty maps with nothing stay {}.
  return out;
}

function readDoc(file) {
  const text = fs.readFileSync(file, "utf8");
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { meta: null, body: text };
  return { meta: parseYamlBlock(m[1].split(/\r?\n/)), body: m[2] };
}

function sections(body) {
  const out = {};
  let name = null;
  for (const line of body.split(/\r?\n/)) {
    const h = line.match(/^##\s+(.+?)\s*$/);
    if (h) { name = h[1].toLowerCase(); out[name] = []; continue; }
    if (name) out[name].push(line);
  }
  return out;
}

// ---------- config ----------

function loadConfig() {
  const file = path.join(ROOT, "design-system.config.yaml");
  if (!fs.existsSync(file)) {
    console.error("design-system.config.yaml not found. Run this from the repo root.");
    process.exit(2);
  }
  return parseYamlBlock(fs.readFileSync(file, "utf8").split(/\r?\n/));
}

const config = loadConfig();
const core = config.core || {};
const dirs = {
  organisms: core.organisms || "core/ux-library/organisms",
  personas: core.personas || "core/vault/personas",
  journeys: core.journeys || "core/vault/journeys",
  research: core.research || "core/vault/research",
  heuristics: core.heuristics || "core/heuristics",
};
const componentsDir = (config.paths && config.paths.components) || "src/components";

function mdFiles(dir) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_") && f.toLowerCase() !== "readme.md")
    .map((f) => path.join(abs, f));
}

const nameOf = (file) => path.basename(file, ".md");
const asList = (v) => (Array.isArray(v) ? v : v === undefined || v === null || v === "" || (typeof v === "object" && !Object.keys(v).length) ? [] : [v]);

function requireKeys(file, meta, keys) {
  for (const k of keys) {
    const v = meta[k];
    if (v === undefined || v === null || v === "") add("error", file, `missing "${k}" in frontmatter`);
  }
}

function checkRefs(file, label, refs, known) {
  for (const r of asList(refs)) if (!known.has(String(r))) add("error", file, `${label} "${r}" doesn't exist`);
}

// ---------- load everything ----------

const load = (dir) => mdFiles(dir).map((file) => ({ file, ...readDoc(file) }));
const docs = {
  heuristics: load(dirs.heuristics),
  organisms: load(dirs.organisms),
  personas: load(dirs.personas),
  journeys: load(dirs.journeys),
  research: load(dirs.research),
};

for (const [kind, list] of Object.entries(docs)) {
  for (const d of list) if (!d.meta) add("error", d.file, `no frontmatter (start the file with --- like the ${kind} template)`);
}

const names = {
  organisms: new Set(docs.organisms.map((d) => nameOf(d.file))),
  personas: new Set(docs.personas.map((d) => nameOf(d.file))),
  journeys: new Set(docs.journeys.map((d) => nameOf(d.file))),
};
const heuristicIds = new Set();
const ruleIds = new Map(); // id -> file

// ---------- heuristics ----------

for (const d of docs.heuristics.filter((d) => d.meta)) {
  const { file, meta, body } = d;
  requireKeys(file, meta, ["id", "title", "category", "severity", "check_by", "status"]);
  if (meta.id && !/^H-\d{3}$/.test(meta.id)) add("error", file, `id "${meta.id}" should look like H-001`);
  if (meta.id) {
    if (heuristicIds.has(meta.id) || ruleIds.has(meta.id)) add("error", file, `id ${meta.id} is used more than once`);
    heuristicIds.add(meta.id);
    ruleIds.set(meta.id, file);
  }
  if (meta.severity && !SEVERITIES.includes(meta.severity)) add("error", file, `severity "${meta.severity}" must be one of ${SEVERITIES.join(", ")}`);
  if (meta.check_by && !CHECK_BY.includes(meta.check_by)) add("error", file, `check_by "${meta.check_by}" must be one of ${CHECK_BY.join(", ")}`);
  if (meta.category && !CATEGORIES.includes(meta.category)) add("warning", file, `category "${meta.category}" isn't one of ${CATEGORIES.join(", ")}`);
  if (meta.status && !["active", "retired"].includes(meta.status)) add("error", file, `status "${meta.status}" must be active or retired`);
  const s = sections(body);
  for (const sec of ["rule", "how to check", "pass", "fail"]) {
    if (!s[sec] || !s[sec].join("").trim()) add("error", file, `missing or empty "## ${sec[0].toUpperCase() + sec.slice(1)}" section`);
  }
  if (!meta.source) add("warning", file, `no "source": say where this rule comes from`);
}

// ---------- organisms ----------

const RULE_LINE = /^-\s+\*\*([A-Z0-9-]+)\*\*\s*\|\s*([a-z]+)\s*\|\s*(.+)$/;

// Components from the design system library (e.g. Radix), listed in the manifest.
const manifestPath = (config.design_system && config.design_system.components_manifest) || "core/design-system/components.json";
let libraryNames = null;
if (fs.existsSync(path.join(ROOT, manifestPath))) {
  try {
    const m = JSON.parse(fs.readFileSync(path.join(ROOT, manifestPath), "utf8"));
    libraryNames = new Set();
    for (const c of [...(m.components || []), ...(m.primitives || []), ...(m.app_components || [])]) {
      libraryNames.add(c.name);
      for (const part of c.parts || []) libraryNames.add(`${c.name}.${part}`);
    }
  } catch (e) {
    add("error", path.join(ROOT, manifestPath), `isn't valid JSON: ${e.message}`);
  }
}

let componentFiles = null;
function componentExists(name) {
  if (libraryNames && libraryNames.has(name)) return true;
  if (libraryNames && name.includes(".") && !libraryNames.has(name.split(".")[0])) return false;
  if (libraryNames && name.includes(".")) return false; // known component, unknown part
  const abs = path.join(ROOT, componentsDir);
  if (!fs.existsSync(abs)) return libraryNames ? false : null; // unknown
  if (!componentFiles) {
    componentFiles = new Set();
    const walk = (dir, depth) => {
      if (depth > 6) return;
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (e.name.startsWith(".") || e.name === "node_modules") continue;
        const base = e.name.replace(/\.(stories|test|spec)\.[^.]+$/, "").replace(/\.[^.]+$/, "");
        componentFiles.add(base.toLowerCase());
        if (e.isDirectory()) walk(path.join(dir, e.name), depth + 1);
      }
    };
    walk(abs, 0);
  }
  const kebab = name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  return componentFiles.has(name.toLowerCase()) || componentFiles.has(kebab);
}
let warnedNoComponents = false;

for (const d of docs.organisms.filter((d) => d.meta)) {
  const { file, meta, body } = d;
  requireKeys(file, meta, ["id", "name", "status"]);
  if (meta.id && !/^[A-Z][A-Z0-9]*(-[A-Z0-9]+)*$/.test(meta.id)) add("error", file, `id "${meta.id}" should be UPPER-KEBAB, like FILTER-BAR`);
  if (meta.status && !["active", "candidate", "retired"].includes(meta.status)) add("error", file, `status "${meta.status}" must be active, candidate or retired`);
  const comps = asList(meta.components);
  if (!comps.length) add("error", file, `no "components": list the real components this organism is made of`);
  for (const c of comps) {
    const ok = componentExists(String(c));
    if (ok === null) {
      if (!warnedNoComponents) add("info", path.join(ROOT, componentsDir), `components folder not found, so component names weren't checked against code (set paths.components)`);
      warnedNoComponents = true;
    } else if (!ok) add(meta.starter ? "warning" : "error", file, `component "${c}" isn't in ${manifestPath} or ${componentsDir}`);
  }
  checkRefs(file, "journey", meta.journeys, names.journeys);
  checkRefs(file, "persona", meta.personas, names.personas);
  const s = sections(body);
  const rules = s["rules"] || [];
  let count = 0;
  for (let i = 0; i < rules.length; i++) {
    const line = rules[i].trim();
    if (!line.startsWith("- **")) continue;
    const m = line.match(RULE_LINE);
    if (!m) { add("error", file, `rule line doesn't match "- **ID-01** | severity | rule": ${line.slice(0, 60)}`); continue; }
    count++;
    const [, id, sev] = m;
    if (meta.id && !id.startsWith(meta.id + "-")) add("error", file, `rule ${id} should start with ${meta.id}-`);
    if (!/-\d{2}$/.test(id)) add("error", file, `rule ${id} should end with a two-digit number, like -01`);
    if (ruleIds.has(id)) add("error", file, `rule id ${id} is used more than once`);
    ruleIds.set(id, file);
    if (!SEVERITIES.includes(sev)) add("error", file, `rule ${id} severity "${sev}" must be one of ${SEVERITIES.join(", ")}`);
    const next = (rules[i + 1] || "").trim();
    if (!/^-\s+check:\s*\S/.test(next)) add("warning", file, `rule ${id} has no "check:" line, so agents have to guess how to test it`);
  }
  if (!count && meta.status !== "retired") add("error", file, `no rules found under "## Rules"`);
}

// heuristic refs from organisms (after all heuristics are loaded)
for (const d of docs.organisms.filter((d) => d.meta)) {
  for (const h of asList(d.meta.heuristics)) if (!heuristicIds.has(String(h))) add("error", d.file, `heuristic "${h}" doesn't exist`);
}

// ---------- provenance helpers ----------

const SOURCED = /\((source:[^)]+|assumption)\)\s*$/i;
function unsourcedBullets(lines) {
  return lines.map((l) => l.trim()).filter((l) => /^(-|\d+\.)\s+\S/.test(l) && !/^(-|\d+\.)\s+…\s*$/.test(l) && !SOURCED.test(l));
}

// ---------- personas ----------

for (const d of docs.personas.filter((d) => d.meta)) {
  const { file, meta, body } = d;
  requireKeys(file, meta, ["name", "confidence"]);
  if (meta.confidence && !CONFIDENCE.includes(meta.confidence)) add("error", file, `confidence "${meta.confidence}" must be one of ${CONFIDENCE.join(", ")}`);
  checkRefs(file, "journey", meta.journeys, names.journeys);
  const s = sections(body);
  for (const sec of ["goals", "frustrations"]) {
    const bad = unsourcedBullets(s[sec] || []);
    if (bad.length) add("warning", file, `${bad.length} ${sec} with no source. End each with (source: …) or (assumption)`);
  }
  if (meta.confidence === "assumed") add("info", file, `persona is marked assumed: agents will treat it as a guess`);
}

// ---------- journeys ----------

for (const d of docs.journeys.filter((d) => d.meta)) {
  const { file, meta, body } = d;
  requireKeys(file, meta, ["name", "type", "confidence"]);
  if (meta.type && !["journey", "workflow"].includes(meta.type)) add("error", file, `type "${meta.type}" must be journey or workflow`);
  if (meta.confidence && !CONFIDENCE.includes(meta.confidence)) add("error", file, `confidence "${meta.confidence}" must be one of ${CONFIDENCE.join(", ")}`);
  checkRefs(file, "persona", meta.personas, names.personas);
  checkRefs(file, "organism", meta.organisms, names.organisms);
  const s = sections(body);
  const table = (s["stages"] || []).filter((l) => /^\|\s*\d+\s*\|/.test(l.trim()));
  const noSource = table.filter((row) => {
    const cells = row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
    return !cells[cells.length - 1];
  });
  if (noSource.length) add("warning", file, `${noSource.length} stage(s) with an empty Source. Use a research file, a Granola call, or "assumption"`);
  const steps = unsourcedBullets((s["steps"] || []).filter((l) => /^\s*\d+\./.test(l)));
  if (steps.length) add("warning", file, `${steps.length} step(s) with no source. End each with (source: …) or (assumption)`);
}

// ---------- research ----------

for (const d of docs.research.filter((d) => d.meta)) {
  const { file, meta } = d;
  requireKeys(file, meta, ["finding", "date", "confidence"]);
  if (!asList(meta.sources).length) add("error", file, `no "sources": every finding must say where it came from`);
  checkRefs(file, "persona", meta.personas, names.personas);
  checkRefs(file, "journey", meta.journeys, names.journeys);
}

// ---------- report ----------

const starterCount = [...docs.heuristics, ...docs.organisms, ...docs.personas, ...docs.journeys]
  .filter((d) => d.meta && d.meta.starter === true).length;
const summary = {
  heuristics: docs.heuristics.length,
  organisms: docs.organisms.length,
  organism_rules: [...ruleIds.keys()].filter((id) => !id.startsWith("H-")).length,
  personas: docs.personas.length,
  journeys: docs.journeys.length,
  research: docs.research.length,
  starter_files: starterCount,
  errors: findings.filter((f) => f.level === "error").length,
  warnings: findings.filter((f) => f.level === "warning").length,
};

if (JSON_OUT) {
  console.log(JSON.stringify({ summary, findings }, null, 2));
} else {
  console.log(`CORE: ${summary.heuristics} heuristics, ${summary.organisms} organisms (${summary.organism_rules} rules), ` +
    `${summary.personas} personas, ${summary.journeys} journeys, ${summary.research} research findings`);
  if (starterCount) console.log(`${starterCount} file(s) are still starter examples (starter: true).`);
  const icon = { error: "✗", warning: "!", info: "·" };
  for (const level of ["error", "warning", "info"]) {
    for (const f of findings.filter((f) => f.level === level)) console.log(`${icon[level]} ${f.file}: ${f.message}`);
  }
  console.log(summary.errors ? `\n${summary.errors} error(s), ${summary.warnings} warning(s).` : `\nNo errors. ${summary.warnings} warning(s).`);
}
process.exit(summary.errors ? 1 : 0);
