import {
  Badge,
  Box,
  Flex,
  Grid,
  Heading,
  ScrollArea,
  Text,
  Tooltip,
} from "@radix-ui/themes";

/**
 * A journey map, drawn: one column per stage, one row per lens (doing, thinking, feeling, pain points,
 * opportunities, source), with the feeling as a line across the stages. Stages marked "⚑ problem" get the
 * accent, because that's where the project's problem sits. Composed from Radix layout, text and Badge;
 * the feeling line is tokens in hub.css. Candidate organism: JOURNEY-MAP.
 */

// Markdown-ish cell text as plain text: no bold, code ticks or the problem flag.
const plain = (t = "") =>
  t
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/^⚑\s*problem\.?\s*/i, "")
    .trim();
const isProblem = (t = "") => /⚑\s*problem/i.test(t);
const isAssumption = (t = "") => /^assumption/i.test(t.trim());

function Lens({ label }) {
  return (
    <Box className="hub-jm-lens">
      <Text size="1" weight="bold" color="gray">
        {label}
      </Text>
    </Box>
  );
}

function Cell({ children, problem }) {
  return (
    <Box className="hub-jm-cell" data-problem={problem || undefined}>
      {children}
    </Box>
  );
}

const FEELING_LABEL = {
  "-2": "Very bad",
  "-1": "Bad",
  0: "Neutral",
  1: "Good",
  2: "Very good",
};

/** The feeling row: a dot per stage on a -2 to +2 scale, joined by a line. */
function Feelings({ stages }) {
  const n = stages.length;
  const x = (i) => ((i + 0.5) / n) * 100;
  const y = (f) => ((2 - Math.max(-2, Math.min(2, f))) / 4) * 100;
  const points = stages.map((s, i) => `${x(i)},${y(s.feeling)}`).join(" ");
  return (
    <Box className="hub-jm-feelings" style={{ gridColumn: `span ${n}` }}>
      <Box className="hub-jm-plot">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
          className="hub-jm-line"
        >
          <line x1="0" x2="100" y1="50" y2="50" className="hub-jm-zero" />
          <polyline points={points} />
        </svg>
        {stages.map((s, i) => (
          <Tooltip
            key={i}
            content={`${s.stage}: ${FEELING_LABEL[s.feeling] || s.feeling}`}
          >
            <span
              className="hub-jm-dot"
              data-low={s.feeling < 0 || undefined}
              style={{ left: `${x(i)}%`, top: `${y(s.feeling)}%` }}
              aria-label={`${s.stage}: feeling ${s.feeling > 0 ? "+" : ""}${s.feeling}`}
              role="img"
            />
          </Tooltip>
        ))}
      </Box>
    </Box>
  );
}

export function JourneyMap({ journey }) {
  const stages = journey?.stages || [];
  if (!stages.length) return null;
  const cols = `minmax(var(--space-9), max-content) repeat(${stages.length}, minmax(calc(var(--space-9) * 3.5), 1fr))`;
  return (
    <ScrollArea scrollbars="horizontal" type="auto">
      <Grid columns={cols} gapX="3" gapY="3" pb="4" className="hub-jm">
        <Box />
        {stages.map((s, i) => (
          <Flex
            key={i}
            direction="column"
            gap="2"
            className="hub-jm-head"
            data-problem={isProblem(s.pains) || undefined}
          >
            <Flex align="center" gap="2">
              <Badge
                size="1"
                variant={isProblem(s.pains) ? "solid" : "soft"}
                color={isProblem(s.pains) ? undefined : "gray"}
                highContrast={!isProblem(s.pains)}
              >
                {s.n}
              </Badge>
              {isProblem(s.pains) && (
                <Text size="1" weight="bold" className="hub-jm-flag">
                  Problem
                </Text>
              )}
            </Flex>
            <Heading as="h3" size="3">
              {plain(s.stage)}
            </Heading>
          </Flex>
        ))}

        <Lens label="Doing" />
        {stages.map((s, i) => (
          <Cell key={i}>
            <Text size="2">{plain(s.doing)}</Text>
          </Cell>
        ))}

        <Lens label="Thinking" />
        {stages.map((s, i) => (
          <Cell key={i}>
            <Text size="2" color="gray" className="hub-jm-quote">
              {plain(s.thinking)}
            </Text>
          </Cell>
        ))}

        <Lens label="Feeling" />
        <Feelings stages={stages} />

        <Lens label="Pain points" />
        {stages.map((s, i) => (
          <Cell key={i} problem={isProblem(s.pains)}>
            <Text size="2">{plain(s.pains) || "None noted"}</Text>
          </Cell>
        ))}

        <Lens label="Opportunities" />
        {stages.map((s, i) => (
          <Cell key={i}>
            <Text size="2">{plain(s.opportunities) || "None yet"}</Text>
          </Cell>
        ))}

        <Lens label="Source" />
        {stages.map((s, i) => (
          <Cell key={i}>
            {isAssumption(s.source) ? (
              <Badge variant="outline" color="gray" highContrast>
                Assumption
              </Badge>
            ) : (
              <Text size="1" color="gray">
                {plain(s.source)}
              </Text>
            )}
          </Cell>
        ))}
      </Grid>
    </ScrollArea>
  );
}
