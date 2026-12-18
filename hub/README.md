# Canopy (the design hub)

Canopy is the hub; Roots is what it calls the CORE (`core/`). The sidebar draws how the work runs: Roots is main, the Roadmap suggests problems, prototypes branch off through the phases, their pull requests merge back as Shipped, and what they taught us comes back as Roots updates. In the repo, the folder, config keys and rule ids keep the name CORE, so agents and skills are unchanged.

One internal site for the design team, built with the same Radix theme, components and organisms as the product:

| Section | What's in it | Where it comes from |
|---|---|---|
| **Overview** | Counts, what's waiting on someone, recently updated work | Everything below |
| **Prototypes** | Every project the pipeline runs: phase, gates, concepts, test links, audits, decision log | `projects/<slug>/` (`project.md`, `decisions.md`, `concepts/`, `tests/`, `audits/`) |
| **Work** | Open tickets and pull requests, linked to the prototype they belong to | GitHub Issues and PRs, Linear, or both (`hub.work` in the config) |
| **Tools** | Internal apps, like Icon Restyler, with how to run them and how agents call them | `hub/tools.json` |
| **CORE** | Heuristics, organisms, personas, journeys, research and the design system, readable | `core/` |

Nothing is copied by hand: the hub reads the repo every time it loads.

## Run it

```sh
cd hub
npm install
npm run dev        # http://localhost:5173, live: every refresh re-reads the repo and the ticket source
```

`npm run build` makes a static copy in `hub/dist/` with a snapshot of the data baked in, which you can host anywhere internal. `HUB_OFFLINE=1` skips the ticket source. `HUB_SAMPLE=1` adds a made-up prototype from `hub/sample/` so you can see a filled-in project; it's labelled **Sample** everywhere.

## Where tickets come from

Set it in `design-system.config.yaml`:

```yaml
hub:
  work:
    sources: [github]          # github | linear, or both
    github:
      repos: [kmkimbro/in-bedded-design, kmkimbro/icon-restyler]
    linear:
      team: ""                 # blank = tickets.default_team
```

- **GitHub** uses the GitHub CLI's login (`gh auth login`), or `GITHUB_TOKEN`.
- **Linear** needs `LINEAR_API_KEY` (Linear → Settings → Security & access → Personal API keys).
- Another tracker: add `hub/scripts/work/<name>.mjs` that exports `load(options, config)` and returns items in the shape described in `hub/scripts/work/index.mjs`, then list it in `sources`.

Work links to a prototype when its ticket id or branch matches the project's `ticket` or `branch`.

## Adding a tool

Add an entry to `hub/tools.json`:

```json
{
  "id": "my-tool",
  "name": "My tool",
  "description": "One or two sentences on what it does.",
  "repo": "owner/repo",
  "url": "https://where-it-is-hosted (leave blank if it only runs locally)",
  "run": "the command that starts it locally",
  "local_url": "http://localhost:8000",
  "tags": ["icons"],
  "agent": {
    "summary": "When an agent should use it, and any rule that limits it.",
    "commands": [{ "usage": "node hub/scripts/tool.mjs my-tool <command>", "does": "What it prints." }]
  }
}
```

People see it on the Tools page. For agents to call it, add its commands to `hub/scripts/tool.mjs` (Icon Restyler's are there as an example). Agents find every tool with:

```sh
node hub/scripts/tool.mjs
```

### Icon Restyler, for agents

```sh
node hub/scripts/tool.mjs icon-restyler list
node hub/scripts/tool.mjs icon-restyler svg bolt --library phosphor --style duotone --size 15
```

It reads `icons.json` from `ICON_RESTYLER_DIR` when that points at a local clone, otherwise from GitHub. Radix Icons is still the only icon library in production: an icon from here is for exploration and is labelled **NOT IN SYSTEM** (see `core/design-system/README.md` → Icons).

## The hub's data, for agents

`node hub/scripts/build-data.mjs` prints everything the hub shows as JSON (prototypes, work, tools, CORE), so an agent can answer "what's waiting on me?" without opening the site.

## How it's built

React and Radix Themes, with the theme from `design_system.theme` set once on the root `<Theme>`, Radix Icons only, and the CORE's `motion.css`. Lists use the **FILTER-BAR** and **EMPTY-STATE** organisms (`src/components/organisms.jsx`). The only custom CSS is `src/hub.css`, and it uses Radix tokens only.

## Concepts inside Canopy
Concepts built in a project's sandbox (`<sandbox>/prototype`) open inside Canopy: run `npm run prototypes` here (or `node scripts/bundle-prototypes.mjs <project>`). It builds each prototype into `public/prototypes/<project>/` (gitignored, a copy of the local sandbox) and screenshots each concept for its card. The project page shows a Concepts tab, and `#/prototypes/<project>/concept/<letter>` runs the concept in a frame.
