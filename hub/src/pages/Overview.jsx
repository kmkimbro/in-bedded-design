import { Badge, Box, Card, Flex, Grid, Heading, Link, Text } from "@radix-ui/themes";
import { ArrowRightIcon } from "@radix-ui/react-icons";
import { Command, PageHeader, PhaseBadge, useHub } from "../components/shared.jsx";
import { PHASES, PHASE_LABEL, href, isWaiting, timeAgo } from "../lib.js";

function Stat({ label, value, detail, to }) {
  return (
    <Card asChild>
      <a href={to}>
        <Flex direction="column" gap="1">
          <Text size="2" color="gray">
            {label}
          </Text>
          <Text as="p" size="7" weight="bold">
            {value}
          </Text>
          <Text size="1" color="gray">
            {detail}
          </Text>
        </Flex>
      </a>
    </Card>
  );
}

export function Overview() {
  const { projects, work, tools, core } = useHub();
  const active = projects.filter((p) => p.phase !== "done");
  const waiting = active.filter(isWaiting);
  const byPhase = PHASES.slice(0, 5)
    .map((ph) => [ph, active.filter((p) => p.phase === ph).length])
    .filter(([, n]) => n);
  const prs = work.items.filter((i) => i.kind === "pr").length;
  const rules = core.heuristics.length + core.organisms.reduce((n, o) => n + o.rules.length, 0);

  return (
    <Flex direction="column" gap="6">
      <PageHeader title="Overview">What the design team has in flight, and what's waiting on someone.</PageHeader>
      <Grid columns={{ initial: "1", xs: "2", md: "4" }} gap="3">
        <Stat
          label="Prototypes in flight"
          value={active.length}
          detail={byPhase.length ? byPhase.map(([ph, n]) => `${n} in ${PHASE_LABEL[ph]}`).join(", ") : projects.length ? `${projects.length} done` : "None yet"}
          to={href("prototypes")}
        />
        <Stat label="Open work" value={work.items.length} detail={`${prs} pull requests, ${work.items.length - prs} tickets`} to={href("work")} />
        <Stat label="Internal tools" value={tools.length} detail="For people and agents" to={href("tools")} />
        <Stat label="CORE rules" value={rules} detail={`${core.heuristics.length} heuristics, ${core.organisms.length} organisms`} to={href("core")} />
      </Grid>

      <Grid columns={{ initial: "1", md: "2" }} gap="5">
        <Flex direction="column" gap="3">
          <Heading as="h2" size="4">
            Waiting on someone
          </Heading>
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
            waiting.map((p) => (
              <Card key={p.slug} asChild>
                <a href={href("prototypes", p.slug)}>
                  <Flex direction="column" gap="1">
                    <Flex align="center" gap="2" wrap="wrap">
                      <Text weight="medium">{p.name}</Text>
                      <PhaseBadge phase={p.phase} />
                      {p.sample && (
                        <Badge color="gray" variant="outline" highContrast>
                          Sample
                        </Badge>
                      )}
                    </Flex>
                    <Text size="2" color="gray">
                      {p.waitingOn}
                    </Text>
                  </Flex>
                </a>
              </Card>
            ))
          )}
        </Flex>

        <Flex direction="column" gap="3">
          <Flex align="center" justify="between">
            <Heading as="h2" size="4">
              Recently updated work
            </Heading>
            <Link href={href("work")} size="2">
              All work <ArrowRightIcon aria-hidden />
            </Link>
          </Flex>
          {work.items.length === 0 ? (
            <Flex direction="column" gap="2" align="start">
              <Text size="2" color="gray">
                {work.errors.length ? "The ticket source didn't load." : "No open tickets or pull requests."}
              </Text>
              <Link href={href("work")} size="2" underline="always">
                {work.errors.length ? "See why on Work" : "Go to Work"}
              </Link>
            </Flex>
          ) : (
            <Card>
              <Flex direction="column" gap="3">
                {work.items.slice(0, 5).map((i) => (
                  <Flex key={i.url} align="center" justify="between" gap="3">
                    <Box minWidth="0">
                      <Link href={i.url} target="_blank" rel="noreferrer" size="2" weight="medium">
                        {i.title}
                      </Link>
                      <Text as="div" size="1" color="gray">
                        {i.key} · {timeAgo(i.updatedAt)}
                      </Text>
                    </Box>
                    <Badge variant="soft" color={i.kind === "pr" ? "blue" : "gray"} highContrast>
                      {i.kind === "pr" ? (i.draft ? "Draft PR" : "PR") : i.kind === "issue" ? "Issue" : i.state}
                    </Badge>
                  </Flex>
                ))}
              </Flex>
            </Card>
          )}
        </Flex>
      </Grid>
    </Flex>
  );
}
