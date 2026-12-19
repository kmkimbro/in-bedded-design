import { Badge, Box, Button, Flex, Heading, Link, TabNav, Text } from "@radix-ui/themes";
import { ArrowLeftIcon, ExternalLinkIcon } from "@radix-ui/react-icons";
import { EmptyState } from "../components/organisms.jsx";
import { Pin, PinGlyph, useHub } from "../components/shared.jsx";
import { cap, href } from "../lib.js";

const letter = (c) => c.concept.toUpperCase();

/** The concept's own badges: what the person decided about it, and its audit. */
function ConceptBadges({ c }) {
  return (
    <>
      <Badge variant="soft" highContrast color={c.status === "picked" ? undefined : "gray"}>
        {cap(c.status)}
      </Badge>
      {c.audit && (
        <Badge variant="soft" highContrast color="gray">
          Audit {c.audit === "PASS" ? "passed" : "failed"}
        </Badge>
      )}
    </>
  );
}

/** A concept as a pin: its first screen on the tile, opens the concept inside the hub. */
export function ConceptCard({ p, c }) {
  return (
    <Pin
      href={href("prototypes", p.slug, "concept", c.concept)}
      title={`${letter(c)} · ${c.name}`}
      accent={c.status === "picked"}
      media={
        c.cover ? (
          <Box className="hub-pin-shot">
            <img src={c.cover} alt="" />
          </Box>
        ) : (
          <PinGlyph big={letter(c)} small={c.embed ? "Click to try it" : "Not built yet"} />
        )
      }
      overlay={<ConceptBadges c={c} />}
      meta={c.embed ? "Opens here, clickable" : "Not bundled yet: run npm run prototypes in hub/"}
      description={c.direction}
    />
  );
}

/**
 * One concept, running inside the hub: the prototype in a frame, with the other concepts a click away.
 * The prototype is a copy of the sandbox (scripts/bundle-prototypes.mjs), served from the hub's own files.
 */
export function Concept({ slug, concept }) {
  const { projects } = useHub();
  const p = projects.find((x) => x.slug === slug);
  const c = p?.concepts.find((x) => x.concept === concept);
  if (!p || !c) {
    return (
      <EmptyState
        level="h1"
        title="This concept isn't here"
        why={p ? `${p.name} has no concept "${concept}".` : `There's no project called "${slug}".`}
        action={
          <Button asChild variant="soft" highContrast>
            <a href={href("prototypes", p ? slug : "")}>{p ? `Back to ${p.name}` : "See all prototypes"}</a>
          </Button>
        }
      />
    );
  }
  return (
    <Flex direction="column" gap="4">
      <Link href={href("prototypes", p.slug)} size="2">
        <ArrowLeftIcon aria-hidden /> {p.name}
      </Link>

      <Flex justify="between" align="end" gap="4" wrap="wrap">
        <Box minWidth="0">
          <Flex gap="2" align="center" mb="2">
            <ConceptBadges c={c} />
          </Flex>
          <Heading as="h1" size="7">
            {letter(c)} · {c.name}
          </Heading>
        </Box>
        {c.embed && (
          <Button asChild size="2" variant="ghost" color="gray" highContrast>
            <a href={c.embed} target="_blank" rel="noreferrer">
              Open on its own <ExternalLinkIcon aria-hidden />
            </a>
          </Button>
        )}
      </Flex>

      {p.concepts.length > 1 && (
        <TabNav.Root aria-label="Concepts">
          {p.concepts.map((x) => (
            <TabNav.Link key={x.concept} href={href("prototypes", p.slug, "concept", x.concept)} active={x.concept === c.concept}>
              {letter(x)} · {x.name}
            </TabNav.Link>
          ))}
        </TabNav.Root>
      )}

      {c.direction && (
        <Box maxWidth="70ch">
          <Text as="p" size="3" color="gray">
            {c.direction}
          </Text>
        </Box>
      )}

      {c.embed ? (
        <Flex direction="column" className="hub-embed-inline">
          <iframe key={c.embed} title={`Concept ${letter(c)}: ${c.name}`} src={c.embed} className="hub-embed" />
        </Flex>
      ) : (
        <EmptyState
          title="This concept isn't in Canopy yet"
          why="It's built in the project's sandbox but hasn't been bundled into the hub. Run npm run prototypes in hub/, then rebuild."
        />
      )}
    </Flex>
  );
}
