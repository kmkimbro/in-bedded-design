// Direction A: Editorial. A design studio's front page: huge type, a poster wall of
// prototypes, lots of air. Exploration only.
import { Badge, Box, Card, Flex, Grid, Heading, Inset, Link, Separator, Text } from "@radix-ui/themes";
import { ArrowRightIcon, ArrowTopRightIcon } from "@radix-ui/react-icons";
import { useHub } from "../components/shared.jsx";
import { PHASE_COLOR, PHASE_LABEL, href, isWaiting, timeAgo } from "../lib.js";
import { MiniScreen } from "./MiniScreen.jsx";
import iconRestyler from "../assets/icon-restyler.jpg";

const NAV = [
  ["Prototypes", "prototypes"],
  ["Work", "work"],
  ["Tools", "tools"],
  ["CORE", "core"],
];

function Poster({ p, big }) {
  return (
    <Card asChild size={big ? "4" : "2"} variant="ghost">
      <a href={href("prototypes", p.slug)}>
        <Flex direction="column" gap="3" height="100%">
          <Box p={big ? "6" : "4"} className="hub-cover" data-accent-color={PHASE_COLOR[p.phase]} style={{ borderRadius: "var(--radius-4)" }}>
            <MiniScreen
              slug={p.slug}
              accent={PHASE_COLOR[p.phase] === "gray" ? "tomato" : PHASE_COLOR[p.phase]}
              height={big ? "calc(var(--space-9) * 5)" : "calc(var(--space-9) * 2.4)"}
            />
          </Box>
          <Flex justify="between" align="baseline" gap="3">
            <Text size="1" weight="bold" color="gray" highContrast style={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>
              {PHASE_LABEL[p.phase]} · {p.ticket}
            </Text>
            {isWaiting(p) && (
              <Badge color="amber" variant="soft" highContrast radius="full">
                Needs you
              </Badge>
            )}
          </Flex>
          <Heading as="h3" size={big ? "8" : "5"} weight="bold" style={{ letterSpacing: "-0.02em" }}>
            {p.name.replace(" (sample)", "")}
          </Heading>
          {big && (
            <Text size="4" color="gray">
              {p.now}
            </Text>
          )}
        </Flex>
      </a>
    </Card>
  );
}

export function Editorial() {
  const { projects, work, tools, core, generatedAt } = useHub();
  const active = projects.filter((p) => p.phase !== "done").sort((a, b) => b.phaseIndex - a.phaseIndex);
  const waiting = active.filter(isWaiting);
  const [lead, ...rest] = active;
  const rules = core.heuristics.length + core.organisms.reduce((n, o) => n + o.rules.length, 0);
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <Box px={{ initial: "5", md: "9" }} py="6" style={{ background: "var(--gray-1)", minHeight: "100vh" }}>
      {/* Masthead */}
      <Flex justify="between" align="center" pb="4">
        <Text size="2" weight="bold">
          in:bedded design
        </Text>
        <Flex gap="6" display={{ initial: "none", sm: "flex" }}>
          {NAV.map(([label, to]) => (
            <Link key={to} href={href(to)} size="2" color="gray" highContrast underline="hover">
              {label}
            </Link>
          ))}
        </Flex>
        <Text size="2" color="gray">
          {today}
        </Text>
      </Flex>
      <Separator size="4" />

      {/* Headline */}
      <Grid columns={{ initial: "1", md: "3fr 2fr" }} gap="8" py="9" align="end">
        <Heading as="h1" weight="bold" style={{ fontSize: "calc(var(--font-size-9) * 1.6)", lineHeight: 0.95, letterSpacing: "-0.04em" }}>
          {active.length} prototypes in flight. <Text color="tomato">{waiting.length} need you.</Text>
        </Heading>
        <Flex direction="column" gap="4">
          {waiting.map((p, i) => (
            <Flex key={p.slug} gap="4" align="start">
              <Text size="8" weight="light" color="gray" style={{ fontVariantNumeric: "tabular-nums" }}>
                {String(i + 1).padStart(2, "0")}
              </Text>
              <Box>
                <Link href={href("prototypes", p.slug)} size="4" weight="bold" highContrast underline="hover">
                  {p.name.replace(" (sample)", "")}
                </Link>
                <Text as="p" size="2" color="gray">
                  {p.waitingOn}
                </Text>
              </Box>
            </Flex>
          ))}
        </Flex>
      </Grid>

      {/* Poster wall */}
      <Grid columns={{ initial: "1", md: "2fr 1fr 1fr" }} rows={{ md: "auto auto" }} gap="6">
        {lead && (
          <Box gridRow={{ md: "span 2" }}>
            <Poster p={lead} big />
          </Box>
        )}
        {rest.map((p) => (
          <Poster key={p.slug} p={p} />
        ))}
      </Grid>

      <Separator size="4" my="9" />

      {/* Tools and the numbers */}
      <Grid columns={{ initial: "1", md: "1fr 1fr" }} gap="8" align="center">
        <Card asChild size="1" variant="ghost">
          <a href={href("tools")}>
            <Inset clip="padding-box">
              <Box height="calc(var(--space-9) * 5)" style={{ borderRadius: "var(--radius-4)", overflow: "hidden", boxShadow: "var(--shadow-4)" }}>
                <img src={iconRestyler} alt="Icon Restyler" className="hub-img" />
              </Box>
            </Inset>
          </a>
        </Card>
        <Flex direction="column" gap="4">
          <Text size="1" weight="bold" color="gray" highContrast style={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>
            In the toolbox
          </Text>
          <Heading as="h2" size="8" style={{ letterSpacing: "-0.03em" }}>
            Icon Restyler
          </Heading>
          <Text size="4" color="gray">
            {tools[0]?.description}
          </Text>
          <Link href={href("tools")} size="3" weight="medium">
            Open the toolbox <ArrowRightIcon aria-hidden />
          </Link>
        </Flex>
      </Grid>

      <Separator size="4" my="9" />

      <Grid columns={{ initial: "2", md: "4" }} gap="6" pb="6">
        {[
          [active.length, "prototypes in flight", "prototypes"],
          [work.items.length, "open pull requests and tickets", "work"],
          [rules, "rules in the CORE", "core"],
          [tools.length, "internal tool", "tools"],
        ].map(([n, label, to]) => (
          <Flex key={label} direction="column" gap="1" asChild>
            <a href={href(to)} style={{ color: "inherit", textDecoration: "none" }}>
              <Text weight="bold" style={{ fontSize: "calc(var(--font-size-9) * 1.3)", lineHeight: 1, letterSpacing: "-0.04em" }}>
                {n}
              </Text>
              <Text size="2" color="gray">
                {label} <ArrowTopRightIcon aria-hidden />
              </Text>
            </a>
          </Flex>
        ))}
      </Grid>
      <Text size="1" color="gray">
        Updated {timeAgo(generatedAt)}. Direction A, exploration.
      </Text>
    </Box>
  );
}
