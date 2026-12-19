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
  Tabs,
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
import {
  EmptyState,
  FilterBar,
  applyFilters,
} from "../components/organisms.jsx";
import { JourneyMap } from "../components/JourneyMap.jsx";
import { ConceptCard } from "./Concept.jsx";
import {
  Command,
  ExternalLink,
  IconTile,
  Markdown,
  Masonry,
  PageHeader,
  PhaseBadge,
  PhaseStepper,
  Pin,
  PinGlyph,
  focusById,
  useHub,
} from "../components/shared.jsx";
import {
  PHASES,
  PHASE_LABEL,
  cap,
  href,
  isWaiting,
  matches,
  useSessionState,
} from "../lib.js";

const SORTS = [
  { value: "phase", label: "Furthest along" },
  { value: "newest", label: "Newest" },
  { value: "name", label: "Name" },
];

/** The top of a prototype card: a screenshot when project.md names one, else a gray wash (accent when it waits on someone). */
function Cover({ p, tall }) {
  return (
    <Box
      position="relative"
      height={tall ? "calc(var(--space-9) * 3)" : "calc(var(--space-9) * 1.75)"}
      className="hub-cover"
      data-accent-color={isWaiting(p) ? undefined : "gray"}
    >
      {p.cover ? (
        <img src={p.cover} alt="" className="hub-cover-image" />
      ) : (
        <Flex position="absolute" bottom="0" left="0" p="3" gap="1" aria-hidden>
          {p.concepts.map((c) => (
            <Avatar
              key={c.concept}
              size="2"
              variant="soft"
              color={c.status === "picked" ? undefined : "gray"}
              highContrast
              fallback={c.concept.toUpperCase()}
            />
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

/** A prototype as a pin: its screen on a tile, phase over the top, name and status underneath. */
export function PrototypeCard({ p, level = "h2", index }) {
  const waiting = isWaiting(p);
  return (
    <Pin
      href={href("prototypes", p.slug)}
      level={level}
      index={index}
      accent={waiting}
      media={
        p.cover ? (
          <Box className="hub-pin-shot">
            <img src={p.cover} alt="" />
          </Box>
        ) : (
          <PinGlyph
            icon={<LayersIcon />}
            big={p.ticket || PHASE_LABEL[p.phase]}
            small={`${p.concepts.length} concepts`}
          />
        )
      }
      overlay={<PhaseBadge phase={p.phase} />}
      corner={
        waiting ? (
          <Badge variant="solid" highContrast>
            Needs you
          </Badge>
        ) : (
          p.sample && (
            <Badge variant="soft" color="gray" highContrast>
              Sample
            </Badge>
          )
        )
      }
      title={p.name}
      meta={[
        p.ticket,
        `${p.concepts.length} concepts`,
        `${p.testSessions} test sessions`,
      ]
        .filter(Boolean)
        .join(" · ")}
      description={
        waiting
          ? `Waiting on: ${p.waitingOn}`
          : p.now || "No status written yet."
      }
    />
  );
}

function Board({ list }) {
  return (
    <ScrollArea type="auto" scrollbars="horizontal">
      <Grid columns="repeat(5, minmax(220px, 1fr))" gap="5" pb="3">
        {PHASES.slice(0, 5).map((ph) => {
          const inPhase = list.filter((p) => p.phase === ph);
          return (
            <Flex key={ph} direction="column" gap="4">
              <Flex align="center" justify="between">
                <Heading as="h2" size="2">
                  {PHASE_LABEL[ph]}
                </Heading>
                <Badge variant="soft" radius="full" color="gray" highContrast>
                  {inPhase.length}
                </Badge>
              </Flex>
              {inPhase.length === 0 ? (
                <Text size="1" color="gray">
                  Nothing in {PHASE_LABEL[ph]}
                </Text>
              ) : (
                inPhase.map((p) => (
                  <PrototypeCard key={p.slug} p={p} level="h3" />
                ))
              )}
            </Flex>
          );
        })}
      </Grid>
    </ScrollArea>
  );
}

export function Prototypes({ phase }) {
  const { projects: all } = useHub();
  // A phase from the sidebar (#/prototypes/phase/<phase>) narrows the page to that phase.
  const projects = phase ? all.filter((p) => p.phase === phase) : all;
  const [search, setSearch] = useSessionState("hub.prototypes.search", "");
  const [active, setActive] = useSessionState("hub.prototypes.filters", []);
  const [sort, setSort] = useSessionState("hub.prototypes.sort", "phase");
  const [view, setView] = useSessionState("hub.prototypes.view2", "pins");

  const options = useMemo(
    () => [
      ...PHASES.filter((ph) => projects.some((p) => p.phase === ph)).map(
        (ph) => ({ group: "Phase", value: ph, label: PHASE_LABEL[ph] }),
      ),
      { group: "Status", value: "waiting", label: "Waiting on someone" },
    ],
    [projects],
  );

  const list = applyFilters(
    projects.filter((p) => matches(search, p.name, p.ticket, p.slug, p.now)),
    active,
    (p, group) =>
      group === "Phase" ? [p.phase] : isWaiting(p) ? ["waiting"] : [],
  ).sort((a, b) =>
    sort === "name"
      ? a.name.localeCompare(b.name)
      : sort === "newest"
        ? (b.created || "").localeCompare(a.created || "")
        : b.phaseIndex - a.phaseIndex,
  );

  const header = (
    <PageHeader
      eyebrow={phase ? "Prototypes" : undefined}
      title={
        phase
          ? phase === "done"
            ? "Shipped"
            : PHASE_LABEL[phase] || "Prototypes"
          : "Prototypes"
      }
      actions={
        projects.length > 0 && (
          <SegmentedControl.Root
            value={view}
            onValueChange={setView}
            aria-label="View"
          >
            <SegmentedControl.Item value="pins">Pins</SegmentedControl.Item>
            <SegmentedControl.Item value="board">
              By phase
            </SegmentedControl.Item>
          </SegmentedControl.Root>
        )
      }
    >
      {phase ? (
        <>
          {phase === "done"
            ? "Prototypes whose pull request merged."
            : `Prototypes in ${PHASE_LABEL[phase] || phase} right now.`}{" "}
          <Link href={href("prototypes")}>See all prototypes</Link>
        </>
      ) : (
        "Every design project the pipeline runs, with its phase, tests and decisions."
      )}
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
            title={
              phase
                ? `Nothing in ${PHASE_LABEL[phase] || phase}`
                : "No prototypes yet"
            }
            why={
              phase
                ? "No prototype is in this phase right now. The others are under Prototypes."
                : "Every design project the pipeline runs shows up here, with its phase, test links and decision log. Start one in Claude Code."
            }
            action={
              <Command>
                /discovery &lt;ticket, research file or problem&gt;
              </Command>
            }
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
        sort={view === "pins" ? sort : undefined}
        onSort={setSort}
        sortOptions={view === "pins" ? SORTS : undefined}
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
        <Masonry>
          {list.map((p) => (
            <PrototypeCard key={p.slug} p={p} />
          ))}
        </Masonry>
      )}
    </Flex>
  );
}

/** A titled card for one part of a page. */
function Panel({ title, icon, children }) {
  return (
    <Card size="3">
      <Flex direction="column" gap="4">
        <Flex align="center" gap="3">
          <IconTile icon={icon} size="2" />
          <Heading as="h2" size="4">
            {title}
          </Heading>
        </Flex>
        {children}
      </Flex>
    </Card>
  );
}

const GATE_COLOR = { approved: "gray", skipped: "gray", pending: undefined };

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
  const fileUrl = (f) =>
    repo?.url ? `${repo.url}/blob/${repo.branch}/${f}` : null;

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
                  <Code
                    variant="ghost"
                    color="gray"
                    highContrast
                    className="hub-break"
                  >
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
                <Button
                  asChild
                  size="3"
                  variant="outline"
                  color="gray"
                  highContrast
                >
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

      {
        <Callout.Root
          color={isWaiting(p) ? undefined : "gray"}
          variant={isWaiting(p) ? "soft" : "surface"}
          highContrast
          size="2"
        >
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
      }

      <Tabs.Root
        defaultValue={
          p.concepts.length > 0 && ["exploration", "test"].includes(p.phase)
            ? "concepts"
            : p.phase === "discovery" && p.discovery?.journey
              ? "journey"
              : "overview"
        }
      >
        <Tabs.List aria-label="Prototype">
          {p.concepts.length > 0 && (
            <Tabs.Trigger value="concepts">
              Concepts
              <Badge ml="2" size="1" variant="soft" color="gray" highContrast>
                {p.concepts.length}
              </Badge>
            </Tabs.Trigger>
          )}
          <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
          {p.discovery?.journey && (
            <Tabs.Trigger value="journey">Journey map</Tabs.Trigger>
          )}
          {p.discovery?.brief && (
            <Tabs.Trigger value="brief">Brief</Tabs.Trigger>
          )}
          {p.discovery?.states && (
            <Tabs.Trigger value="states">
              States
              {p.discovery.stateCount > 0 && (
                <Badge ml="2" size="1" variant="soft" color="gray" highContrast>
                  {p.discovery.stateCount}
                </Badge>
              )}
            </Tabs.Trigger>
          )}
        </Tabs.List>
        <Box pt="5">
          {p.concepts.length > 0 && (
            <Tabs.Content value="concepts">
              <Masonry>
                {p.concepts.map((c) => (
                  <ConceptCard key={c.concept} p={p} c={c} />
                ))}
              </Masonry>
            </Tabs.Content>
          )}
          <Tabs.Content value="overview">
            <Grid columns={{ initial: "1", md: "3" }} gap="4" align="start">
              <Flex direction="column" gap="4" gridColumn={{ md: "span 2" }}>
                <Panel title="Concepts" icon={<LayersIcon />}>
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
                            variant="soft"
                            color={c.status === "picked" ? undefined : "gray"}
                            highContrast
                            fallback={c.concept.toUpperCase()}
                            aria-hidden
                          />
                          <Box flexGrow="1" minWidth="0">
                            <Link
                              href={href("prototypes", p.slug, "concept", c.concept)}
                              weight="medium"
                              highContrast
                              underline="hover"
                              size="2"
                            >
                              {c.name}
                            </Link>
                            <Text as="p" size="2" color="gray">
                              {c.direction || "No bet written yet."}
                            </Text>
                          </Box>
                          <Badge
                            variant="soft"
                            highContrast
                            color={c.status === "picked" ? undefined : "gray"}
                          >
                            {cap(c.status)}
                          </Badge>
                        </Flex>
                      ))}
                    </Flex>
                  )}
                </Panel>

                <Panel title="Decision log" icon={<ChatBubbleIcon />}>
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
                                  <DataList.Label minWidth="110px">
                                    {k}
                                  </DataList.Label>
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
                  <Panel title="History" icon={<ClockIcon />}>
                    <Markdown>{p.history}</Markdown>
                  </Panel>
                )}
              </Flex>

              <Flex direction="column" gap="4">
                <Panel title="Gates" icon={<CheckCircledIcon />}>
                  <Flex direction="column" gap="2">
                    {Object.entries(p.gates).map(([g, v]) => (
                      <Flex key={g} gap="2" align="center" justify="between">
                        <Text size="2">{g}</Text>
                        <Badge
                          variant="soft"
                          highContrast
                          color={v in GATE_COLOR ? GATE_COLOR[v] : "gray"}
                        >
                          {cap(String(v))}
                        </Badge>
                      </Flex>
                    ))}
                    <Text size="1" color="gray" mt="1">
                      {p.mode === "ask-first"
                        ? "Asks before every phase."
                        : "Moves on its own between gates."}
                    </Text>
                  </Flex>
                </Panel>

                <Panel title="Testing" icon={<TargetIcon />}>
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
                      {p.testSessions}{" "}
                      {p.testSessions === 1 ? "session" : "sessions"} logged
                    </Text>
                  </Flex>
                </Panel>

                <Panel title="Audits" icon={<ReaderIcon />}>
                  {p.audits.length === 0 ? (
                    <Text size="2" color="gray">
                      No audits yet.
                    </Text>
                  ) : (
                    <Flex direction="column" gap="2">
                      {p.audits.map((a) => (
                        <Flex
                          key={a.file}
                          align="center"
                          justify="between"
                          gap="2"
                        >
                          <ExternalLink href={fileUrl(a.file)} size="2">
                            {a.name}
                          </ExternalLink>
                          {a.verdict && (
                            <Badge
                              variant="soft"
                              highContrast
                              color={a.verdict === "PASS" ? "gray" : undefined}
                            >
                              {a.verdict}
                            </Badge>
                          )}
                        </Flex>
                      ))}
                    </Flex>
                  )}
                </Panel>

                <Panel title="Linked work" icon={<CheckboxIcon />}>
                  {linked.length === 0 ? (
                    <Text size="2" color="gray">
                      No open tickets or PRs match this project's ticket or
                      branch.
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
          </Tabs.Content>
          {p.discovery?.journey && (
            <Tabs.Content value="journey">
              <Flex direction="column" gap="5">
                {p.discovery.journey.trigger && (
                  <Text size="3">
                    <Strong>Starts when:</Strong>{" "}
                    {p.discovery.journey.trigger.replace(/\*\*/g, "")}
                  </Text>
                )}
                <JourneyMap journey={p.discovery.journey} />
                <Grid columns={{ initial: "1", md: "2" }} gap="4" align="start">
                  {p.discovery.journey.questions && (
                    <Panel title="Questions for you" icon={<ChatBubbleIcon />}>
                      <Markdown>{p.discovery.journey.questions}</Markdown>
                    </Panel>
                  )}
                  {p.discovery.journey.gaps && (
                    <Panel
                      title="Gaps in the research"
                      icon={<InfoCircledIcon />}
                    >
                      <Markdown>{p.discovery.journey.gaps}</Markdown>
                    </Panel>
                  )}
                </Grid>
              </Flex>
            </Tabs.Content>
          )}
          {p.discovery?.brief && (
            <Tabs.Content value="brief">
              <Card size="3">
                <Markdown file={`${p.folder}/brief.md`}>
                  {p.discovery.brief}
                </Markdown>
              </Card>
            </Tabs.Content>
          )}
          {p.discovery?.states && (
            <Tabs.Content value="states">
              <Card size="3">
                <Markdown file={`${p.folder}/states.md`}>
                  {p.discovery.states}
                </Markdown>
              </Card>
            </Tabs.Content>
          )}
        </Box>
      </Tabs.Root>
    </Flex>
  );
}
