import { useMemo } from "react";
import { Badge, Box, Button, Callout, Card, Code, DataList, Flex, Grid, Heading, Link, Progress, Strong, Table, Text } from "@radix-ui/themes";
import { ArrowLeftIcon, ExternalLinkIcon, InfoCircledIcon, LayersIcon } from "@radix-ui/react-icons";
import { EmptyState, FilterBar, applyFilters } from "../components/organisms.jsx";
import { Command, ExternalLink, Markdown, PageHeader, PhaseBadge, focusById, useHub } from "../components/shared.jsx";
import { PHASES, PHASE_LABEL, cap, href, isWaiting, matches, useSessionState } from "../lib.js";

const SORTS = [
  { value: "phase", label: "Furthest along" },
  { value: "newest", label: "Newest" },
  { value: "name", label: "Name" },
];

function PhaseProgress({ project }) {
  const steps = PHASES.length - 1; // five phases, then done
  const done = project.phaseIndex >= steps;
  const value = done ? 100 : Math.round((project.phaseIndex / steps) * 100);
  const label = done ? "Done" : `Phase ${project.phaseIndex + 1} of ${steps}: ${PHASE_LABEL[project.phase]}`;
  return <Progress value={value} size="1" aria-label={label} />;
}

function PrototypeCard({ p }) {
  return (
    <Card asChild>
      <a href={href("prototypes", p.slug)}>
        <Flex direction="column" gap="3" height="100%">
          <Flex justify="between" align="start" gap="2">
            <Box minWidth="0">
              <Heading as="h3" size="3">
                {p.name}
              </Heading>
              <Text size="1" color="gray">
                {[p.ticket, p.created].filter(Boolean).join(" · ") || p.slug}
              </Text>
            </Box>
            <Flex gap="1" flexShrink="0">
              {p.sample && (
                <Badge color="gray" variant="outline" highContrast>
                  Sample
                </Badge>
              )}
              <PhaseBadge phase={p.phase} />
            </Flex>
          </Flex>
          <Text size="2">{p.now || "No status written yet."}</Text>
          <Box mt="auto">
            <PhaseProgress project={p} />
          </Box>
          <Flex gap="3" wrap="wrap">
            {isWaiting(p) && (
              <Badge color="amber" variant="soft" highContrast>
                Waiting
              </Badge>
            )}
            <Text size="1" color="gray">
              {p.concepts.length} concepts · {p.testSessions} test sessions · {p.decisions.length} decisions
            </Text>
          </Flex>
        </Flex>
      </a>
    </Card>
  );
}

export function Prototypes() {
  const { projects } = useHub();
  const [search, setSearch] = useSessionState("hub.prototypes.search", "");
  const [active, setActive] = useSessionState("hub.prototypes.filters", []);
  const [sort, setSort] = useSessionState("hub.prototypes.sort", "phase");

  const options = useMemo(
    () => [
      ...PHASES.filter((ph) => projects.some((p) => p.phase === ph)).map((ph) => ({ group: "Phase", value: ph, label: PHASE_LABEL[ph] })),
      { group: "Status", value: "waiting", label: "Waiting on someone" },
    ],
    [projects],
  );

  const list = applyFilters(
    projects.filter((p) => matches(search, p.name, p.ticket, p.slug, p.now)),
    active,
    (p, group) => (group === "Phase" ? [p.phase] : isWaiting(p) ? ["waiting"] : []),
  ).sort((a, b) =>
    sort === "name" ? a.name.localeCompare(b.name) : sort === "newest" ? (b.created || "").localeCompare(a.created || "") : b.phaseIndex - a.phaseIndex,
  );

  const header = <PageHeader title="Prototypes">Every design project the pipeline runs, with its phase, tests and decisions.</PageHeader>;

  if (projects.length === 0) {
    return (
      <Flex direction="column" gap="4">
        {header}
        <EmptyState
          icon={<LayersIcon />}
          title="No prototypes yet"
          why="Every design project the pipeline runs shows up here, with its phase, test links and decision log. Start one in Claude Code."
          action={<Command>/discovery &lt;ticket, research file or problem&gt;</Command>}
        />
      </Flex>
    );
  }

  return (
    <Flex direction="column" gap="4">
      {header}
      <FilterBar
        search={search}
        onSearch={setSearch}
        searchId="prototype-search"
        searchLabel="Search prototypes by name, ticket or status"
        options={options}
        active={active}
        onActive={setActive}
        sort={sort}
        onSort={setSort}
        sortOptions={SORTS}
      />
      {list.length === 0 ? (
        <EmptyState
          title="No prototypes match"
          why="Your search or filters don't match any prototype."
          action={
            <Button
              variant="soft"
              highContrast
              onClick={() => {
                setSearch("");
                setActive([]);
                focusById("prototype-search");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <Grid columns={{ initial: "1", sm: "2", lg: "3" }} gap="3">
          {list.map((p) => (
            <PrototypeCard key={p.slug} p={p} />
          ))}
        </Grid>
      )}
    </Flex>
  );
}

const GATE_COLOR = { approved: "grass", skipped: "gray", pending: "amber" };

export function PrototypeDetail({ slug }) {
  const { projects, work, repo } = useHub();
  const p = projects.find((x) => x.slug === slug);
  if (!p) {
    return (
      <EmptyState
        level="h2"
        title="This prototype isn't here"
        why={`There's no project called "${slug}". It may have been renamed or archived.`}
        action={
          <Button asChild variant="soft" highContrast>
            <a href={href("prototypes")}>See all prototypes</a>
          </Button>
        }
      />
    );
  }
  const linked = work.items.filter((i) => i.project === p.slug);
  const fileUrl = (f) => (repo?.url ? `${repo.url}/blob/${repo.branch}/${f}` : null);

  return (
    <Flex direction="column" gap="5">
      <Link href={href("prototypes")} size="2">
        <ArrowLeftIcon aria-hidden /> All prototypes
      </Link>

      <Flex justify="between" align="start" gap="4" wrap="wrap">
        <Box>
          <Flex align="center" gap="2" wrap="wrap">
            <Heading as="h2" size="6">
              {p.name}
            </Heading>
            <PhaseBadge phase={p.phase} />
            {p.sample && (
              <Badge color="gray" variant="outline" highContrast>
                Sample
              </Badge>
            )}
          </Flex>
          <Text size="2" color="gray">
            {p.folder}
          </Text>
        </Box>
        <Flex gap="2" wrap="wrap">
          {p.devUrl && (
            <Button asChild highContrast>
              <a href={p.devUrl} target="_blank" rel="noreferrer">
                Open prototype <ExternalLinkIcon aria-hidden />
              </a>
            </Button>
          )}
          {p.pr && (
            <Button asChild variant="soft" highContrast>
              <a href={p.pr} target="_blank" rel="noreferrer">
                Pull request <ExternalLinkIcon aria-hidden />
              </a>
            </Button>
          )}
        </Flex>
      </Flex>

      <Grid columns={{ initial: "1", md: "3" }} gap="5">
        <Flex direction="column" gap="5" gridColumn={{ md: "span 2" }}>
          <Flex direction="column" gap="3">
            <Callout.Root color={isWaiting(p) ? "amber" : "gray"} variant="surface" highContrast>
              <Callout.Icon>
                <InfoCircledIcon />
              </Callout.Icon>
              <Callout.Text>
                <Strong>Now:</Strong> {p.now || "No status written yet."}
                {isWaiting(p) && (
                  <>
                    <br />
                    <Strong>Waiting on:</Strong> {p.waitingOn}
                  </>
                )}
              </Callout.Text>
            </Callout.Root>
          </Flex>

          <Flex direction="column" gap="3">
            <Heading as="h3" size="4">
              Concepts
            </Heading>
            {p.concepts.length === 0 ? (
              <Text size="2" color="gray">
                No concepts yet. They're drafted in Exploration.
              </Text>
            ) : (
              <Table.Root variant="surface" size="1">
                <Table.Header>
                  <Table.Row>
                    <Table.ColumnHeaderCell>Concept</Table.ColumnHeaderCell>
                    <Table.ColumnHeaderCell>The bet</Table.ColumnHeaderCell>
                    <Table.ColumnHeaderCell>Status</Table.ColumnHeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {p.concepts.map((c) => (
                    <Table.Row key={c.concept}>
                      <Table.RowHeaderCell>
                        <ExternalLink href={fileUrl(c.file)}>
                          {c.concept.toUpperCase()}: {c.name}
                        </ExternalLink>
                      </Table.RowHeaderCell>
                      <Table.Cell>{c.direction}</Table.Cell>
                      <Table.Cell>
                        <Badge variant="soft" color={c.status === "picked" ? "grass" : c.status === "draft" ? "blue" : "gray"} highContrast>
                          {cap(c.status)}
                        </Badge>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
            )}
          </Flex>

          <Flex direction="column" gap="3">
            <Heading as="h3" size="4">
              Decision log
            </Heading>
            {p.decisions.length === 0 ? (
              <Text size="2" color="gray">
                No decisions logged yet.
              </Text>
            ) : (
              [...p.decisions].reverse().map((d, i) => (
                <Card key={i}>
                  <Flex direction="column" gap="2">
                    <Flex align="center" gap="2" wrap="wrap">
                      <Text weight="medium">{d.title}</Text>
                      {d.phase && <PhaseBadge phase={d.phase} />}
                      <Text size="1" color="gray">
                        {d.date}
                      </Text>
                    </Flex>
                    <DataList.Root size="1">
                      {[
                        ["Decided", d.decided],
                        ["Why", d.why],
                        ["Rejected", d.rejected],
                        ["Rule exceptions", d.exceptions],
                        ["By", d.by],
                      ]
                        .filter(([, v]) => v)
                        .map(([k, v]) => (
                          <DataList.Item key={k}>
                            <DataList.Label minWidth="110px">{k}</DataList.Label>
                            <DataList.Value>
                              <Markdown>{v}</Markdown>
                            </DataList.Value>
                          </DataList.Item>
                        ))}
                    </DataList.Root>
                  </Flex>
                </Card>
              ))
            )}
          </Flex>
        </Flex>

        <Flex direction="column" gap="5">
          <Card>
            <DataList.Root size="2" orientation="vertical">
              <DataList.Item>
                <DataList.Label>Ticket</DataList.Label>
                <DataList.Value>{p.ticket || "None"}</DataList.Value>
              </DataList.Item>
              <DataList.Item>
                <DataList.Label>Branch</DataList.Label>
                <DataList.Value>
                  {p.branch ? (
                    <Code highContrast className="hub-break">
                      {p.branch}
                    </Code>
                  ) : (
                    "Not created yet"
                  )}
                </DataList.Value>
              </DataList.Item>
              <DataList.Item>
                <DataList.Label>Mode</DataList.Label>
                <DataList.Value>{p.mode === "ask-first" ? "Asks before every phase" : "Moves on its own"}</DataList.Value>
              </DataList.Item>
              <DataList.Item>
                <DataList.Label>Gates</DataList.Label>
                <DataList.Value>
                  <Flex direction="column" gap="1">
                    {Object.entries(p.gates).map(([g, v]) => (
                      <Flex key={g} gap="2" align="center">
                        <Badge variant="soft" color={GATE_COLOR[v] || "gray"} highContrast>
                          {cap(String(v))}
                        </Badge>
                        <Text size="2">{g}</Text>
                      </Flex>
                    ))}
                  </Flex>
                </DataList.Value>
              </DataList.Item>
            </DataList.Root>
          </Card>

          <Flex direction="column" gap="2">
            <Heading as="h3" size="3">
              Test links
            </Heading>
            {p.testLinks.length === 0 ? (
              <Text size="2" color="gray">
                None yet. The test kit adds them in Test.
              </Text>
            ) : (
              p.testLinks.map((l) => (
                <ExternalLink key={l.url} href={l.url} size="2">
                  {l.label} <ExternalLinkIcon aria-hidden />
                </ExternalLink>
              ))
            )}
            <Text size="1" color="gray">
              {p.testSessions} sessions logged
            </Text>
          </Flex>

          <Flex direction="column" gap="2">
            <Heading as="h3" size="3">
              Audits
            </Heading>
            {p.audits.length === 0 ? (
              <Text size="2" color="gray">
                No audits yet.
              </Text>
            ) : (
              p.audits.map((a) => (
                <Flex key={a.file} align="center" gap="2">
                  {a.verdict && (
                    <Badge variant="soft" color={a.verdict === "PASS" ? "grass" : "red"} highContrast>
                      {a.verdict}
                    </Badge>
                  )}
                  <ExternalLink href={fileUrl(a.file)} size="2">
                    {a.name}
                  </ExternalLink>
                </Flex>
              ))
            )}
          </Flex>

          <Flex direction="column" gap="2">
            <Heading as="h3" size="3">
              Linked work
            </Heading>
            {linked.length === 0 ? (
              <Text size="2" color="gray">
                No open tickets or PRs match this project's ticket or branch.
              </Text>
            ) : (
              linked.map((i) => (
                <ExternalLink key={i.url} href={i.url} size="2">
                  {i.key}: {i.title}
                </ExternalLink>
              ))
            )}
          </Flex>
        </Flex>
      </Grid>

      {p.history && (
        <Flex direction="column" gap="2">
          <Heading as="h3" size="4">
            History
          </Heading>
          <Markdown>{p.history}</Markdown>
        </Flex>
      )}
    </Flex>
  );
}
