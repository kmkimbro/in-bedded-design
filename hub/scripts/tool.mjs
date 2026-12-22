#!/usr/bin/env node
// Calls the internal tools in hub/tools.json from the command line, so agents can use them.
//
//   node hub/scripts/tool.mjs                      list the tools and what agents can do with them
//   node hub/scripts/tool.mjs icon-restyler list   icon names, libraries and styles
//   node hub/scripts/tool.mjs icon-restyler svg bolt --library radix --style outline --size 15
//
// Icon Restyler's data comes from ICON_RESTYLER_DIR/icons.json when that is set (a local
// clone), otherwise from GitHub through the GitHub CLI, or GITHUB_TOKEN.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { loadTools } from "./build-data.mjs";

const [toolId, command, ...rest] = process.argv.slice(2);
const flags = {};
const positional = [];
for (let i = 0; i < rest.length; i++) {
  if (rest[i].startsWith("--")) ((flags[rest[i].slice(2)] = rest[i + 1]), i++);
  else positional.push(rest[i]);
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

const tools = loadTools();

if (!toolId) {
  for (const t of tools) {
    console.log(`${t.id}: ${t.name}\n  ${t.description}`);
    if (t.agent) {
      console.log(`  For agents: ${t.agent.summary}`);
      for (const c of t.agent.commands || []) console.log(`    ${c.usage}\n      ${c.does}`);
    }
    console.log("");
  }
  process.exit(0);
}

const tool = tools.find((t) => t.id === toolId);
if (!tool) fail(`No tool "${toolId}". Known tools: ${tools.map((t) => t.id).join(", ")}`);

// ---------- icon-restyler ----------

const STROKED = new Set(["lucide", "feather", "tabler", "heroicons", "iconoir"]);

async function iconData() {
  const dir = process.env.ICON_RESTYLER_DIR;
  if (dir) {
    const file = path.join(dir, "icons.json");
    if (!fs.existsSync(file)) fail(`ICON_RESTYLER_DIR is set but ${file} doesn't exist.`);
    return JSON.parse(fs.readFileSync(file, "utf8"));
  }
  const apiPath = `repos/${tool.repo}/contents/icons.json`;
  try {
    const raw = execFileSync("gh", ["api", "-H", "Accept: application/vnd.github.raw", apiPath], {
      encoding: "utf8",
      maxBuffer: 20 * 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    });
    return JSON.parse(raw);
  } catch {}
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) {
    const res = await fetch(`https://api.github.com/${apiPath}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github.raw", "User-Agent": "design-hub" },
    });
    if (res.ok) return res.json();
  }
  fail(`Couldn't load icons.json from ${tool.repo}. Clone it and set ICON_RESTYLER_DIR, or run \`gh auth login\`, or set GITHUB_TOKEN.`);
}

function toSvg(library, style, [viewBox, body], size) {
  const inner = body.replaceAll('="CC"', '="currentColor"').replaceAll(' data-t="1"', ' opacity="0.2"');
  const stroke =
    STROKED.has(library) && style === "outline"
      ? ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
      : ' fill="currentColor"';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${viewBox}"${stroke} aria-hidden="true">${inner}</svg>`;
}

if (toolId === "icon-restyler") {
  const data = await iconData();
  if (command === "list") {
    const icons = Object.keys(data.lucide || Object.values(data)[0] || {});
    console.log(`Icons (${icons.length}): ${icons.join(", ")}\n`);
    for (const [lib, set] of Object.entries(data)) {
      const styles = [...new Set(Object.values(set).flatMap((v) => Object.keys(v)))];
      console.log(`${lib}: ${styles.join(", ")}`);
    }
  } else if (command === "svg") {
    const icon = positional[0];
    const library = flags.library || "radix";
    const style = flags.style || "outline";
    const size = flags.size || "15";
    if (!icon) fail("Name an icon, e.g. `svg bolt`. Run `list` to see them.");
    const set = data[library];
    if (!set) fail(`No library "${library}". Libraries: ${Object.keys(data).join(", ")}`);
    const entry = set[icon];
    if (!entry) fail(`No icon "${icon}" in ${library}. Run \`list\` to see the names.`);
    const variant = entry[style];
    if (!variant) fail(`${library} has no "${style}" style for ${icon}. Styles: ${Object.keys(entry).join(", ")}`);
    console.log(toSvg(library, style, variant, size));
  } else {
    fail("Commands: list, svg <icon> [--library lucide] [--style outline] [--size 15]");
  }
} else {
  fail(`${tool.name} has no command-line interface yet. Add one in hub/scripts/tool.mjs.`);
}
