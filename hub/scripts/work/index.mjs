// Work sources. Each adapter returns the same item shape, so the hub doesn't care where
// tickets live. Pick sources in design-system.config.yaml → hub.work.sources.
//
// Item shape:
//   { source, kind: "issue" | "pr" | "ticket", key, title, url, state, draft,
//     repo, branch, author, assignees: [], labels: [], updatedAt, project? }
//
// To add a source (Jira, Asana...), add <name>.mjs exporting `load(options, config)`
// and list it under hub.work.sources.

import * as github from "./github.mjs";
import * as linear from "./linear.mjs";

const ADAPTERS = { github, linear };

export async function loadWork(workConfig, config) {
  const sources = workConfig.sources?.length ? workConfig.sources : ["github"];
  const items = [];
  const errors = [];
  for (const name of sources) {
    const adapter = ADAPTERS[name];
    if (!adapter) {
      errors.push({ source: name, message: `No adapter called "${name}". Add hub/scripts/work/${name}.mjs.` });
      continue;
    }
    try {
      items.push(...(await adapter.load(workConfig[name] || {}, config)));
    } catch (e) {
      errors.push({ source: name, message: e.message });
    }
  }
  items.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  return { sources, items, errors };
}
