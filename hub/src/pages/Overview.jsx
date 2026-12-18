import { Badge, Box, Card, Flex, Grid, Heading, Link, Separator, Text } from "@radix-ui/themes";
import { ArrowRightIcon, BellIcon, CheckboxIcon, ExclamationTriangleIcon, LayersIcon, MixIcon, ReaderIcon } from "@radix-ui/react-icons";
import { Command, IconTile, PageHeader, Person, PhaseBadge, PhaseStepper, useHub } from "../components/shared.jsx";
import { PHASES, PHASE_COLOR, PHASE_LABEL, href, isWaiting, timeAgo } from "../lib.js";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function Stat({ label, value, detail, to, icon, color }) {
  return (
    <Card asChild size="2">
      <a href={to}>
        <Flex direction="column" gap="3">
          <Flex justify="between" align="start">
            <IconTile icon={icon} color={color} />
            <Text color="gray" aria-hidden>
              <ArrowRightIcon />
            </Text>
          </Flex>
          <Box>
            <Text as="p" size="8" weight="bold">
              {value}
            </Text>
            <Text as="p" size="2" weight="medium">
              {label}
            </Text>
            <Text as="p" size="1" color="gray">
              {detail}
            </Text>
          </Box>
        </Flex>
      </a>
    </Card>
  );
}

/** Every prototype in flight, in a column for its phase. */
function PipelineBoard({ projects }) {
  return (
    <Card size="3">
      <Flex direction="column" gap="4">
        <Flex justify="between" align="center">
          <Heading as="h2" size="4">
            Pipeline
          </Heading>
          <Link href={href("prototypes")} size="2">
            All prototypes <ArrowRightIcon aria-hidden />
          </Link>
        </Flex>
        <Grid columns={{ initial: "1", sm: "5" }} gap="3">
          {PHASES.slice(0, 5).map((ph) => {
            const inPhase = projects.filter((p) => p.phase === ph);
            return (
              <Flex key={ph} direction="column" gap="2">
                <Flex align="center" gap="2">
                  <Badge variant="soft" radius="full" color={PHASE_COLOR[ph]} highContrast>
                    {inPhase.length}
                  </Badge>
                  <Text size="2" weight="medium">
                    {PHASE_LABEL[ph]}
                  </Text>
                </Flex>
                {inPhase.length === 0 ? (
                  <Text size="1" color="gray">
                    Nothing here
                  </Text>
                ) : (
                  inPhase.map((p) => (
                    <Card key={p.slug} asChild variant="surface" size="1">
                      <a href={href("prototypes", p.slug)}>
                        <Flex direction="column" gap="1">
                          <Text size="2" weight="medium">
                            {p.name}
                          </Text>
                          <Text size="1" color="gray">
                            {p.ticket || p.created}
                          </Text>
                        </Flex>
                      </a>
                    </Card>
                  ))
                )}
              </Flex>
            );
          })}
        </Grid>
      </Flex>
    </Card>
  );
}

export function Overview() {
  const { projects, work, tools, core } = useHub();
  const active = projects.filter((p) => p.phase !== "done");
  const waiting = active.filter(isWaiting);
  const prs = work.items.filter((i) => i.kind === "pr").length;
  const rules = core.heuristics.length + core.organisms.reduce((n, o) => n + o.rules.length, 0);
  const sample = projects.some((p) => p.sample);

  return (
    <Flex direction="column" gap="6">
      <PageHeader eyebrow={greeting()} title="Design hub">
        {waiting.length
          ? `${waiting.length} ${waiting.length === 1 ? "prototype is" : "prototypes are"} waiting on someone. Everything else is moving on its own.`
          : "Everything the design team has in flight, in one place."}
      </PageHeader>

      {sample && (
        <Flex align="center" gap="2">
          <Badge color="gray" variant="outline" highContrast>
            Sample
          </Badge>
          <Text size="2" color="gray">
            Projects marked Sample are made up, to show how the hub looks with work in it.
          </Text>
        </Flex>
      )}

      <Grid columns={{ initial: "1", xs: "2", lg: "4" }} gap="4">
        <Stat
          label="Prototypes in flight"
          value={active.length}
          detail={waiting.length ? `${waiting.length} waiting on someone` : projects.length ? "All moving" : "None yet"}
          to={href("prototypes")}
          icon={<LayersIcon />}
          color="tomato"
        />
        <Stat
          label="Open work"
          value={work.items.length}
          detail={`${prs} pull requests, ${work.items.length - prs} tickets`}
          to={href("work")}
          icon={<CheckboxIcon />}
          color="blue"
        />
        <Stat label="Internal tools" value={tools.length} detail="For people and agents" to={href("tools")} icon={<MixIcon />} color="violet" />
        <Stat
          label="CORE rules"
          value={rules}
          detail={`${core.heuristics.length} heuristics, ${core.organisms.length} organisms`}
          to={href("core")}
          icon={<ReaderIcon />}
          color="grass"
        />
      </Grid>

      {active.length > 0 && <PipelineBoard projects={active} />}

      <Grid columns={{ initial: "1", md: "2" }} gap="4">
        <Card size="3">
          <Flex direction="column" gap="4">
            <Flex align="center" gap="3">
              <IconTile icon={<BellIcon />} color="amber" size="2" />
              <Heading as="h2" size="4">
                Waiting on someone
              </Heading>
            </Flex>
            {projects.length === 0 ? (
              <Flex direction="column" gap="2" align="start">
                <Text size="2" color="gray">
                  No prototypes yet, so nothing is waiting. Start one in Claude Code:
                </Text>
                <Command>/discovery</Command>
              </Flex>
            ) : active.length === 0 ? (
              <Flex direction="column" gap="2" align="start">
                <Text size="2" color="gray">
                  Nothing in flight. {projects.length} {projects.length === 1 ? "prototype is" : "prototypes are"} done. Start the next one:
                </Text>
                <Command>/discovery</Command>
              </Flex>
            ) : waiting.length === 0 ? (
              <Text size="2" color="gray">
                Nothing is blocked. Every prototype is moving on its own.
              </Text>
            ) : (
              <Flex direction="column" gap="3">
                {waiting.map((p, i) => (
                  <Box key={p.slug}>
                    {i > 0 && <Separator size="4" mb="3" />}
                    <Flex align="center" gap="2" wrap="wrap">
                      <Link href={href("prototypes", p.slug)} highContrast underline="hover" weight="medium" size="2">
                        {p.name}
                      </Link>
                      <PhaseBadge phase={p.phase} />
                    </Flex>
                    <Text as="p" size="2" color="gray" mt="1">
                      {p.waitingOn}
                    </Text>
                    <Box mt="2" maxWidth="280px">
                      <PhaseStepper phase={p.phase} />
                    </Box>
                  </Box>
                ))}
              </Flex>
            )}
          </Flex>
        </Card>

        <Card size="3">
          <Flex direction="column" gap="4">
            <Flex align="center" justify="between" gap="3">
              <Flex align="center" gap="3">
                <IconTile icon={<CheckboxIcon />} color="blue" size="2" />
                <Heading as="h2" size="4">
                  Recent activity
                </Heading>
              </Flex>
              <Link href={href("work")} size="2">
                All work <ArrowRightIcon aria-hidden />
              </Link>
            </Flex>
            {work.items.length === 0 ? (
              <Flex direction="column" gap="2" align="start">
                <Flex align="center" gap="2">
                  {work.errors.length > 0 && (
                    <Text color="red" aria-hidden>
                      <ExclamationTriangleIcon />
                    </Text>
                  )}
                  <Text size="2" color="gray">
                    {work.errors.length ? "The ticket source didn't load." : "No open tickets or pull requests."}
                  </Text>
                </Flex>
                <Link href={href("work")} size="2" underline="always">
                  {work.errors.length ? "See why on Work" : "Go to Work"}
                </Link>
              </Flex>
            ) : (
              <Flex direction="column" gap="3">
                {work.items.slice(0, 5).map((i) => (
                  <Flex key={i.url} align="center" gap="3">
                    <Person name={i.author} src={i.authorAvatar} size="2" />
                    <Box minWidth="0" flexGrow="1">
                      <Link href={i.url} target="_blank" rel="noreferrer" size="2" weight="medium" highContrast underline="hover">
                        {i.title}
                      </Link>
                      <Text as="div" size="1" color="gray">
                        {i.key} · {i.author} · {timeAgo(i.updatedAt)}
                      </Text>
                    </Box>
                    <Badge variant="soft" color={i.kind === "pr" ? "blue" : "gray"} highContrast>
                      {i.kind === "pr" ? (i.draft ? "Draft PR" : "PR") : i.kind === "issue" ? "Issue" : i.state}
                    </Badge>
                  </Flex>
                ))}
              </Flex>
            )}
          </Flex>
        </Card>
      </Grid>
    </Flex>
  );
}
