// Direction B: Control room. Dark, dense, live: every project, gate and agent step at a
// glance, with ids in monospace. Exploration only (a nested dark Theme is a logged-decision item).
import {
  Avatar,
  Badge,
  Box,
  Card,
  Code,
  Flex,
  Grid,
  Heading,
  IconButton,
  Kbd,
  Link,
  ScrollArea,
  Separator,
  Table,
  Text,
  TextField,
  Theme,
  Tooltip,
} from "@radix-ui/themes";
import { CheckboxIcon, ComponentInstanceIcon, HomeIcon, LayersIcon, MagnifyingGlassIcon, MixIcon, ReaderIcon } from "@radix-ui/react-icons";
import { useHub } from "../components/shared.jsx";
import { PHASES, PHASE_COLOR, PHASE_LABEL, href, isWaiting, timeAgo } from "../lib.js";
import { MiniScreen } from "./MiniScreen.jsx";

const RAIL = [
  [HomeIcon, "Overview", ""],
  [LayersIcon, "Prototypes", "prototypes"],
  [CheckboxIcon, "Work", "work"],
  [MixIcon, "Tools", "tools"],
  [ReaderIcon, "CORE", "core"],
];

// What the agents did, from each project's history and decisions.
function feed(projects) {
  const out = [];
  for (const p of projects) {
    for (const line of (p.history || "").split("\n")) {
      const m = /^-\s*(\d{4}-\d{2}-\d{2}):\s*(.+)$/.exec(line.trim());
      if (m)
        out.push({
          date: m[1],
          text: m[2],
          project: p,
          agent: /journey/i.test(m[2]) ? "journey-mapper" : /test kit|click/i.test(m[2]) ? "test-kit" : /picked|approved/i.test(m[2]) ? "you" : "pm",
        });
    }
    for (const d of p.decisions) out.push({ date: d.date, text: d.title, project: p, agent: (d.by || "").split("·")[0].trim() || "pm" });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);
}

const Dot = ({ color }) => (
  <Box width="var(--space-2)" height="var(--space-2)" flexShrink="0" style={{ borderRadius: "var(--radius-full)", background: `var(--${color}-9)` }} />
);

export function ControlRoom() {
  const { projects, work, core } = useHub();
  const active = projects.filter((p) => p.phase !== "done");
  const waiting = active.filter(isWaiting);
  const events = feed(active);
  const sev = ["blocking", "major", "minor"].map((s) => [s, core.heuristics.filter((h) => h.severity === s).length]);

  return (
    <Theme appearance="dark" accentColor="tomato" grayColor="olive" radius="medium" scaling="90%" panelBackground="solid">
      <Flex minHeight="100vh" style={{ background: "var(--gray-1)" }}>
        {/* Icon rail */}
        <Flex direction="column" align="center" gap="2" py="4" px="2" style={{ borderRight: "1px solid var(--gray-a5)" }}>
          <Avatar size="2" variant="solid" fallback={<ComponentInstanceIcon />} aria-hidden mb="3" />
          {RAIL.map(([Icon, label, to], i) => (
            <Tooltip key={label} content={label} side="right">
              <IconButton asChild size="3" variant={i === 0 ? "soft" : "ghost"} color={i === 0 ? undefined : "gray"} highContrast>
                <a href={href(to)} aria-label={label}>
                  <Icon />
                </a>
              </IconButton>
            </Tooltip>
          ))}
        </Flex>

        <Box flexGrow="1" minWidth="0">
          {/* Command bar */}
          <Flex align="center" gap="4" px="5" py="3" style={{ borderBottom: "1px solid var(--gray-a5)" }}>
            <Text size="2" weight="bold">
              Design hub
            </Text>
            <Code size="1" variant="ghost" color="gray">
              main · {projects.length} projects · {work.items.length} open
            </Code>
            <Box flexGrow="1" maxWidth="480px" ml="auto">
              <TextField.Root size="2" placeholder="Jump to a project, PR or rule…" aria-label="Jump to a project, PR or rule">
                <TextField.Slot>
                  <MagnifyingGlassIcon />
                </TextField.Slot>
                <TextField.Slot>
                  <Kbd>⌘K</Kbd>
                </TextField.Slot>
              </TextField.Root>
            </Box>
          </Flex>

          <Grid columns={{ initial: "1", lg: "1fr 380px" }} style={{ minHeight: "calc(100vh - var(--space-9))" }}>
            <Flex direction="column" gap="5" p="5">
              {/* Phase strip */}
              <Grid columns="5" gap="2">
                {PHASES.slice(0, 5).map((ph) => {
                  const n = active.filter((p) => p.phase === ph).length;
                  return (
                    <Card key={ph} size="1" data-accent-color={PHASE_COLOR[ph]}>
                      <Flex direction="column" gap="1">
                        <Flex align="center" gap="2">
                          <Dot color={PHASE_COLOR[ph] === "gray" ? "gray" : PHASE_COLOR[ph]} />
                          <Text size="1" color="gray">
                            {PHASE_LABEL[ph]}
                          </Text>
                        </Flex>
                        <Text size="7" weight="bold" style={{ fontVariantNumeric: "tabular-nums" }}>
                          {n}
                        </Text>
                      </Flex>
                    </Card>
                  );
                })}
              </Grid>

              {/* Projects table */}
              <Box>
                <Flex justify="between" align="center" mb="2">
                  <Heading as="h2" size="2" weight="medium" color="gray">
                    PROJECTS
                  </Heading>
                  <Text size="1" color="gray">
                    sorted by phase
                  </Text>
                </Flex>
                <Table.Root size="1" variant="surface">
                  <Table.Header>
                    <Table.Row>
                      <Table.ColumnHeaderCell>Id</Table.ColumnHeaderCell>
                      <Table.ColumnHeaderCell>Project</Table.ColumnHeaderCell>
                      <Table.ColumnHeaderCell>Phase</Table.ColumnHeaderCell>
                      <Table.ColumnHeaderCell>Gates</Table.ColumnHeaderCell>
                      <Table.ColumnHeaderCell>Screen</Table.ColumnHeaderCell>
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {[...active]
                      .sort((a, b) => b.phaseIndex - a.phaseIndex)
                      .map((p) => (
                        <Table.Row key={p.slug} align="center">
                          <Table.Cell>
                            <Code size="1" variant="ghost" color="gray" highContrast>
                              {p.ticket}
                            </Code>
                          </Table.Cell>
                          <Table.RowHeaderCell>
                            <Link href={href("prototypes", p.slug)} size="2" weight="medium" highContrast underline="hover">
                              {p.name.replace(" (sample)", "")}
                            </Link>
                            <Text as="div" size="1" color="gray">
                              {p.now}
                            </Text>
                          </Table.RowHeaderCell>
                          <Table.Cell>
                            <Badge variant="soft" color={PHASE_COLOR[p.phase]} highContrast>
                              {PHASE_LABEL[p.phase]}
                            </Badge>
                          </Table.Cell>
                          <Table.Cell>
                            <Flex gap="1">
                              {Object.entries(p.gates).map(([g, v]) => (
                                <Tooltip key={g} content={`${g}: ${v}`}>
                                  <Box>
                                    <Dot color={v === "approved" ? "grass" : v === "pending" && isWaiting(p) && p.waitingOn.includes(g) ? "amber" : "gray"} />
                                  </Box>
                                </Tooltip>
                              ))}
                            </Flex>
                          </Table.Cell>
                          <Table.Cell>
                            <Box width="calc(var(--space-9) * 1.6)">
                              <MiniScreen
                                slug={p.slug}
                                accent={PHASE_COLOR[p.phase] === "gray" ? "tomato" : PHASE_COLOR[p.phase]}
                                height="calc(var(--space-9) * 1)"
                              />
                            </Box>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                  </Table.Body>
                </Table.Root>
              </Box>

              {/* Rules and PRs */}
              <Grid columns={{ initial: "1", md: "1fr 1fr" }} gap="4">
                <Card size="2">
                  <Heading as="h2" size="2" weight="medium" color="gray" mb="3">
                    CORE · {core.heuristics.length} HEURISTICS
                  </Heading>
                  <Flex direction="column" gap="2">
                    {sev.map(([s, n]) => (
                      <Flex key={s} align="center" gap="3">
                        <Text size="1" color="gray" style={{ width: "var(--space-9)" }}>
                          {s}
                        </Text>
                        <Box flexGrow="1" height="var(--space-2)" style={{ background: "var(--gray-a3)", borderRadius: "var(--radius-1)" }}>
                          <Box
                            height="100%"
                            style={{
                              width: `${(n / core.heuristics.length) * 100}%`,
                              background: `var(--${s === "blocking" ? "red" : s === "major" ? "orange" : "gray"}-9)`,
                              borderRadius: "var(--radius-1)",
                            }}
                          />
                        </Box>
                        <Code size="1" variant="ghost">
                          {n}
                        </Code>
                      </Flex>
                    ))}
                  </Flex>
                </Card>
                <Card size="2">
                  <Heading as="h2" size="2" weight="medium" color="gray" mb="3">
                    OPEN PRS
                  </Heading>
                  <Flex direction="column" gap="2">
                    {work.items.slice(0, 4).map((i) => (
                      <Flex key={i.url} gap="2" align="center">
                        <Code size="1" variant="ghost" color="gray">
                          #{i.key.split("#")[1]}
                        </Code>
                        <Link href={i.url} target="_blank" rel="noreferrer" size="1" highContrast truncate>
                          {i.title}
                        </Link>
                        <Text size="1" color="gray" ml="auto" style={{ whiteSpace: "nowrap" }}>
                          {timeAgo(i.updatedAt)}
                        </Text>
                      </Flex>
                    ))}
                  </Flex>
                </Card>
              </Grid>
            </Flex>

            {/* Right column: needs you, then the agent feed */}
            <Flex direction="column" style={{ borderLeft: "1px solid var(--gray-a5)", background: "var(--gray-2)" }}>
              <Box p="4">
                <Flex align="center" gap="2" mb="3">
                  <Dot color="amber" />
                  <Heading as="h2" size="2" weight="medium">
                    Needs you ({waiting.length})
                  </Heading>
                </Flex>
                <Flex direction="column" gap="2">
                  {waiting.map((p) => (
                    <Card key={p.slug} asChild size="1">
                      <a href={href("prototypes", p.slug)}>
                        <Flex justify="between" gap="2">
                          <Text size="2" weight="medium">
                            {p.name.replace(" (sample)", "")}
                          </Text>
                          <Code size="1" variant="ghost" color="gray">
                            {p.ticket}
                          </Code>
                        </Flex>
                        <Text as="p" size="1" color="gray" mt="1">
                          {p.waitingOn}
                        </Text>
                      </a>
                    </Card>
                  ))}
                </Flex>
              </Box>
              <Separator size="4" />
              <Box p="4" flexGrow="1">
                <Heading as="h2" size="2" weight="medium" mb="3">
                  Agent activity
                </Heading>
                <ScrollArea type="auto" style={{ maxHeight: "calc(var(--space-9) * 9)" }}>
                  <Flex direction="column" gap="3" pr="3">
                    {events.map((e, i) => (
                      <Flex key={i} gap="3" align="start">
                        <Code size="1" variant="ghost" color="gray" style={{ whiteSpace: "nowrap" }}>
                          {e.date.slice(5)}
                        </Code>
                        <Box>
                          <Text size="1">
                            <Code size="1" variant="soft" color={e.agent === "you" || e.agent === "person" ? "amber" : "gray"} highContrast>
                              {e.agent === "person" ? "you" : e.agent}
                            </Code>{" "}
                            {e.text}
                          </Text>
                          <Text as="div" size="1" color="gray">
                            {e.project.ticket} · {e.project.name.replace(" (sample)", "")}
                          </Text>
                        </Box>
                      </Flex>
                    ))}
                  </Flex>
                </ScrollArea>
              </Box>
            </Flex>
          </Grid>
        </Box>
      </Flex>
    </Theme>
  );
}
