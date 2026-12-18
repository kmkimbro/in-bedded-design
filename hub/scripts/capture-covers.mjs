#!/usr/bin/env node
// Captures a cover picture for every prototype that has none, so its card shows the real screen.
//   Real project: screenshots its running prototype (project.md dev_url), saves cover.jpg in the project
//   folder and sets `cover: cover.jpg`. Sample project (--samples): screenshots its screen at #/cover/<slug>
//   from a running hub (npm run dev or preview). Needs Playwright (npm i -D playwright).
//   node hub/scripts/capture-covers.mjs [--samples] [--hub http://localhost:5173] [--force]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const hub = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const hubUrl = args.includes("--hub") ? args[args.indexOf("--hub") + 1] : "http://localhost:5173";
const roots = [path.join(hub, "..", "projects"), ...(flag("--samples") ? [path.join(hub, "sample", "projects")] : [])];

const { chromium } = await import(process.env.PLAYWRIGHT || "playwright");
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, colorScheme: "light" });

for (const root of roots) {
  if (!fs.existsSync(root)) continue;
  for (const slug of fs.readdirSync(root).filter((s) => !s.startsWith("_"))) {
    const file = path.join(root, slug, "project.md");
    if (!fs.existsSync(file)) continue;
    let md = fs.readFileSync(file, "utf8");
    const has = /^cover:\s*\S+/m.test(md) && !/^cover:\s*""\s*$/m.test(md);
    if (has && !flag("--force")) continue;
    const sample = root.includes(`${path.sep}sample${path.sep}`);
    const dev = (/^dev_url:\s*(\S+)/m.exec(md) || [])[1]?.replace(/^"|"$/g, "");
    const url = sample ? `${hubUrl}/#/cover/${slug}` : dev;
    if (!url) {
      console.log(`${slug}: no dev_url to capture`);
      continue;
    }
    try {
      await page.goto(url, { waitUntil: "networkidle", timeout: 20000 });
      await page.waitForTimeout(500);
      const target = sample ? page.locator("#cover") : page;
      await target.screenshot({
        path: path.join(root, slug, "cover.jpg"),
        type: "jpeg",
        quality: 82,
        ...(sample ? {} : { clip: { x: 0, y: 0, width: 1280, height: 900 } }),
      });
      md = /^cover:/m.test(md) ? md.replace(/^cover:.*$/m, "cover: cover.jpg") : md.replace(/^(slug:.*)$/m, "$1\ncover: cover.jpg");
      fs.writeFileSync(file, md);
      console.log(`${slug}: cover.jpg from ${url}`);
    } catch (e) {
      console.log(`${slug}: couldn't capture ${url} (${e.message.split("\n")[0]})`);
    }
  }
}
await browser.close();
