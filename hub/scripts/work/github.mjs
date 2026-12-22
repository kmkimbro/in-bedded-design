// GitHub Issues and pull requests, open ones, for the repos in hub.work.github.repos.
// Auth: the GitHub CLI (`gh auth login`), or GITHUB_TOKEN / GH_TOKEN.

import { execFileSync } from "node:child_process";

function viaCli(pathname) {
  try {
    return JSON.parse(execFileSync("gh", ["api", pathname], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }));
  } catch (e) {
    return { error: (e.stderr || e.message || "").toString().trim().split("\n")[0] };
  }
}

async function api(pathname) {
  // The GitHub CLI first (it handles auth and proxies), then a token.
  const cli = viaCli(pathname);
  if (!cli?.error) return cli;
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) {
    const res = await fetch(`https://api.github.com/${pathname}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "design-hub" },
    });
    if (res.ok) return res.json();
    throw new Error(`GitHub answered ${res.status} for ${pathname}. Check that GITHUB_TOKEN can read that repo, or run \`gh auth login\`.`);
  }
  throw new Error(`Couldn't reach GitHub (${cli.error}). Run \`gh auth login\` or set GITHUB_TOKEN.`);
}

// The first words of a description, as plain text, for the hub's cards.
function excerpt(body) {
  const text = String(body || "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .split("\n")
    .filter((l) => !/^\s*(_Requested by|🤖|https?:\/\/\S+$|#+\s)/.test(l))
    .join(" ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*_>#|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 220 ? text.slice(0, 217).replace(/\s\S*$/, "") + "…" : text;
}

export async function load(options) {
  const repos = options.repos || [];
  if (!repos.length) throw new Error("No repos listed in hub.work.github.repos.");
  const items = [];
  for (const repo of repos) {
    const issues = await api(`repos/${repo}/issues?state=open&per_page=100`);
    const pulls = await api(`repos/${repo}/pulls?state=open&per_page=100`);
    const branchByNumber = new Map(pulls.map((p) => [p.number, p.head?.ref]));
    for (const i of issues) {
      const isPr = Boolean(i.pull_request);
      const pr = isPr ? pulls.find((p) => p.number === i.number) : null;
      items.push({
        source: "github",
        kind: isPr ? "pr" : "issue",
        key: `${repo.split("/")[1]}#${i.number}`,
        title: i.title,
        url: i.html_url,
        state: i.state,
        draft: Boolean(pr?.draft ?? i.draft),
        repo,
        branch: isPr ? branchByNumber.get(i.number) || "" : "",
        base: pr?.base?.ref || "",
        author: i.user?.login || "",
        authorAvatar: i.user?.avatar_url || "",
        assignees: (i.assignees || []).map((a) => a.login),
        labels: (i.labels || []).map((l) => (typeof l === "string" ? l : l.name)),
        updatedAt: i.updated_at,
        excerpt: excerpt(i.body),
      });
    }
  }
  return items;
}
