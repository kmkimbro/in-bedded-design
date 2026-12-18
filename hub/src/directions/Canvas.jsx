// Direction C: Studio canvas. The hub as a design file: prototypes pinned as frames on a
// dotted canvas, grouped by phase, with sticky notes where someone is needed. Exploration only.
import { Avatar, Badge, Box, Card, Flex, Heading, IconButton, Link, SegmentedControl, Text, Tooltip } from "@radix-ui/themes";
import { ChatBubbleIcon, ComponentInstanceIcon, MinusIcon, PlusIcon } from "@radix-ui/react-icons";
import { useHub } from "../components/shared.jsx";
import { PHASES, PHASE_COLOR, PHASE_LABEL, href, isWaiting } from "../lib.js";
import { MiniScreen } from "./MiniScreen.jsx";
import iconRestyler from "../assets/icon-restyler.jpg";

const OFFSET = ["0", "var(--space-8)", "var(--space-4)", "var(--space-9)", "var(--space-6)"];

function Frame({ p, i }) {
  const accent = PHASE_COLOR[p.phase] === "gray" ? "tomato" : PHASE_COLOR[p.phase];
  return (
    <Box position="relative" mt={OFFSET[i % OFFSET.length]}>
      <Flex align="center" gap="2" mb="1">
        <Text size="1" color="gray" highContrast weight="medium">
          {p.ticket}
        </Text>
        <Text size="1" color="gray">
          {p.name.replace(" (sample)", "")}
        </Text>
      </Flex>
      <Card asChild size="1" variant="surface">
        <a href={href("prototypes", p.slug)} aria-label={p.name}>
          <MiniScreen slug={p.slug} accent={accent} height="calc(var(--space-9) * 2.8)" />
        </a>
      </Card>
      {isWaiting(p) && (
        <Box
          position="absolute"
          top="var(--space-8)"
          right="calc(var(--space-6) * -1)"
          width="calc(var(--space-9) * 2.6)"
          p="3"
          className="hub-sticky"
          style={{ transform: "rotate(2deg)" }}
        >
          <Flex gap="2" align="center" mb="1">
            <Avatar size="1" radius="full" color="amber" variant="solid" fallback={<ChatBubbleIcon />} aria-hidden />
            <Text size="1" weight="bold">
              Needs you
            </Text>
          </Flex>
          <Text size="1">{p.waitingOn}</Text>
        </Box>
      )}
    </Box>
  );
}

export function Canvas() {
  const { projects, tools } = useHub();
  const active = projects.filter((p) => p.phase !== "done");
  const waiting = active.filter(isWaiting);

  return (
    <Box position="relative" minHeight="100vh" className="hub-canvas" style={{ overflow: "hidden" }}>
      {/* Floating top bar */}
      <Flex position="absolute" top="var(--space-4)" left="var(--space-4)" right="var(--space-4)" justify="between" align="center" style={{ zIndex: 2 }}>
        <Flex align="center" gap="3" px="3" py="2" className="hub-float">
          <Avatar size="2" radius="full" variant="solid" fallback={<ComponentInstanceIcon />} aria-hidden />
          <Text size="2" weight="bold">
            Design hub
          </Text>
          <Text size="2" color="gray">
            / Prototypes
          </Text>
        </Flex>
        <Box className="hub-float" p="1">
          <SegmentedControl.Root defaultValue="canvas" radius="full">
            <SegmentedControl.Item value="canvas">Canvas</SegmentedControl.Item>
            <SegmentedControl.Item value="work">Work</SegmentedControl.Item>
            <SegmentedControl.Item value="tools">Tools</SegmentedControl.Item>
            <SegmentedControl.Item value="core">CORE</SegmentedControl.Item>
          </SegmentedControl.Root>
        </Box>
        <Flex align="center" gap="2" px="3" py="2" className="hub-float">
          <Badge color="amber" variant="soft" highContrast radius="full">
            {waiting.length} need you
          </Badge>
          <Avatar size="2" radius="full" fallback="K" color="tomato" />
        </Flex>
      </Flex>

      {/* Phase lanes */}
      <Flex gap="6" px="6" pt="9" pb="9" mt="6" style={{ minWidth: "max-content" }}>
        {PHASES.slice(0, 5).map((ph) => {
          const inPhase = active.filter((p) => p.phase === ph);
          return (
            <Flex key={ph} direction="column" gap="5" width="calc(var(--space-9) * 4.3)">
              <Flex align="center" gap="2">
                <Badge size="2" variant="solid" color={PHASE_COLOR[ph]} highContrast radius="full">
                  {PHASE_LABEL[ph]}
                </Badge>
                <Text size="1" color="gray">
                  {inPhase.length}
                </Text>
              </Flex>
              {inPhase.map((p, i) => (
                <Frame key={p.slug} p={p} i={PHASES.indexOf(ph) + i} />
              ))}
            </Flex>
          );
        })}
      </Flex>

      {/* Tools as a floating plugin panel */}
      <Card
        size="2"
        style={{ position: "absolute", bottom: "var(--space-6)", left: "var(--space-6)", width: "calc(var(--space-9) * 5)", boxShadow: "var(--shadow-5)" }}
      >
        <Flex direction="column" gap="2">
          <Flex justify="between" align="center">
            <Heading as="h2" size="2">
              Plugins
            </Heading>
            <Link href={href("tools")} size="1">
              All tools
            </Link>
          </Flex>
          <Flex gap="3" align="center">
            <Box
              width="calc(var(--space-9) * 1.4)"
              height="var(--space-9)"
              style={{ borderRadius: "var(--radius-2)", overflow: "hidden", boxShadow: "var(--shadow-2)" }}
            >
              <img src={iconRestyler} alt="" className="hub-img" />
            </Box>
            <Box>
              <Text as="div" size="2" weight="bold">
                {tools[0]?.name}
              </Text>
              <Text as="div" size="1" color="gray">
                Restyle icons across 9 libraries
              </Text>
            </Box>
          </Flex>
        </Flex>
      </Card>

      {/* Zoom */}
      <Flex position="absolute" bottom="var(--space-6)" right="var(--space-6)" align="center" gap="1" p="1" className="hub-float">
        <Tooltip content="Zoom out">
          <IconButton variant="ghost" color="gray" highContrast radius="full" aria-label="Zoom out">
            <MinusIcon />
          </IconButton>
        </Tooltip>
        <Text size="1" style={{ width: "var(--space-8)", textAlign: "center" }}>
          100%
        </Text>
        <Tooltip content="Zoom in">
          <IconButton variant="ghost" color="gray" highContrast radius="full" aria-label="Zoom in">
            <PlusIcon />
          </IconButton>
        </Tooltip>
      </Flex>
    </Box>
  );
}
