import { useState } from "react";
import { Badge, Box, Button, Card, Code, DataList, Flex, Grid, Heading, Inset, Link, SegmentedControl, TabNav, Text } from "@radix-ui/themes";
import { PREVIEWS } from "../components/ComponentPreviews.jsx";
import { ReaderIcon } from "@radix-ui/react-icons";
import { EmptyState, SearchField } from "../components/organisms.jsx";
import { Command, ExternalLink, Frontmatter, Markdown, PageHeader, SeverityBadge, StarterBadge, focusById, useHub } from "../components/shared.jsx";
import { cap, href, matches } from "../lib.js";

const SECTIONS = [
  { id: "heuristics", label: "Heuristics" },
  { id: "organisms", label: "Organisms" },
  { id: "personas", label: "Personas" },
  { id: "journeys", label: "Journeys" },
  { id: "research", label: "Research" },
  { id: "design-system", label: "Design system" },
];

const ADD_COMMAND = {
  heuristics: "/add-heuristic",
  organisms: "/organism-manager",
  personas: "/add-persona",
  journeys: "/add-journey",
  research: "/add-research",
};

const NOUN = { heuristics: "heuristics", organisms: "organisms", personas: "personas", journeys: "journeys", research: "research findings" };

function itemMeta(section, item) {
  if (section === "heuristics") return [item.id, <SeverityBadge key="s" severity={item.severity} />];
  if (section === "organisms")
    return [
      item.id,
      <Badge key="r" variant="soft" color="gray" highContrast>
        {item.rules.length} rules
      </Badge>,
    ];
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

function Collection({ section, slug }) {
  const { core, repo } = useHub();
  const [query, setQuery] = useState("");
  const items = core[section] || [];
  const list = items.filter((i) => matches(query, i.title, i.id, i.slug, i.body));
  const selected = items.find((i) => i.slug === slug) || list[0];

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ReaderIcon />}
        title={`No ${NOUN[section]} yet`}
        why={`Nothing has been added to the CORE's ${NOUN[section]}, so agents treat anything about them as a guess. Add the first one in Claude Code.`}
        action={<Command>{ADD_COMMAND[section]}</Command>}
      />
    );
  }

  return (
    <Grid columns={{ initial: "1", md: "320px 1fr" }} gap="5" align="start">
      <Flex direction="column" gap="2">
        <SearchField id="core-search" label={`Search ${NOUN[section]} by title, id or text`} value={query} onChange={setQuery} maxWidth="none" />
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
          list.map((i) => {
            const [meta, badge] = itemMeta(section, i);
            const isSelected = selected?.slug === i.slug;
            return (
              <Card key={i.slug} asChild variant={isSelected ? "surface" : "ghost"}>
                <a href={href("core", section, i.slug)} aria-current={isSelected ? "page" : undefined}>
                  <Flex direction="column" gap="1">
                    <Text size="2" weight={isSelected ? "bold" : "medium"}>
                      {i.title}
                    </Text>
                    <Flex align="center" gap="2" wrap="wrap">
                      {meta && (
                        <Text size="1" color="gray">
                          {meta}
                        </Text>
                      )}
                      {badge}
                      <StarterBadge starter={i.starter} />
                    </Flex>
                  </Flex>
                </a>
              </Card>
            );
          })
        )}
      </Flex>

      {selected && (
        <Card size="3">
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
                <ExternalLink href={`${repo.url}/blob/${repo.branch}/${selected.file}`} size="2">
                  {selected.file}
                </ExternalLink>
              )}
            </Flex>
            <Frontmatter data={selected.data} skip={["id", "name", "title", "finding", "starter", "severity", "status"]} />
            <Markdown file={selected.file}>{selected.body}</Markdown>
          </Flex>
        </Card>
      )}
    </Grid>
  );
}

function DesignSystem({ slug }) {
  const { core, theme, repo } = useHub();
  const ds = core.designSystem;
  const [view, setView] = useState(slug && slug !== "components" ? "docs" : "components");
  const [query, setQuery] = useState("");
  const doc = ds.docs.find((d) => d.slug === slug) || ds.docs.find((d) => d.slug === "README") || ds.docs[0];
  const components = ds.components.filter((c) => matches(query, c.name, ...(c.parts || [])));

  return (
    <Flex direction="column" gap="4">
      <Card>
        <Flex direction="column" gap="2">
          <Text size="2" weight="medium">
            Theme (set once, on the root)
          </Text>
          <DataList.Root size="1" orientation={{ initial: "vertical", sm: "horizontal" }}>
            {Object.entries(theme).map(([k, v]) => (
              <DataList.Item key={k}>
                <DataList.Label minWidth="140px">{k}</DataList.Label>
                <DataList.Value>
                  <Code highContrast>{String(v)}</Code>
                </DataList.Value>
              </DataList.Item>
            ))}
          </DataList.Root>
        </Flex>
      </Card>

      <SegmentedControl.Root value={view} onValueChange={setView}>
        <SegmentedControl.Item value="docs">Guides</SegmentedControl.Item>
        <SegmentedControl.Item value="components">Components ({ds.components.length})</SegmentedControl.Item>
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
            <Card size="3">
              <Markdown file={doc.file}>{doc.body}</Markdown>
            </Card>
          )}
        </Grid>
      ) : (
        <Flex direction="column" gap="3">
          <SearchField id="component-search" label="Search components by name or part" value={query} onChange={setQuery} />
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
            <Grid columns={{ initial: "1", sm: "2", lg: "3" }} gap="4">
              {components.map((c) => {
                const Preview = PREVIEWS[c.name];
                return (
                  <Card key={c.name} size="2">
                    <Flex direction="column" gap="3" height="100%">
                      <Inset side="top" pb="current">
                        <Flex align="center" justify="center" p="4" className="hub-stage">
                          {Preview ? (
                            <Preview />
                          ) : (
                            <Text size="1" color="gray">
                              No preview
                            </Text>
                          )}
                        </Flex>
                      </Inset>
                      <Flex align="start" justify="between" gap="3">
                        <Box minWidth="0">
                          <Heading as="h3" size="3">
                            {c.name}
                          </Heading>
                          <Text as="p" size="1" color="gray">
                            {(c.parts || []).length ? (c.parts || []).join(", ") : "Single component"}
                          </Text>
                        </Box>
                        <ExternalLink href={c.docs} size="2" aria-label={`${c.name} docs`}>
                          Docs
                        </ExternalLink>
                      </Flex>
                    </Flex>
                  </Card>
                );
              })}
            </Grid>
          )}
          <Text size="1" color="gray">
            Radix Themes {ds.version}, from <Code highContrast>core/design-system/components.json</Code>. {ds.primitives.length} primitives and{" "}
            {ds.appComponents.length} app components are listed alongside.
          </Text>
        </Flex>
      )}
    </Flex>
  );
}

export function Core({ section = "heuristics", slug }) {
  const { core } = useHub();
  const count = (id) => (id === "design-system" ? core.designSystem.components.length : (core[id] || []).length);
  return (
    <Flex direction="column" gap="4">
      <PageHeader title="CORE">What every design agent builds from and checks itself against.</PageHeader>
      <TabNav.Root size="1" aria-label="CORE sections">
        {SECTIONS.map((s) => (
          <TabNav.Link key={s.id} href={href("core", s.id)} active={section === s.id}>
            {s.label}
            <Badge ml="2" size="1" variant="soft" color="gray" highContrast>
              {count(s.id)}
            </Badge>
          </TabNav.Link>
        ))}
      </TabNav.Root>
      {section === "design-system" ? <DesignSystem slug={slug} /> : <Collection key={section} section={section} slug={slug} />}
    </Flex>
  );
}
