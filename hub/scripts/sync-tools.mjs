#!/usr/bin/env node
// Copies the internal tools the hub runs in-page (tools.json "embed") into hub/public/tools/<id>/.
// Source: <ID>_DIR (e.g. ICON_RESTYLER_DIR=../icon-restyler), else the tool's GitHub repo through the gh CLI.
//   node hub/scripts/sync-tools.mjs            # every embedded tool, from its default branch
//   node hub/scripts/sync-tools.mjs --ref my-branch
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const hub = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { tools } = JSON.parse(fs.readFileSync(path.join(hub, "tools.json"), "utf8"));
const ref = process.argv.includes("--ref") ? process.argv[process.argv.indexOf("--ref") + 1] : "";

for (const tool of tools.filter((t) => t.embed)) {
  const out = path.join(hub, "public", "tools", tool.id);
  fs.mkdirSync(out, { recursive: true });
  const dir = process.env[`${tool.id.toUpperCase().replace(/-/g, "_")}_DIR`];
  for (const file of tool.embed.files) {
    let body;
    if (dir) body = fs.readFileSync(path.join(dir, file));
    else {
      const api = `repos/${tool.repo}/contents/${file}${ref ? `?ref=${encodeURIComponent(ref)}` : ""}`;
      body = execFileSync("gh", ["api", "-H", "Accept: application/vnd.github.raw", api], { maxBuffer: 64 * 1024 * 1024 });
    }
    fs.writeFileSync(path.join(out, file), body);
    console.log(`${tool.id}: ${file} (${body.length} bytes) from ${dir || `${tool.repo}${ref ? `@${ref}` : ""}`}`);
  }
}
