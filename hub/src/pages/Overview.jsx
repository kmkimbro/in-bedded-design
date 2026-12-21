import { Badge, Box, Flex, Grid, Heading, Link, ScrollArea, Text } from "@radix-ui/themes";
import {
  ArrowRightIcon,
  BlendingModeIcon,
  CheckboxIcon,
  ComponentInstanceIcon,
  MagnifyingGlassIcon,
  PaperPlaneIcon,
  PersonIcon,
  StarIcon,
} from "@radix-ui/react-icons";
import { CORE_SECTIONS } from "../components/BranchNav.jsx";
import { Masonry, PageHeader, Pin, PinGlyph, useHub } from "../components/shared.jsx";
import { PHASES, PHASE_LABEL, cap, href, isWaiting } from "../lib.js";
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

/**
 * The team's board: what's up next on the roadmap, then every prototype in its phase. Columns are the width of a
 * four-across card grid, so the cards are the same size as everywhere else; more columns scroll sideways.
 */
function PhaseBoard({ projects, upNext }) {
  const columns = [
    { id: "next", label: "Up next", to: href("roadmap"), items: upNext.slice(0, 2), total: upNext.length },
    ...PHASES.slice(0, 5).map((ph) => ({
      id: ph,
      label: PHASE_LABEL[ph],
      to: href("prototypes", "phase", ph),
      items: projects.filter((p) => p.phase === ph).sort((a, b) => Number(isWaiting(b)) - Number(isWaiting(a))),
    })),
  ];
  return (
    <ScrollArea type="auto" scrollbars="horizontal">
      <Grid
        columns={{
          initial: "repeat(6, 85%)",
          sm: "repeat(6, calc((100% - var(--space-4)) / 2))",
          md: "repeat(6, calc((100% - var(--space-4) * 3) / 4))",
        }}
        gap="4"
        pb="4"
      >
        {columns.map((col) => (
          <Flex key={col.id} direction="column" gap="3" minWidth="0">
            <Flex align="center" justify="between" gap="2">
              <Link href={col.to} size="2" weight="bold" highContrast underline="hover">
                {col.label}
              </Link>
              <Badge variant="soft" color={col.items.some((x) => x.slug && isWaiting(x)) ? undefined : "gray"} highContrast>
                {col.total ?? col.items.length}
              </Badge>
            </Flex>
            {col.items.length === 0 ? (
              <Flex align="center" justify="center" className="hub-board-empty">
                <Text size="2" color="gray">
                  Nothing in {col.label}
                </Text>
              </Flex>
            ) : col.id === "next" ? (
              col.items.map((it) => (
                <Pin
                  key={it.rank}
                  href={href("roadmap")}
                  title={it.title}
                  media={
                    <PinGlyph
                      big={`#${it.rank}`}
                      small={[it.size && `Size ${it.size}`, it.confidence && `${cap(it.confidence)} confidence`].filter(Boolean).join(" · ")}
                    />
                  }
                  description={it.who}
                />
              ))
            ) : (
              col.items.map((p) => <PrototypeCard key={p.slug} p={p} level="h3" />)
            )}
            {col.total > col.items.length && (
              <Link href={col.to} size="2">
                {col.total - col.items.length} more on the roadmap <ArrowRightIcon aria-hidden />
              </Link>
            )}
          </Flex>
        ))}
      </Grid>
    </ScrollArea>
  );
}

export function Overview() {
  const { projects, work, core, roadmap, title } = useHub();
  const active = projects.filter((p) => p.phase !== "done");
  const waiting = active.filter(isWaiting);
  const prs = work.items.filter((i) => i.kind === "pr").length;
  const rootCount = (id) => (id === "icons" ? core.iconCount || 0 : id === "design-system" ? core.designSystem?.components.length || 0 : (core[id] || []).length);
  const sample = projects.some((p) => p.sample);
  // Waiting first, then furthest along.
  // Roadmap problems nobody has started: the board's first column.
  const upNext = (roadmap?.items || []).filter((it) => !it.tracked || /^no\b/i.test(it.tracked));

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
        <SectionHead title="What we're working on" to={href("prototypes")} link="All prototypes" />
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
        <PhaseBoard projects={active} upNext={upNext} />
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
