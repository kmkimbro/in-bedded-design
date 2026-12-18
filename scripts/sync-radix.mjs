#!/usr/bin/env node
// Regenerates core/design-system/components.json from the installed Radix Themes package,
// so the component list agents check against always matches the version you use.
//   npm install @radix-ui/themes   (in your app)
//   node scripts/sync-radix.mjs [path/to/node_modules/@radix-ui/themes]
// Run it again after upgrading Radix Themes.

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const pkgDir = path.resolve(process.argv[2] || path.join(ROOT, "node_modules/@radix-ui/themes"));
const srcDir = path.join(pkgDir, "src/components");
const indexFile = path.join(srcDir, "index.tsx");
if (!fs.existsSync(indexFile)) {
  console.error(`Couldn't find ${indexFile}. Install @radix-ui/themes or pass the package path.`);
  process.exit(2);
}
const version = JSON.parse(fs.readFileSync(path.join(pkgDir, "package.json"), "utf8")).version;
const index = fs.readFileSync(indexFile, "utf8");

const SKIP = new Set(["Portal", "Reset", "Slot", "Slottable", "ThemeContext", "useThemeContext", "ThemePanel"]);
const components = [];

// export * as Table from './table.js';  → a component with parts
for (const m of index.matchAll(/export \* as (\w+) from '\.\/([\w-]+)\.js'/g)) {
  const [, name, file] = m;
  const src = fs.readFileSync(path.join(srcDir, `${file}.tsx`), "utf8");
  const block = [...src.matchAll(/export \{([^}]*)\};/g)].map((b) => b[1]).join(",");
  const parts = block.split(",").map((s) => s.trim()).filter(Boolean)
    .map((s) => (s.includes(" as ") ? s.split(" as ")[1] : s).trim())
    .filter((p) => /^[A-Z]/.test(p));
  components.push({ name, parts, file, docs: `https://www.radix-ui.com/themes/docs/components/${file}` });
}

// export { Button, type ButtonProps } from './button.js';  → single components
for (const m of index.matchAll(/export \{([^}]*)\} from '\.\/([\w-]+)\.js'/g)) {
  const [, list, file] = m;
  for (const raw of list.split(",")) {
    const name = raw.trim();
    if (!name || name.startsWith("type ") || SKIP.has(name) || !/^[A-Z]/.test(name)) continue;
    if (file === "icons") continue;
    components.push({ name, parts: [], file, docs: `https://www.radix-ui.com/themes/docs/components/${file}` });
  }
}

components.sort((a, b) => a.name.localeCompare(b.name));

const out = path.join(ROOT, "core/design-system/components.json");
const existing = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, "utf8")) : {};
const manifest = {
  ...existing,
  library: "@radix-ui/themes",
  version,
  generated_by: "scripts/sync-radix.mjs",
  note: "Every Radix Themes component agents may use. Use parts as <Name.Part>, e.g. <Table.Row>. Regenerate after upgrading Radix.",
  components,
  primitives: existing.primitives || [],
  app_components: existing.app_components || [],
};
fs.writeFileSync(out, JSON.stringify(manifest, null, 2) + "\n");
console.log(`Wrote ${components.length} Radix Themes ${version} components to ${path.relative(ROOT, out)}`);
