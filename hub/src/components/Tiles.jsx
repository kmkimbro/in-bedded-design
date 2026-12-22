import { Box, Flex, Grid, Text } from "@radix-ui/themes";
import { BellIcon, BlendingModeIcon, CheckboxIcon, GearIcon, LayersIcon, MixIcon } from "@radix-ui/react-icons";
import { href, isWaiting } from "../lib.js";

/**
 * The Overview tiles: six square cards next to the branch tree.
 * Each one opens its page in the stage on the right, and the tile you're on stays lit.
 * Composed from Radix layout and text; the tile itself is a bento card (hub.css).
 */
export function Tiles({ data, route }) {
  if (!data) return null;
  const [section = "", sub] = route;
  const active = data.projects.filter((p) => p.phase !== "done");
  const waiting = active.filter(isWaiting);
  const first = waiting[0] || [...active].sort((a, b) => b.phaseIndex - a.phaseIndex)[0];
  const upNext = (data.roadmap?.items || []).filter((it) => !it.tracked || /^no\b/i.test(it.tracked));
  const tiles = [
    {
      id: "you",
      label: "Needs you",
      value: waiting.length,
      icon: <BellIcon />,
      to: first ? href("prototypes", first.slug) : href("prototypes"),
      on: section === "prototypes" && first && sub === first.slug,
      accent: waiting.length > 0,
    },
    { id: "flight", label: "In flight", value: active.length, icon: <LayersIcon />, to: href("prototypes"), on: section === "prototypes" && (!sub || sub === "phase") },
    { id: "roadmap", label: "Roadmap", value: upNext.length, icon: <MixIcon />, to: href("roadmap"), on: section === "roadmap" },
    { id: "work", label: "Open work", value: data.work.items.length, icon: <CheckboxIcon />, to: href("work"), on: section === "work" },
    { id: "roots", label: "Roots", value: data.core.designSystem?.components.length || 0, icon: <BlendingModeIcon />, to: href("core"), on: section === "core" || section === "icons" },
    { id: "tools", label: "Tools", value: data.tools.length, icon: <GearIcon />, to: href("tools"), on: section === "tools" },
  ];
  return (
    <Grid columns={{ initial: "3", md: "2" }} rows={{ md: "3" }} height={{ md: "100%" }} gap="3" asChild>
      <nav aria-label="Overview">
        {tiles.map((t) => (
          <Flex
            key={t.id}
            asChild
            direction="column"
            align="center"
            justify="center"
            gap="3"
            p="3"
            className="hub-tile"
            data-active={t.on || undefined}
            data-accent={t.accent || undefined}
          >
            <a href={t.to} aria-current={t.on ? "page" : undefined}>
              <Box className="hub-tile-glyph" aria-hidden>
                {t.icon}
              </Box>
              <Box maxWidth="100%">
                <Text as="div" size="7" weight="bold" align="center" className="hub-big">
                  {t.value}
                </Text>
                <Text as="div" size="2" weight="medium" align="center" color="gray" highContrast truncate>
                  {t.label}
                </Text>
              </Box>
            </a>
          </Flex>
        ))}
      </nav>
    </Grid>
  );
}
