import { Badge, Box, Button, Flex, Grid, Heading, Link, Text } from "@radix-ui/themes";
import {
  ArrowRightIcon,
  ArrowTopRightIcon,
  BlendingModeIcon,
  CheckboxIcon,
  ComponentInstanceIcon,
  LayersIcon,
  MagnifyingGlassIcon,
  MixIcon,
  PaperPlaneIcon,
  PersonIcon,
  StarIcon,
  TargetIcon,
} from "@radix-ui/react-icons";
import { CORE_SECTIONS } from "../components/BranchNav.jsx";
import { IconTile, PageHeader, useHub } from "../components/shared.jsx";
import { PHASES, PHASE_LABEL, cap, href, isWaiting } from "../lib.js";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

// A picture and one line per Roots section, for its tile on the Overview.
const ROOT_ICON = {
  "design-system": <BlendingModeIcon />,
  organisms: <ComponentInstanceIcon />,
  icons: <StarIcon />,
  heuristics: <CheckboxIcon />,
  personas: <PersonIcon />,
  journeys: <PaperPlaneIcon />,
  research: <MagnifyingGlassIcon />,
};

/** A bento card: a white panel on the canvas. As a link, it lifts on hover. */
function BentoCard({ to, children, className = "", ...props }) {
  const Tag = to ? "a" : "div";
  return (
    <Flex asChild direction="column" p="4" gap="3" className={`hub-card ${className}`} {...props}>
      <Tag href={to}>{children}</Tag>
    </Flex>
  );
}

/** A card's heading row: an icon, a title and one action on the right. */
function CardHead({ icon, title, sub, to, link = "See all" }) {
  return (
    <Flex align="center" justify="between" gap="3">
      <Flex align="center" gap="3" minWidth="0">
        {icon && <IconTile icon={icon} />}
        <Box minWidth="0">
          <Heading as="h2" size="4" truncate>
            {title}
          </Heading>
          {sub && (
            <Text as="p" size="1" color="gray" truncate>
              {sub}
            </Text>
          )}
        </Box>
      </Flex>
      {to && (
        <Button asChild size="1" variant="surface" color="gray" highContrast radius="full">
          <a href={to}>{link}</a>
        </Button>
      )}
    </Flex>
  );
}

/** A small metric card: icon, label and a status badge, then the number and one line under it. */
function Metric({ icon, label, value, unit, note, badge, to }) {
  return (
    <BentoCard to={to} justify="between">
      <Flex align="center" justify="between" gap="2">
        <Flex align="center" gap="2" minWidth="0">
          <IconTile icon={icon} size="2" />
          <Text size="2" weight="medium" truncate>
            {label}
          </Text>
        </Flex>
        {badge}
      </Flex>
      <Box>
        <Flex align="baseline" gap="1">
          <Text size="8" weight="bold" className="hub-big">
            {value}
          </Text>
          {unit && (
            <Text size="2" color="gray">
              {unit}
            </Text>
          )}
        </Flex>
        <Text as="p" size="1" color="gray" mt="1" truncate>
          {note}
        </Text>
      </Box>
    </BentoCard>
  );
}

/** The hero: the prototype that needs you most, its screen filling the card, with what it's waiting on at the foot. */
function Hero({ p }) {
  if (!p) {
    return (
      <BentoCard justify="center" align="center" className="hub-hero">
        <IconTile icon={<LayersIcon />} size="4" />
        <Heading as="h2" size="5">
          Nothing in flight
        </Heading>
        <Text size="2" color="gray" align="center">
          Start a prototype from the roadmap with /discovery.
        </Text>
      </BentoCard>
    );
  }
  const waiting = isWaiting(p);
  return (
    <BentoCard to={href("prototypes", p.slug)} p="0" gap="0" className="hub-hero" aria-label={`${p.name}: ${waiting ? p.waitingOn : p.now}`}>
      {p.cover && <img src={p.cover} alt="" className="hub-hero-image" />}
      <Flex position="absolute" top="0" left="0" right="0" p="4" justify="between" align="start" gap="2">
        <Flex align="center" gap="2" px="3" py="2" className="hub-chip">
          <IconTile icon={<LayersIcon />} size="1" accent />
          <Text size="2" weight="medium">
            {PHASE_LABEL[p.phase]}
          </Text>
          {waiting && (
            <Badge variant="solid" highContrast radius="full">
              Needs you
            </Badge>
          )}
        </Flex>
      </Flex>
      {p.concepts.length > 0 && (
        <Flex position="absolute" left="0" top="36%" p="4">
          <Flex direction="column" px="3" py="2" className="hub-chip">
            <Text size="1" color="gray">
              Concepts
            </Text>
            <Text size="6" weight="bold" className="hub-big">
              {p.concepts.length}
            </Text>
            <Text size="1" color="gray">
              {p.concepts.map((c) => c.concept.toUpperCase()).join(" · ")}
            </Text>
          </Flex>
        </Flex>
      )}
      {p.audits.length > 0 && (
        <Flex position="absolute" right="0" top="48%" p="4">
          <Flex direction="column" px="3" py="2" className="hub-chip">
            <Text size="1" color="gray">
              Audits
            </Text>
            <Text size="6" weight="bold" className="hub-big">
              {p.audits.filter((a) => a.verdict === "PASS").length}/{p.audits.length}
            </Text>
            <Text size="1" color="gray">
              passing
            </Text>
          </Flex>
        </Flex>
      )}
      <Flex position="absolute" bottom="0" left="0" right="0" p="4">
        <Flex align="center" gap="3" p="3" width="100%" className="hub-chip">
          <Box flexGrow="1" minWidth="0">
            <Text as="p" size="3" weight="bold" truncate>
              {p.name}
            </Text>
            <Text as="p" size="1" color="gray" className="hub-clamp-2">
              {waiting ? `Waiting on ${p.waitingOn}` : p.now}
            </Text>
          </Box>
          <IconTile icon={<ArrowTopRightIcon />} size="2" />
        </Flex>
      </Flex>
    </BentoCard>
  );
}

/** The team's board inside one card: Up next, then a column per phase, each with small item cards. */
function Board({ projects, upNext }) {
  const columns = [
    { id: "next", label: "Up next", to: href("roadmap"), items: upNext.map((it) => ({ key: `r${it.rank}`, to: href("roadmap"), title: it.title, note: `#${it.rank} · Size ${it.size}` })) },
    ...PHASES.slice(0, 5).map((ph) => ({
      id: ph,
      label: PHASE_LABEL[ph],
      to: href("prototypes", "phase", ph),
      items: projects
        .filter((p) => p.phase === ph)
        .sort((a, b) => Number(isWaiting(b)) - Number(isWaiting(a)))
        .map((p) => ({ key: p.slug, to: href("prototypes", p.slug), title: p.name, note: `${p.concepts.length} concepts`, waiting: isWaiting(p), cover: p.cover })),
    })),
  ];
  return (
    <BentoCard gap="4">
      <CardHead icon={<TargetIcon />} title="What we're working on" sub="From the roadmap to delivery" to={href("prototypes")} />
      <Grid columns={{ initial: "2", sm: "3", md: "6" }} gap="3">
        {columns.map((col) => (
          <Flex key={col.id} direction="column" gap="2" minWidth="0">
            <Flex align="center" justify="between" gap="2" px="1">
              <Link href={col.to} size="1" weight="bold" color="gray" highContrast underline="hover">
                {col.label}
              </Link>
              <Text size="1" color="gray">
                {col.items.length}
              </Text>
            </Flex>
            {col.items.length === 0 ? (
              <Flex align="center" justify="center" p="3" className="hub-board-empty">
                <Text size="1" color="gray">
                  Empty
                </Text>
              </Flex>
            ) : (
              col.items.slice(0, 3).map((it) => (
                <Flex key={it.key} asChild direction="column" gap="2" p="2" className="hub-board-item" data-waiting={it.waiting || undefined}>
                  <a href={it.to}>
                    {it.cover && <img src={it.cover} alt="" className="hub-board-thumb" />}
                    <Text size="1" weight="bold" className="hub-clamp-2">
                      {it.title}
                    </Text>
                    <Flex align="center" justify="between" gap="1">
                      <Text size="1" color="gray" truncate>
                        {it.note}
                      </Text>
                      {it.waiting && (
                        <Badge size="1" variant="solid" highContrast radius="full">
                          You
                        </Badge>
                      )}
                    </Flex>
                  </a>
                </Flex>
              ))
            )}
            {col.items.length > 3 && (
              <Link href={col.to} size="1" color="gray" px="1">
                {col.items.length - 3} more
              </Link>
            )}
          </Flex>
        ))}
      </Grid>
    </BentoCard>
  );
}

/** Roadmap problems nobody has started, as a list like "top insights". */
function UpNext({ items }) {
  return (
    <BentoCard gap="3">
      <CardHead icon={<MixIcon />} title="Up next on the roadmap" to={href("roadmap")} />
      {items.length === 0 ? (
        <Text size="2" color="gray">
          Every roadmap problem has a prototype. Run /roadmap for a new sweep.
        </Text>
      ) : (
        items.slice(0, 3).map((it, i) => (
          <Flex key={it.rank} asChild align="center" gap="3" p="2" className="hub-row" data-first={i === 0 || undefined}>
            <a href={href("roadmap")}>
              <IconTile icon={<Text weight="bold">#{it.rank}</Text>} size="2" accent={i === 0} />
              <Box flexGrow="1" minWidth="0">
                <Text as="p" size="2" weight="medium" truncate>
                  {it.title}
                </Text>
                <Text as="p" size="1" color="gray" truncate>
                  Size {it.size} · {cap(it.confidence)} confidence
                </Text>
              </Box>
              <ArrowRightIcon aria-hidden />
            </a>
          </Flex>
        ))
      )}
    </BentoCard>
  );
}

/** Roots as one card of quick links: an icon, the count and the name of each section. */
function Roots({ count }) {
  return (
    <BentoCard gap="4">
      <CardHead icon={<BlendingModeIcon />} title="Roots" sub="What every build follows and every audit checks" to={href("core")} link="Open Roots" />
      <Grid columns={{ initial: "2", sm: "4", md: "7" }} gap="3">
        {CORE_SECTIONS.map(([id, label]) => (
          <Flex key={id} asChild direction="column" align="center" gap="2" p="3" className="hub-board-item">
            <a href={href("core", id)}>
              <Box className="hub-pin-art" aria-hidden>
                {ROOT_ICON[id]}
              </Box>
              <Text size="5" weight="bold">
                {count(id)}
              </Text>
              <Text size="1" color="gray" align="center">
                {label}
              </Text>
            </a>
          </Flex>
        ))}
      </Grid>
    </BentoCard>
  );
}

export function Overview() {
  const { projects, work, core, roadmap, title } = useHub();
  const active = projects.filter((p) => p.phase !== "done");
  const waiting = active.filter(isWaiting);
  const hero = waiting[0] || [...active].sort((a, b) => b.phaseIndex - a.phaseIndex)[0];
  const prs = work.items.filter((i) => i.kind === "pr").length;
  const upNext = (roadmap?.items || []).filter((it) => !it.tracked || /^no\b/i.test(it.tracked));
  const rootCount = (id) => (id === "icons" ? core.iconCount || 0 : id === "design-system" ? core.designSystem?.components.length || 0 : (core[id] || []).length);
  const today = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

  return (
    <Flex direction="column" gap="5">
      <PageHeader
        eyebrow={greeting()}
        title={title || "Canopy"}
        actions={
          <>
            <Badge size="3" variant="surface" color="gray" highContrast radius="full">
              {today}
            </Badge>
            <Button asChild size="3" radius="full" highContrast>
              <a href={href("roadmap")}>
                Start a prototype <ArrowRightIcon aria-hidden />
              </a>
            </Button>
          </>
        }
      >
        {waiting.length
          ? `${waiting.length} ${waiting.length === 1 ? "prototype is" : "prototypes are"} waiting on you. Everything else is moving on its own.`
          : "Everything the design team has in flight, in one place."}
      </PageHeader>

      <Grid columns={{ initial: "1", md: "12" }} gap="4">
        <Box gridColumn={{ md: "span 5" }} gridRow={{ md: "span 2" }}>
          <Hero p={hero} />
        </Box>
        <Grid gridColumn={{ md: "span 7" }} columns={{ initial: "1", sm: "3" }} gap="4">
          <Metric
            icon={<LayersIcon />}
            label="In flight"
            value={active.length}
            unit="prototypes"
            note={`${waiting.length} waiting on you`}
            badge={
              waiting.length > 0 && (
                <Badge variant="soft" highContrast radius="full">
                  Needs you
                </Badge>
              )
            }
            to={href("prototypes")}
          />
          <Metric icon={<ComponentInstanceIcon />} label="Open work" value={work.items.length} unit="open" note={`${prs} pull requests`} to={href("work")} />
          <Metric icon={<MixIcon />} label="Roadmap" value={upNext.length} unit="to start" note={`${roadmap?.items?.length || 0} problems found`} to={href("roadmap")} />
        </Grid>
        <Box gridColumn={{ md: "span 7" }}>
          <UpNext items={upNext} />
        </Box>
        <Box gridColumn={{ md: "span 12" }}>
          <Board projects={active} upNext={upNext} />
        </Box>
        <Box gridColumn={{ md: "span 12" }}>
          <Roots count={rootCount} />
        </Box>
      </Grid>
    </Flex>
  );
}
