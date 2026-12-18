// Linear issues that aren't done or cancelled, for the team in hub.work.linear.team
// (falls back to tickets.default_team). Auth: LINEAR_API_KEY (a personal API key from
// Linear → Settings → Security & access).

export async function load(options, config) {
  const key = process.env.LINEAR_API_KEY;
  if (!key) throw new Error("Set LINEAR_API_KEY to load Linear issues.");
  const team = options.team || config.tickets?.default_team;
  if (!team) throw new Error("Set hub.work.linear.team (or tickets.default_team) to your Linear team key.");
  const query = `query($team: String!) {
    issues(first: 100, orderBy: updatedAt, filter: {
      team: { key: { eq: $team } },
      state: { type: { nin: ["completed", "canceled"] } }
    }) {
      nodes { identifier title url updatedAt branchName
        state { name } assignee { name } creator { name } labels { nodes { name } } }
    }
  }`;
  const res = await fetch("https://api.linear.app/graphql", {
    method: "POST",
    headers: { Authorization: key, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { team } }),
  });
  if (!res.ok) throw new Error(`Linear answered ${res.status}. Check that LINEAR_API_KEY is a valid personal API key.`);
  const json = await res.json();
  if (json.errors?.length) throw new Error(`${json.errors[0].message}. Check the team key in hub.work.linear.team.`);
  return json.data.issues.nodes.map((n) => ({
    source: "linear",
    kind: "ticket",
    key: n.identifier,
    title: n.title,
    url: n.url,
    state: n.state?.name || "",
    draft: false,
    repo: team,
    branch: n.branchName || "",
    author: n.creator?.name || "",
    assignees: n.assignee ? [n.assignee.name] : [],
    labels: n.labels.nodes.map((l) => l.name),
    updatedAt: n.updatedAt,
  }));
}
