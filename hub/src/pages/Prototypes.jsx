import { useMemo } from "react";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Callout,
  Card,
  Code,
  DataList,
  Flex,
  Grid,
  Heading,
  Inset,
  Link,
  ScrollArea,
  SegmentedControl,
  Separator,
  Strong,
  Table,
  Text,
} from "@radix-ui/themes";
import {
  ArrowLeftIcon,
  ChatBubbleIcon,
  CheckboxIcon,
  CheckCircledIcon,
  ClockIcon,
  ExternalLinkIcon,
  InfoCircledIcon,
  LayersIcon,
  ReaderIcon,
  TargetIcon,
} from "@radix-ui/react-icons";
import { EmptyState, FilterBar, applyFilters } from "../components/organisms.jsx";
import { Command, ExternalLink, IconTile, Markdown, PageHeader, PhaseBadge, PhaseStepper, focusById, useHub } from "../components/shared.jsx";
import { PHASES, PHASE_COLOR, PHASE_LABEL, cap, href, isWaiting, matches, useSessionState } from "../lib.js";

const SORTS = [
  { value: "phase", label: "Furthest along" },
  { value: "newest", label: "Newest" },
  { value: "name", label: "Name" },
];

const accentFor = (phase) => (PHASE_COLOR[phase] === "gray" ? "gray" : PHASE_COLOR[phase]);

/** The top of a prototype card: a screenshot when project.md names one, else a gradient in the phase's color. */
function Cover({ p, tall }) {
  return (
    <Box
      position="relative"
      height={tall ? "calc(var(--space-9) * 3)" : "calc(var(--space-9) * 1.75)"}
      className="hub-cover"
      data-accent-color={accentFor(p.phase)}
    >
      {p.cover ? (
        <img src={p.cover} alt="" className="hub-cover-image" />
      ) : (
        <Flex position="absolute" bottom="0" left="0" p="3" gap="1" aria-hidden>
          {p.concepts.map((c) => (
            <Avatar key={c.concept} size="2" variant={c.status === "picked" ? "solid" : "soft"} highContrast fallback={c.concept.toUpperCase()} />
          ))}
        </Flex>
      )}
      <Flex position="absolute" top="0" right="0" p="3" gap="1">
        {p.sample && (
          <Badge color="gray" variant="surface" highContrast>
            Sample
          </Badge>
        )}
        <PhaseBadge phase={p.phase} />
      </Flex>
    </Box>
  );
}

function PrototypeCard({ p, compact, level = "h2" }) {
  return (
    <Card asChild size="2">
      <a href={href("prototypes", p.slug)}>
        <Flex direction="column" gap="3" height="100%">
          <Inset side="top" pb="current">
            <Cover p={p} />
          </Inset>
          <Box minWidth="0">
            <Heading as={level} size="3">
              {p.name}
            </Heading>
            <Text size="1" color="gray">
              {[p.ticket, p.created].filter(Boolean).join(" · ") || p.slug}
            </Text>
          </Box>
          {!compact && <Text size="2">{p.now || "No status written yet."}</Text>}
          {isWaiting(p) && (
            <Callout.Root size="1" color="amber" variant="surface" highContrast>
              <Callout.Text>{p.waitingOn}</Callout.Text>
            </Callout.Root>
          )}
          <Box mt="auto">
            <PhaseStepper phase={p.phase} />
          </Box>
          <Text size="1" color="gray">
            {p.concepts.length} concepts · {p.testSessions} sessions · {p.decisions.length} decisions
          </Text>
        </Flex>
      </a>
    </Card>
  );
}

function Board({ list }) {
  return (
    <ScrollArea type="auto" scrollbars="horizontal">
      <Grid columns="repeat(5, minmax(220px, 1fr))" gap="3" pb="3">
        {PHASES.slice(0, 5).map((ph) => {
          const inPhase = list.filter((p) => p.phase === ph);
          return (
            <Flex key={ph} direction="column" gap="3" p="3" className="hub-column">
              <Flex align="center" justify="between">
                <Heading as="h2" size="2">
                  {PHASE_LABEL[ph]}
                </Heading>
                <Badge variant="soft" radius="full" color={PHASE_COLOR[ph]} highContrast>
                  {inPhase.length}
                </Badge>
              </Flex>
              {inPhase.length === 0 ? (
                <Text size="1" color="gray">
                  Nothing in {PHASE_LABEL[ph]}
                </Text>
              ) : (
                inPhase.map((p) => <PrototypeCard key={p.slug} p={p} compact level="h3" />)
              )}
            </Flex>
          );
        })}
      </Grid>
    </ScrollArea>
  );
}

export function Prototypes() {
  const { projects } = useHub();
  const [search, setSearch] = useSessionState("hub.prototypes.search", "");
  const [active, setActive] = useSessionState("hub.prototypes.filters", []);
  const [sort, setSort] = useSessionState("hub.prototypes.sort", "phase");
  const [view, setView] = useSessionState("hub.prototypes.view", "board");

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

  const header = (
    <PageHeader
      title="Prototypes"
      actions={
        projects.length > 0 && (
          <SegmentedControl.Root value={view} onValueChange={setView} aria-label="View">
            <SegmentedControl.Item value="board">Board</SegmentedControl.Item>
            <SegmentedControl.Item value="grid">Grid</SegmentedControl.Item>
          </SegmentedControl.Root>
        )
      }
    >
      Every design project the pipeline runs, with its phase, tests and decisions.
    </PageHeader>
  );

  if (projects.length === 0) {
    return (
      <Flex direction="column" gap="5">
        {header}
        <Card size="3">
          <EmptyState
            level="h2"
            icon={<LayersIcon />}
            title="No prototypes yet"
            why="Every design project the pipeline runs shows up here, with its phase, test links and decision log. Start one in Claude Code."
            action={<Command>/discovery &lt;ticket, research file or problem&gt;</Command>}
          />
        </Card>
      </Flex>
    );
  }

  return (
    <Flex direction="column" gap="5">
      {header}
      <FilterBar
        search={search}
        onSearch={setSearch}
        searchId="prototype-search"
        searchLabel="Search prototypes by name, ticket or status"
        options={options}
        active={active}
        onActive={setActive}
        sort={view === "grid" ? sort : undefined}
        onSort={setSort}
        sortOptions={view === "grid" ? SORTS : undefined}
      />
      {list.length === 0 ? (
        <EmptyState
          level="h2"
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
      ) : view === "board" ? (
        <Board list={list} />
      ) : (
        <Grid columns={{ initial: "1", sm: "2", lg: "3" }} gap="4">
          {list.map((p) => (
            <PrototypeCard key={p.slug} p={p} />
          ))}
        </Grid>
      )}
    </Flex>
  );
}

/** A titled card for one part of a page. */
function Panel({ title, icon, color, children }) {
  return (
    <Card size="3">
      <Flex direction="column" gap="4">
        <Flex align="center" gap="3">
          <IconTile icon={icon} color={color} size="2" />
          <Heading as="h2" size="4">
            {title}
          </Heading>
        </Flex>
        {children}
      </Flex>
    </Card>
  );
}

const GATE_COLOR = { approved: "grass", skipped: "gray", pending: "amber" };

export function PrototypeDetail({ slug }) {
  const { projects, work, repo } = useHub();
  const p = projects.find((x) => x.slug === slug);
  if (!p) {
    return (
      <EmptyState
        level="h1"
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

      <Card size="3">
        <Flex direction="column" gap="5">
          <Inset side="top" pb="current">
            <Cover p={p} tall />
          </Inset>
          <Flex justify="between" align="start" gap="4" wrap="wrap">
            <Box>
              <Heading as="h1" size="8">
                {p.name}
              </Heading>
              <Flex gap="3" mt="2" align="center" wrap="wrap">
                {p.ticket && (
                  <Badge variant="soft" color="gray" highContrast>
                    {p.ticket}
                  </Badge>
                )}
                {p.branch && (
                  <Code variant="ghost" color="gray" highContrast className="hub-break">
                    {p.branch}
                  </Code>
                )}
                <Text size="2" color="gray">
                  Started {p.created}
                </Text>
              </Flex>
            </Box>
            <Flex gap="2" wrap="wrap">
              {p.devUrl && (
                <Button asChild size="3" variant="soft" highContrast>
                  <a href={p.devUrl} target="_blank" rel="noreferrer">
                    Open prototype <ExternalLinkIcon aria-hidden />
                  </a>
                </Button>
              )}
              {p.pr && (
                <Button asChild size="3" variant="outline" color="gray" highContrast>
                  <a href={p.pr} target="_blank" rel="noreferrer">
                    Pull request <ExternalLinkIcon aria-hidden />
                  </a>
                </Button>
              )}
            </Flex>
          </Flex>
          <PhaseStepper phase={p.phase} labels />
        </Flex>
      </Card>

      <Grid columns={{ initial: "1", md: "3" }} gap="4" align="start">
        <Flex direction="column" gap="4" gridColumn={{ md: "span 2" }}>
          <Callout.Root color={isWaiting(p) ? "amber" : "gray"} variant="surface" highContrast size="2">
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

          <Panel title="Concepts" icon={<LayersIcon />} color="tomato">
            {p.concepts.length === 0 ? (
              <Text size="2" color="gray">
                No concepts yet. They're drafted in Exploration.
              </Text>
            ) : (
              <Flex direction="column" gap="3">
                {p.concepts.map((c) => (
                  <Flex key={c.concept} align="center" gap="3">
                    <Avatar
                      size="3"
                      variant={c.status === "picked" ? "solid" : "soft"}
                      color={c.status === "picked" ? undefined : "gray"}
                      highContrast
                      fallback={c.concept.toUpperCase()}
                      aria-hidden
                    />
                    <Box flexGrow="1" minWidth="0">
                      <ExternalLink href={fileUrl(c.file)} weight="medium" highContrast underline="hover" size="2">
                        {c.name}
                      </ExternalLink>
                      <Text as="p" size="2" color="gray">
                        {c.direction || "No bet written yet."}
                      </Text>
                    </Box>
                    <Badge variant="soft" highContrast color={c.status === "picked" ? "grass" : c.status === "draft" ? "blue" : "gray"}>
                      {cap(c.status)}
                    </Badge>
                  </Flex>
                ))}
              </Flex>
            )}
          </Panel>

          <Panel title="Decision log" icon={<ChatBubbleIcon />} color="blue">
            {p.decisions.length === 0 ? (
              <Text size="2" color="gray">
                No decisions logged yet.
              </Text>
            ) : (
              <Flex direction="column" gap="4">
                {[...p.decisions].reverse().map((d, i) => (
                  <Box key={i}>
                    {i > 0 && <Separator size="4" mb="4" />}
                    <Flex align="center" gap="2" wrap="wrap" mb="2">
                      <Text weight="bold" size="3">
                        {d.title}
                      </Text>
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
                  </Box>
                ))}
              </Flex>
            )}
          </Panel>

          {p.history && (
            <Panel title="History" icon={<ClockIcon />} color="gray">
              <Markdown>{p.history}</Markdown>
            </Panel>
          )}
        </Flex>

        <Flex direction="column" gap="4">
          <Panel title="Gates" icon={<CheckCircledIcon />} color="grass">
            <Flex direction="column" gap="2">
              {Object.entries(p.gates).map(([g, v]) => (
                <Flex key={g} gap="2" align="center" justify="between">
                  <Text size="2">{g}</Text>
                  <Badge variant="soft" highContrast color={GATE_COLOR[v] || "gray"}>
                    {cap(String(v))}
                  </Badge>
                </Flex>
              ))}
              <Text size="1" color="gray" mt="1">
                {p.mode === "ask-first" ? "Asks before every phase." : "Moves on its own between gates."}
              </Text>
            </Flex>
          </Panel>

          <Panel title="Testing" icon={<TargetIcon />} color="amber">
            <Flex direction="column" gap="2">
              {p.testLinks.length === 0 ? (
                <Text size="2" color="gray">
                  No test links yet. The test kit adds them in Test.
                </Text>
              ) : (
                p.testLinks.map((l) => (
                  <ExternalLink key={l.url} href={l.url} size="2">
                    {l.label} <ExternalLinkIcon aria-hidden />
                  </ExternalLink>
                ))
              )}
              <Text size="1" color="gray">
                {p.testSessions} {p.testSessions === 1 ? "session" : "sessions"} logged
              </Text>
            </Flex>
          </Panel>

          <Panel title="Audits" icon={<ReaderIcon />} color="violet">
            {p.audits.length === 0 ? (
              <Text size="2" color="gray">
                No audits yet.
              </Text>
            ) : (
              <Flex direction="column" gap="2">
                {p.audits.map((a) => (
                  <Flex key={a.file} align="center" justify="between" gap="2">
                    <ExternalLink href={fileUrl(a.file)} size="2">
                      {a.name}
                    </ExternalLink>
                    {a.verdict && (
                      <Badge variant="soft" highContrast color={a.verdict === "PASS" ? "grass" : "red"}>
                        {a.verdict}
                      </Badge>
                    )}
                  </Flex>
                ))}
              </Flex>
            )}
          </Panel>

          <Panel title="Linked work" icon={<CheckboxIcon />} color="blue">
            {linked.length === 0 ? (
              <Text size="2" color="gray">
                No open tickets or PRs match this project's ticket or branch.
              </Text>
            ) : (
              <Flex direction="column" gap="2">
                {linked.map((i) => (
                  <ExternalLink key={i.url} href={i.url} size="2">
                    {i.key}: {i.title}
                  </ExternalLink>
                ))}
              </Flex>
            )}
          </Panel>
        </Flex>
      </Grid>
    </Flex>
  );
}
