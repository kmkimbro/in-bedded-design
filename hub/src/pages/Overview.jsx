import { Badge, Box, Flex, Grid, Heading, Link, Text } from "@radix-ui/themes";
import { ArrowRightIcon, LayersIcon } from "@radix-ui/react-icons";
import { EmptyState } from "../components/organisms.jsx";
import { Command, Masonry, PageHeader, useHub } from "../components/shared.jsx";
import { href, isWaiting } from "../lib.js";
import { PrototypeCard } from "./Prototypes.jsx";
import { WorkPin } from "./Work.jsx";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

/** A big-number tile. The one that needs you is inverted, its number in the accent. */
function Tile({ label, value, detail, to, accent }) {
  return (
    <Flex asChild direction="column" justify="between" gap="5" p="5" minHeight="160px" className="hub-tile" data-accent={accent || undefined}>
      <a href={to}>
        <Flex justify="between" align="start" gap="3">
          <Text size="2" weight="medium">
            {label}
          </Text>
          <ArrowRightIcon aria-hidden />
        </Flex>
        <Box>
          <Text as="div" size="9" weight="bold" className="hub-tile-number">
            {value}
          </Text>
          <Text as="div" size="2" className="hub-pin-glyph-small">
            {detail}
          </Text>
        </Box>
      </a>
    </Flex>
  );
}

function SectionHead({ title, to, link }) {
  return (
    <Flex justify="between" align="baseline" gap="3">
      <Heading as="h2" size="6">
        {title}
      </Heading>
      <Link href={to} size="2" weight="medium">
        {link} <ArrowRightIcon aria-hidden />
      </Link>
    </Flex>
  );
}

export function Overview() {
  const { projects, work, tools, core } = useHub();
  const active = projects.filter((p) => p.phase !== "done");
  const waiting = active.filter(isWaiting);
  const prs = work.items.filter((i) => i.kind === "pr").length;
  const rules = core.heuristics.length + core.organisms.reduce((n, o) => n + o.rules.length, 0);
  const sample = projects.some((p) => p.sample);
  // Waiting first, then furthest along.
  const feed = [...active].sort((a, b) => Number(isWaiting(b)) - Number(isWaiting(a)) || b.phaseIndex - a.phaseIndex);

  return (
    <Flex direction="column" gap="7">
      <PageHeader eyebrow={greeting()} title="Design hub">
        {waiting.length
          ? `${waiting.length} ${waiting.length === 1 ? "prototype is" : "prototypes are"} waiting on someone. Everything else is moving on its own.`
          : "Everything the design team has in flight, in one place."}
      </PageHeader>

      <Grid columns={{ initial: "1", xs: "2", lg: "4" }} gap="4">
        <Tile
          label="Waiting on you"
          value={waiting.length}
          detail={waiting.length ? "Prototypes stopped at a gate" : "Nothing is blocked"}
          to={href("prototypes")}
          accent={waiting.length > 0}
        />
        <Tile label="In flight" value={active.length} detail="Prototypes in the pipeline" to={href("prototypes")} />
        <Tile label="Open work" value={work.items.length} detail={`${prs} pull requests, ${work.items.length - prs} tickets`} to={href("work")} />
        <Tile
          label="CORE rules"
          value={rules}
          detail={`${core.heuristics.length} heuristics, ${core.organisms.length} organisms, ${tools.length} tools`}
          to={href("core")}
        />
      </Grid>

      <Flex direction="column" gap="4">
        <SectionHead title="In flight" to={href("prototypes")} link="All prototypes" />
        {sample && (
          <Flex align="center" gap="2">
            <Badge color="gray" variant="soft" highContrast>
              Sample
            </Badge>
            <Text size="2" color="gray">
              Projects marked Sample are made up, to show how the hub looks with work in it.
            </Text>
          </Flex>
        )}
        {feed.length === 0 ? (
          <EmptyState
            level="h3"
            icon={<LayersIcon />}
            title="No prototypes yet"
            why="Every design project the pipeline runs shows up here. Start one in Claude Code."
            action={<Command>/discovery &lt;ticket, research file or problem&gt;</Command>}
          />
        ) : (
          <Masonry min="260px">
            {feed.map((p) => (
              <PrototypeCard key={p.slug} p={p} level="h3" />
            ))}
          </Masonry>
        )}
      </Flex>

      {work.items.length > 0 && (
        <Flex direction="column" gap="4">
          <SectionHead title="Latest work" to={href("work")} link="All work" />
          <Masonry min="260px">
            {work.items.slice(0, 4).map((i) => (
              <WorkPin key={i.url} item={i} level="h3" latest={i === work.items[0]} />
            ))}
          </Masonry>
        </Flex>
      )}
    </Flex>
  );
}
