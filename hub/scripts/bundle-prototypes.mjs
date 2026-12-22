#!/usr/bin/env node
// Bundles each project's sandbox prototype into the hub, so its concepts open and can be clicked inside Canopy.
//   For every project whose sandbox has a prototype app (<sandbox>/prototype/package.json), builds it into
//   hub/public/prototypes/<project>/ and, when Playwright is installed, takes a cover screenshot of each
//   concept (concepts/<letter>.md "route") into covers/<letter>.jpg. Run it after building or changing concepts,
//   then build the hub. hub/public/prototypes/ is gitignored: it's a copy of the sandbox, which is local.
//   node hub/scripts/bundle-prototypes.mjs [project-slug]
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const hub = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repo = path.resolve(hub, "..");
const only = process.argv[2];
const projectsRoot = path.join(repo, "projects");
const field = (md, k) =>
  (new RegExp(`^${k}:\\s*(.*)$`, "m").exec(md) || [])[1]?.replace(/\s+#.*$/, "").trim().replace(/^"|"$/g, "") || "";

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg" };
function serve(dir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const file = path.join(dir, decodeURIComponent(req.url.split("?")[0]).replace(/\/$/, "/index.html"));
      if (!file.startsWith(dir) || !fs.existsSync(file)) return res.writeHead(404).end();
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, () => resolve(server));
  });
}

let chromium = null;
try {
  ({ chromium } = await import(process.env.PLAYWRIGHT || "playwright"));
} catch {
  console.log("Playwright isn't installed, so concepts get no cover pictures.");
}

for (const slug of fs.existsSync(projectsRoot) ? fs.readdirSync(projectsRoot) : []) {
  if (slug.startsWith("_") || slug.startsWith(".") || (only && slug !== only)) continue;
  const md = fs.existsSync(path.join(projectsRoot, slug, "project.md")) ? fs.readFileSync(path.join(projectsRoot, slug, "project.md"), "utf8") : "";
  const sandbox = field(md, "sandbox");
  if (!sandbox) continue;
  const app = path.resolve(repo, sandbox, "prototype");
  if (!fs.existsSync(path.join(app, "package.json"))) {
    console.log(`${slug}: no prototype app in ${sandbox}`);
    continue;
  }
  const out = path.join(hub, "public", "prototypes", slug);
  if (!fs.existsSync(path.join(app, "node_modules"))) execSync("npm install --no-audit --no-fund", { cwd: app, stdio: "inherit" });
  execSync(`npx vite build --base=./ --outDir "${out}" --emptyOutDir`, { cwd: app, stdio: "inherit" });
  console.log(`${slug}: bundled into hub/public/prototypes/${slug}`);

  if (!chromium) continue;
  const conceptsDir = path.join(projectsRoot, slug, "concepts");
  const concepts = fs.existsSync(conceptsDir) ? fs.readdirSync(conceptsDir).filter((f) => /^[a-z]\.md$/.test(f)) : [];
  if (!concepts.length) continue;
  fs.mkdirSync(path.join(out, "covers"), { recursive: true });
  const server = await serve(out);
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1, colorScheme: "light" });
  for (const f of concepts) {
    const letter = f[0];
    const route = field(fs.readFileSync(path.join(conceptsDir, f), "utf8"), "route") || `#/${letter}`;
    await page.goto(`http://localhost:${server.address().port}/index.html?embed${route.startsWith("#") ? route : "#" + route}`, { waitUntil: "networkidle" });
    // Show the concept at desktop width when the prototype has a Phone/Desktop switch: it fills the card.
    const desktop = page.getByRole("radio", { name: "Desktop" });
    if (await desktop.count()) await desktop.first().click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(out, "covers", `${letter}.jpg`), type: "jpeg", quality: 80 });
    console.log(`${slug}: cover for concept ${letter}`);
  }
  await browser.close();
  server.close();
}
