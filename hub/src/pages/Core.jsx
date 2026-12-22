import { useState } from "react";
import {
  AspectRatio,
  Badge,
  Box,
  Button,
  Code,
  Flex,
  Grid,
  Heading,
  Inset,
  Link,
  SegmentedControl,
  TabNav,
  Text,
} from "@radix-ui/themes";
import { PREVIEWS } from "../components/ComponentPreviews.jsx";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BackpackIcon,
  BlendingModeIcon,
  CheckboxIcon,
  ComponentInstanceIcon,
  MagnifyingGlassIcon,
  PaperPlaneIcon,
  PersonIcon,
  ReaderIcon,
  StarIcon,
  UpdateIcon,
} from "@radix-ui/react-icons";
import { BulkEdit } from "../covers/SampleScreens.jsx";
import { EmbeddedTool } from "./EmbeddedTool.jsx";
import {
  EmptyState,
  FilterBar,
  SearchField,
} from "../components/organisms.jsx";
import {
  Command,
  ExternalLink,
  Frontmatter,
  Markdown,
  Masonry,
  PageHeader,
  Pin,
  PinGlyph,
  SeverityBadge,
  StarterBadge,
  focusById,
  useHub,
} from "../components/shared.jsx";
import { cap, href, matches } from "../lib.js";

// The picture on each section's title card, the same as its Overview tile and branch node.
const SECTION_ICON = {
  "design-system": <BlendingModeIcon />,
  organisms: <ComponentInstanceIcon />,
  icons: <StarIcon />,
  heuristics: <CheckboxIcon />,
  personas: <PersonIcon />,
  journeys: <PaperPlaneIcon />,
  research: <MagnifyingGlassIcon />,
  training: <BackpackIcon />,
  updates: <UpdateIcon />,
};

const SECTIONS = [
  { id: "design-system", label: "Design system" },
  { id: "organisms", label: "Organisms" },
  { id: "icons", label: "Icons" },
  { id: "heuristics", label: "Heuristics" },
  { id: "personas", label: "Personas" },
  { id: "journeys", label: "Journeys" },
  { id: "research", label: "Research" },
  { id: "training", label: "Training" },
  { id: "updates", label: "Roots updates" },
];

// One line under each section's title: what it is, and what builds from it.
const INTRO = {
  heuristics:
    "General UX rules, written as pass or fail checks. Every build and audit is checked against them.",
  organisms:
    "Groups of components with rules. Builds follow them and audits check them.",
  personas: "Who we build for, with a source for every claim.",
  journeys: "The stages each persona goes through to get a job done.",
  research: "Findings from customer calls, each with its sources.",
  training:
    "How this team designs: lectures and talks, with their slides. Exploration follows the innovation process here.",
  "design-system":
    "Radix Themes: the guides and every component, live.",
  icons:
    "Every Radix icon in the design system. Copy one, edit it, and save it back as a new icon.",
  updates:
    "What shipped prototypes taught us, as proposed changes to Roots. Nothing changes until you approve it: the PM asks at Delivery, or run /pm.",
};

const ADD_COMMAND = {
  heuristics: "/add-heuristic",
  organisms: "/organism-manager",
  personas: "/add-persona",
  journeys: "/add-journey",
  research: "/add-research",
};

const NOUN = {
  heuristics: "heuristics",
  organisms: "organisms",
  personas: "personas",
  journeys: "journeys",
  research: "research findings",
  training: "training",
};

const SECTION_ICONS = {
  heuristics: <ReaderIcon />,
  organisms: <ComponentInstanceIcon />,
  personas: <PersonIcon />,
  journeys: <ArrowRightIcon />,
  research: <MagnifyingGlassIcon />,
  training: <BackpackIcon />,
};

const PROPOSAL_NOUN = { organism: "Organism", heuristic: "Heuristic", persona: "Persona", journey: "Journey", research: "Research" };
const proposalNoun = (group) => Object.entries(PROPOSAL_NOUN).find(([k]) => group.toLowerCase().includes(k))?.[1] || "Change";

/** CORE changes proposed by finished prototypes (core-proposals.md). Open ones need you, so they get the accent. */
function Proposals() {
  const { projects } = useHub();
  const all = projects.flatMap((p) => p.proposals.map((x, i) => ({ ...x, project: p, key: `${p.slug}-${i}` })));
  const open = all.filter((x) => !x.done);
  const applied = all.filter((x) => x.done);
  if (all.length === 0)
    return (
      <EmptyState
        level="h2"
        title="No Roots updates yet"
        why="At Delivery, the core-learner writes what a prototype taught us as proposed changes to Roots. They show up here for you to approve."
      />
    );
  const pin = (x) => (
    <Pin
      key={x.key}
      href={href("prototypes", x.project.slug)}
      accent={!x.done}
      media={<PinGlyph big={proposalNoun(x.group)} small={cap(x.kind || "")} />}
      overlay={
        x.done ? (
          <Badge variant="soft" color="gray" highContrast>
            Applied
          </Badge>
        ) : (
          <Badge variant="solid" color="gray" highContrast>
            Needs you
          </Badge>
        )
      }
      corner={
        x.project.sample && (
          <Badge variant="soft" color="gray" highContrast>
            Sample
          </Badge>
        )
      }
      title={x.title}
      meta={[x.project.name, x.skill].filter(Boolean).join(" · ")}
      description={x.text}
    />
  );
  return (
    <Flex direction="column" gap="7">
      {open.length > 0 && <Masonry>{open.map(pin)}</Masonry>}
      {applied.length > 0 && (
        <Flex direction="column" gap="4">
          <Heading as="h2" size="5">
            Applied
          </Heading>
          <Masonry>{applied.map(pin)}</Masonry>
        </Flex>
      )}
    </Flex>
  );
}

// Big type for a tile: a short name ("Dana Reyes, the overloaded solo" -> "Dana Reyes"), or initials.
const initials = (t = "") => {
  const head = t.split(",")[0].trim();
  if (head && head.length <= 12) return head;
  return t
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
};

/** The first paragraph of a CORE file, as plain text, cut to about two lines. */
function summary(body = "") {
  const para = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .find((p) => p && !/^(#|\||-|\*|>|```|<)/.test(p));
  const text = (para || "")
    .replace(/[`*_]/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ");
  return text.length > 150
    ? text.slice(0, 147).replace(/\s\S*$/, "") + "…"
    : text;
}

// Organisms render live, small, on their pins. Sample content only.
const noop = () => {};
const ORGANISM_PREVIEWS = {
  "FILTER-BAR": () => (
    <FilterBar
      search="invoice"
      onSearch={noop}
      searchId="pin-filter-search"
      searchLabel="Search invoices"
      options={[{ group: "Status", value: "overdue", label: "Overdue" }]}
      active={["Status:overdue"]}
      onActive={noop}
    />
  ),
  "EMPTY-STATE": () => (
    <EmptyState
      level="h4"
      title="No invoices yet"
      why="Invoices you send show up here, with their status."
      action={
        <Button variant="soft" highContrast>
          New invoice
        </Button>
      }
    />
  ),
  "BULK-ACTION-TABLE": BulkEdit,
};

function itemMeta(section, item) {
  if (section === "heuristics")
    return [item.id, <SeverityBadge key="s" severity={item.severity} />];
  if (section === "organisms")
    return [
      item.id,
      <Badge key="r" variant="soft" color="gray" highContrast>
        {item.rules.length} rules
      </Badge>,
    ];
  if (section === "training")
    return [[item.author, item.slides.length && `${item.slides.length} slides`].filter(Boolean).join(" · ")];
  if (section === "research")
    return [
      item.date,
      item.confidence && (
        <Badge key="c" variant="soft" color="gray" highContrast>
          {item.confidence}
        </Badge>
      ),
    ];
  return [
    item.type && cap(item.type),
    item.confidence && (
      <Badge key="c" variant="soft" color="gray" highContrast>
        {item.confidence}
      </Badge>
    ),
  ];
}

/** A talk's slides, in order. Each opens full size in a new tab. */
function Slides({ slides }) {
  return (
    <Flex direction="column" gap="4" mt="4">
      <Heading as="h2" size="5">
        Slides
      </Heading>
      <Grid columns={{ initial: "1", sm: "2", lg: "3" }} gap="4">
        {slides.map((src, n) => (
          <Flex key={src} direction="column" gap="2" asChild>
            <a href={src} target="_blank" rel="noreferrer" className="hub-slide">
              <AspectRatio ratio={16 / 9}>
                <img src={src} alt={`Slide ${n + 1}`} loading="lazy" className="hub-cover-image" />
              </AspectRatio>
              <Text size="1" color="gray" highContrast>
                Slide {n + 1}
              </Text>
            </a>
          </Flex>
        ))}
      </Grid>
    </Flex>
  );
}

function Collection({ section, slug }) {
  const { core, repo } = useHub();
  const [query, setQuery] = useState("");
  const items = core[section] || [];
  const list = items.filter((i) =>
    matches(query, i.title, i.id, i.slug, i.body),
  );
  const selected = items.find((i) => i.slug === slug);

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ReaderIcon />}
        title={`No ${NOUN[section]} yet`}
        why={`Nothing has been added to Roots' ${NOUN[section]}, so agents treat anything about them as a guess. Add the first one in Claude Code.`}
        action={ADD_COMMAND[section] ? <Command>{ADD_COMMAND[section]}</Command> : <Code highContrast>core/{section}/</Code>}
      />
    );
  }

  if (selected) {
    return (
      <Flex direction="column" gap="4">
        <Link href={href("core", section)} size="2" weight="medium">
          <ArrowLeftIcon aria-hidden /> All {NOUN[section]}
        </Link>
        <Box p="6" className="hub-card hub-panel">
          <Flex direction="column" gap="4">
            <Flex justify="between" align="start" gap="3" wrap="wrap">
              <Flex align="center" gap="2" wrap="wrap">
                {selected.id && (
                  <Code highContrast size="3">
                    {selected.id}
                  </Code>
                )}
                <SeverityBadge severity={selected.severity} />
                <StarterBadge starter={selected.starter} />
                {selected.status && selected.status !== "active" && (
                  <Badge color="gray" highContrast>
                    {cap(selected.status)}
                  </Badge>
                )}
              </Flex>
              {repo?.url && (
                <ExternalLink
                  href={`${repo.url}/blob/${repo.branch}/${selected.file}`}
                  size="2"
                >
                  {selected.file}
                </ExternalLink>
              )}
            </Flex>
            <Frontmatter
              data={selected.data}
              skip={[
                "id",
                "name",
                "title",
                "finding",
                "starter",
                "severity",
                "status",
              ]}
            />
            <Markdown file={selected.file}>{selected.body}</Markdown>
          </Flex>
        </Box>
        {selected.slides?.length > 0 && <Slides slides={selected.slides} />}
      </Flex>
    );
  }

  return (
    <Flex direction="column" gap="5">
      <SearchField
        id="core-search"
        label={`Search ${NOUN[section]} by title, id or text`}
        value={query}
        onChange={setQuery}
      />
      {list.length === 0 ? (
        <EmptyState
          title="Nothing matches"
          why="Your search doesn't match any file."
          action={
            <Button
              variant="soft"
              highContrast
              onClick={() => {
                setQuery("");
                focusById("core-search");
              }}
            >
              Clear search
            </Button>
          }
        />
      ) : (
        <Masonry>
          {list.map((i) => {
            const [meta] = itemMeta(section, i);
            const Live =
              section === "organisms" ? ORGANISM_PREVIEWS[i.id] : null;
            return (
              <Pin
                key={i.slug}
                href={href("core", section, i.slug)}
                accent={i.severity === "blocking"}
                media={
                  i.slides?.length ? (
                    <Box className="hub-pin-shot">
                      <img src={i.slides[0]} alt="" />
                    </Box>
                  ) : Live ? (
                    <Box className="hub-pin-stage" aria-hidden>
                      <Box className="hub-pin-panel hub-pin-live">
                        <Live />
                      </Box>
                    </Box>
                  ) : (
                    <PinGlyph
                      icon={SECTION_ICONS[section]}
                      big={i.id || initials(i.title)}
                      small={cap(i.category || i.type || "")}
                    />
                  )
                }
                overlay={<SeverityBadge severity={i.severity} />}
                corner={<StarterBadge starter={i.starter} />}
                title={i.title}
                meta={[
                  meta,
                  section === "organisms" && `${i.rules.length} rules`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
                description={summary(i.body)}
              />
            );
          })}
        </Masonry>
      )}
    </Flex>
  );
}

function DesignSystem({ slug }) {
  const { core, repo } = useHub();
  const ds = core.designSystem;
  const [view, setView] = useState(
    slug && slug !== "components" ? "docs" : "components",
  );
  const [query, setQuery] = useState("");
  const doc =
    ds.docs.find((d) => d.slug === slug) ||
    ds.docs.find((d) => d.slug === "README") ||
    ds.docs[0];
  const components = ds.components.filter((c) =>
    matches(query, c.name, ...(c.parts || [])),
  );

  return (
    <Flex direction="column" gap="4">
      <SegmentedControl.Root value={view} onValueChange={setView}>
        <SegmentedControl.Item value="docs">Guides</SegmentedControl.Item>
        <SegmentedControl.Item value="components">
          Components ({ds.components.length})
        </SegmentedControl.Item>
      </SegmentedControl.Root>

      {view === "docs" ? (
        <Grid columns={{ initial: "1", md: "220px 1fr" }} gap="5" align="start">
          <Flex direction="column" gap="3">
            {ds.docs.map((d) => (
              <Link
                key={d.slug}
                href={href("core", "design-system", d.slug)}
                size="2"
                weight={doc?.slug === d.slug ? "bold" : "regular"}
                aria-current={doc?.slug === d.slug ? "page" : undefined}
              >
                {d.title}
              </Link>
            ))}
          </Flex>
          {doc && (
            <Box p="5" className="hub-card hub-panel">
              <Markdown file={doc.file}>{doc.body}</Markdown>
            </Box>
          )}
        </Grid>
      ) : (
        <Flex direction="column" gap="3">
          <SearchField
            id="component-search"
            label="Search components by name or part"
            value={query}
            onChange={setQuery}
          />
          {components.length === 0 ? (
            <EmptyState
              title="No components match"
              why="Your search doesn't match any Radix Themes component."
              action={
                <Button
                  variant="soft"
                  highContrast
                  onClick={() => {
                    setQuery("");
                    focusById("component-search");
                  }}
                >
                  Clear search
                </Button>
              }
            />
          ) : (
            <Masonry>
              {components.map((c) => {
                const Preview = PREVIEWS[c.name];
                return (
                  <Pin
                    key={c.name}
                    href={c.docs}
                    external
                    label={`${c.name}, open its Radix docs`}
                    media={
                      <Box className="hub-pin-stage">
                        <Box className="hub-pin-panel">
                          {Preview ? (
                            <Preview />
                          ) : (
                            <Text size="1" color="gray">
                              No preview
                            </Text>
                          )}
                        </Box>
                      </Box>
                    }
                    title={c.name}
                    meta={
                      (c.parts || []).length
                        ? (c.parts || []).join(", ")
                        : "Single component"
                    }
                    description="Opens the Radix docs."
                  />
                );
              })}
            </Masonry>
          )}
          <Text size="1" color="gray">
            Radix Themes {ds.version}, from{" "}
            <Code highContrast>core/design-system/components.json</Code>.{" "}
            {ds.primitives.length} primitives and {ds.appComponents.length} app
            components are listed alongside.
          </Text>
        </Flex>
      )}
    </Flex>
  );
}

export function Core({ section = "design-system", slug }) {
  const { core } = useHub();
  const current = SECTIONS.find((s) => s.id === section) || SECTIONS[0];
  const count = (id) =>
    id === "design-system"
      ? core.designSystem.components.length
      : id === "icons"
        ? null
        : (core[id] || []).length;
  return (
    <Flex direction="column" gap="4">
      <PageHeader eyebrow="Roots" title={current.label} icon={SECTION_ICON[current.id]}>
        {INTRO[current.id]}
      </PageHeader>
      {/* The sidebar lists the sections from md up; on small screens, where it's hidden, they're tabs. */}
      <Box display={{ initial: "block", md: "none" }}>
        <TabNav.Root size="1" aria-label="Roots sections">
          {SECTIONS.map((s) => (
            <TabNav.Link
              key={s.id}
              href={href("core", s.id)}
              active={section === s.id}
            >
              {s.label}
              {count(s.id) !== null && (
                <Badge ml="2" size="1" variant="soft" color="gray" highContrast>
                  {count(s.id)}
                </Badge>
              )}
            </TabNav.Link>
          ))}
        </TabNav.Root>
      </Box>
      {section === "design-system" ? (
        <DesignSystem slug={slug} />
      ) : section === "icons" ? (
        <EmbeddedTool route="core/icons" inline />
      ) : section === "updates" ? (
        <Proposals />
      ) : (
        <Collection key={section} section={section} slug={slug} />
      )}
    </Flex>
  );
}
