import { Badge, Flex } from "@radix-ui/themes";
import { MixIcon } from "@radix-ui/react-icons";
import { EmptyState } from "../components/organisms.jsx";
import { Command, Masonry, PageHeader, Pin, PinGlyph, useHub } from "../components/shared.jsx";
import { cap } from "../lib.js";

/**
 * Where new branches come from: the roadmap planner's latest sweep (roadmap/YYYY-MM-DD.md),
 * problems it found in Granola calls, Slack and Linear, ranked by impact and confidence.
 * High-confidence items not tracked yet get the accent: they are ready for you to start.
 */
export function Roadmap() {
  const { roadmap } = useHub();
  const items = roadmap?.items || [];
  return (
    <Flex direction="column" gap="5">
      <PageHeader title="Roadmap" icon={<MixIcon />}>
        Problems worth a new prototype, found in customer calls, Slack and Linear. Start one with /discovery.
        {roadmap?.date && ` From the sweep on ${roadmap.date}${roadmap.sources ? ` (${roadmap.sources.split(". ")[0].replace(/\.$/, "")})` : ""}.`}
      </PageHeader>
      {items.length === 0 ? (
        <EmptyState
          level="h2"
          title="No roadmap sweep yet"
          why="The roadmap planner looks through recent calls, Slack and Linear and suggests problems to work on. Run it in Claude Code."
          action={<Command>/roadmap</Command>}
        />
      ) : (
        <Masonry>
          {items.map((it) => {
            const ready = it.confidence === "high" && /^no\b/i.test(it.tracked);
            return (
              <Pin
                key={it.rank}
                accent={ready}
                media={<PinGlyph big={`#${it.rank}`} small={[it.size && `Size ${it.size}`, it.confidence && `${cap(it.confidence)} confidence`].filter(Boolean).join(" · ")} />}
                overlay={
                  /^no\b/i.test(it.tracked) || !it.tracked ? (
                    <Badge variant="soft" color="gray" highContrast>
                      Not tracked
                    </Badge>
                  ) : (
                    <Badge variant="soft" color="gray" highContrast>
                      {it.tracked}
                    </Badge>
                  )
                }
                corner={
                  roadmap.sample && (
                    <Badge variant="soft" color="gray" highContrast>
                      Sample
                    </Badge>
                  )
                }
                title={it.title}
                meta={it.who}
                description={[it.evidence, it.next && `Next: ${it.next}`].filter(Boolean).join(" ")}
              />
            );
          })}
        </Masonry>
      )}
    </Flex>
  );
}
