// A miniature wireframe of a prototype's main screen, built from boxes. Exploration imagery
// until projects have real screenshots (cover: in project.md). NOT IN SYSTEM.
import { Box, Flex, Grid } from "@radix-ui/themes";

const W = ({ w = "100%", h = "var(--space-2)", tone, shape, ...rest }) => (
  <Box className="hub-w" width={w} height={h} data-tone={tone} data-shape={shape} {...rest} />
);

const KIND_BY_SLUG = [
  [/bulk-edit/, "table"],
  [/onboarding/, "checklist"],
  [/export/, "dialog"],
  [/permission/, "matrix"],
  [/filter/, "views"],
];
export const kindFor = (slug) => (KIND_BY_SLUG.find(([re]) => re.test(slug)) || [null, "table"])[1];

function Chrome({ children }) {
  return (
    <Flex direction="column" gap="2" p="3" height="100%">
      <Flex align="center" justify="between">
        <W w="30%" h="var(--space-3)" />
        <W w="14%" h="var(--space-4)" tone="accent" />
      </Flex>
      {children}
    </Flex>
  );
}

function Table() {
  return (
    <Chrome>
      <Flex gap="1">
        <W w="18%" h="var(--space-3)" tone="soft" shape="round" />
        <W w="14%" h="var(--space-3)" tone="soft" shape="round" />
        <W w="10%" h="var(--space-3)" tone="faint" shape="round" />
      </Flex>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Flex key={i} gap="2" align="center" py="1">
          <W w="var(--space-2)" h="var(--space-2)" tone={i === 1 || i === 2 ? "accent" : undefined} />
          <W w="38%" tone={i === 1 || i === 2 ? "soft" : undefined} />
          <W w="18%" tone="faint" />
          <W w="12%" tone="faint" />
        </Flex>
      ))}
      <Flex mt="auto" justify="center">
        <W w="52%" h="var(--space-4)" tone="accent" shape="round" />
      </Flex>
    </Chrome>
  );
}

function Checklist() {
  return (
    <Chrome>
      <Grid columns="1fr 2fr" gap="3" flexGrow="1">
        <Flex direction="column" gap="2">
          {[0, 1, 2, 3].map((i) => (
            <Flex key={i} gap="2" align="center">
              <W w="var(--space-3)" h="var(--space-3)" shape="round" tone={i < 2 ? "accent" : undefined} />
              <W w="70%" tone={i === 2 ? "soft" : "faint"} />
            </Flex>
          ))}
        </Flex>
        <Flex direction="column" gap="2" p="2" className="hub-frame">
          <W w="60%" h="var(--space-3)" />
          <W w="90%" tone="faint" />
          <W w="80%" tone="faint" />
          <W w="100%" h="var(--space-1)" tone="soft" />
          <Flex mt="auto" justify="end">
            <W w="30%" h="var(--space-4)" tone="accent" />
          </Flex>
        </Flex>
      </Grid>
    </Chrome>
  );
}

function Dialog() {
  return (
    <Box position="relative" height="100%">
      <Box height="100%" style={{ opacity: 0.5 }}>
        <Table />
      </Box>
      <Flex position="absolute" inset="0" align="center" justify="center">
        <Flex direction="column" gap="2" p="3" width="62%" className="hub-frame">
          <W w="50%" h="var(--space-3)" />
          {[0, 1, 2].map((i) => (
            <Flex key={i} gap="2" align="center">
              <W w="var(--space-3)" h="var(--space-3)" shape="round" tone={i === 0 ? "accent" : undefined} />
              <W w="60%" tone="faint" />
            </Flex>
          ))}
          <Flex gap="2" justify="end" mt="1">
            <W w="24%" h="var(--space-4)" tone="faint" />
            <W w="28%" h="var(--space-4)" tone="accent" />
          </Flex>
        </Flex>
      </Flex>
    </Box>
  );
}

function Matrix() {
  const on = [1, 2, 6, 8, 12, 13, 14, 19, 21, 24];
  return (
    <Chrome>
      <Grid columns="2fr repeat(5, 1fr)" gap="2" align="center">
        {Array.from({ length: 30 }).map((_, i) =>
          i % 6 === 0 ? <W key={i} w="80%" tone="faint" /> : <W key={i} w="var(--space-3)" h="var(--space-3)" tone={on.includes(i) ? "accent" : undefined} />,
        )}
      </Grid>
    </Chrome>
  );
}

function Views() {
  return (
    <Grid columns="1fr 3fr" gap="3" p="3" height="100%">
      <Flex direction="column" gap="2">
        <W w="70%" h="var(--space-3)" />
        {[0, 1, 2, 3].map((i) => (
          <W key={i} w={`${85 - i * 10}%`} tone={i === 1 ? "soft" : "faint"} h="var(--space-3)" />
        ))}
      </Flex>
      <Grid columns="3" gap="2">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Flex key={i} direction="column" gap="1" p="2" className="hub-frame">
            <W w="70%" tone={i === 0 ? "accent" : undefined} />
            <W w="50%" tone="faint" />
          </Flex>
        ))}
      </Grid>
    </Grid>
  );
}

const KINDS = { table: Table, checklist: Checklist, dialog: Dialog, matrix: Matrix, views: Views };

export function MiniScreen({ slug, kind, accent = "tomato", height = "calc(var(--space-9) * 2.5)" }) {
  const Kind = KINDS[kind || kindFor(slug)] || Table;
  return (
    <Box className="hub-frame" height={height} data-accent-color={accent} aria-hidden>
      <Kind />
    </Box>
  );
}
