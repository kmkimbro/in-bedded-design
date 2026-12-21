import { Badge, Box, Flex, Heading, Link, Text } from "@radix-ui/themes";
import {
  ArrowRightIcon,
  BlendingModeIcon,
  CheckboxIcon,
  ComponentInstanceIcon,
  LayersIcon,
  MagnifyingGlassIcon,
  PaperPlaneIcon,
  PersonIcon,
  StarIcon,
} from "@radix-ui/react-icons";
import { CORE_SECTIONS } from "../components/BranchNav.jsx";
import { EmptyState } from "../components/organisms.jsx";
import { Command, Masonry, PageHeader, Pin, PinGlyph, useHub } from "../components/shared.jsx";
import { href, isWaiting } from "../lib.js";
import { PrototypeCard } from "./Prototypes.jsx";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

/** A big-number tile. The one that needs you is inverted, its number in the accent. */
function Tile({ label, value, detail, to, accent }) {
  return <Pin href={to} title={label} accent={accent} media={<PinGlyph big={value} small={detail} />} />;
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

// A picture per Roots section, in the middle of its card.
const ROOT_ICON = {
  "design-system": <BlendingModeIcon />,
  organisms: <ComponentInstanceIcon />,
  icons: <StarIcon />,
  heuristics: <CheckboxIcon />,
  personas: <PersonIcon />,
  journeys: <PaperPlaneIcon />,
  research: <MagnifyingGlassIcon />,
};

// One line per Roots section, for its quick link on the Overview.
const ROOT_DETAIL = {
  "design-system": "Radix components, live",
  organisms: "Components with rules",
  icons: "Copy, edit, save back",
  heuristics: "UX rules, pass or fail",
  personas: "Who we build for",
  journeys: "How they get a job done",
  research: "Findings from calls",
};

export function Overview() {
  const { projects, work, core, roadmap, title } = useHub();
  const active = projects.filter((p) => p.phase !== "done");
  const waiting = active.filter(isWaiting);
  const prs = work.items.filter((i) => i.kind === "pr").length;
  const rootCount = (id) => (id === "icons" ? core.iconCount || 0 : id === "design-system" ? core.designSystem?.components.length || 0 : (core[id] || []).length);
  const sample = projects.some((p) => p.sample);
  // Waiting first, then furthest along.
  const feed = [...active].sort((a, b) => Number(isWaiting(b)) - Number(isWaiting(a)) || b.phaseIndex - a.phaseIndex);

  return (
    <Flex direction="column" gap="7">
      <PageHeader eyebrow={greeting()} title={title || "Canopy"}>
        {waiting.length
          ? `${waiting.length} ${waiting.length === 1 ? "prototype is" : "prototypes are"} waiting on someone. Everything else is moving on its own.`
          : "Everything the design team has in flight, in one place."}
      </PageHeader>

      <Masonry>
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
          label="Roadmap"
          value={roadmap?.items?.length || 0}
          detail="Problems worth a prototype"
          to={href("roadmap")}
        />
      </Masonry>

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
          <Masonry>
            {feed.map((p) => (
              <PrototypeCard key={p.slug} p={p} level="h3" />
            ))}
          </Masonry>
        )}
      </Flex>

      <Flex direction="column" gap="4">
        <SectionHead title="Roots" to={href("core")} link="All of Roots" />
        <Masonry>
          {CORE_SECTIONS.map(([id, label]) => (
            <Pin
              key={id}
              href={href("core", id)}
              title={label}
              art={ROOT_ICON[id]}
              media={<PinGlyph big={rootCount(id)} small={ROOT_DETAIL[id]} />}
            />
          ))}
        </Masonry>
      </Flex>
    </Flex>
  );
}
