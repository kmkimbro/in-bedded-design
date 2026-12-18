import { useMemo } from "react";
import { Badge, Box, Button, Callout, Code, Flex, Link, SegmentedControl, Table, Text } from "@radix-ui/themes";
import { CheckCircledIcon, CheckboxIcon, CommitIcon, ExclamationTriangleIcon } from "@radix-ui/react-icons";
import { EmptyState, FilterBar, applyFilters } from "../components/organisms.jsx";
import { Command, ExternalLink, Masonry, PageHeader, Person, Pin, PinGlyph, focusById, useHub } from "../components/shared.jsx";
import { href, isWaiting, matches, timeAgo, useSessionState } from "../lib.js";

const KIND_LABEL = { pr: "Pull request", issue: "Issue", ticket: "Ticket" };
const SOURCE_LABEL = { github: "GitHub", linear: "Linear" };
const sourceName = (s) => SOURCE_LABEL[s] || s;
const SORTS = [
  { value: "updated", label: "Recently updated" },
  { value: "key", label: "Number" },
];

/** A ticket or pull request as a pin: its prototype's screen when it has one, else its number, big. */
export function WorkPin({ item: i, level = "h2", latest = false }) {
  const { projects } = useHub();
  const project = i.project ? projects.find((p) => p.slug === i.project) : null;
  const number = i.key.split("#").pop();
  // The most recently updated item gets the ink tile. Heights vary with the number, for the masonry's rhythm.
  const height = ["160px", "200px", "240px"][Number(number) % 3 || 0];
  return (
    <Pin
      href={i.url}
      external
      level={level}
      accent={!!project && isWaiting(project)}
      tone={!project?.cover && latest && !(project && isWaiting(project)) ? "ink" : undefined}
      media={
        project?.cover ? (
          <Box className="hub-pin-shot">
            <img src={project.cover} alt="" />
          </Box>
        ) : (
          <PinGlyph
            icon={i.kind === "pr" ? <CommitIcon /> : <CheckboxIcon />}
            big={i.key.includes("#") ? `#${number}` : i.key}
            small={i.repo?.split("/").pop()}
            height={height}
          />
        )
      }
      overlay={
        <Badge variant="soft" color="gray" highContrast>
          {i.draft ? "Draft PR" : i.kind === "pr" ? "PR" : KIND_LABEL[i.kind] || i.kind}
        </Badge>
      }
      title={i.title}
      meta={`${i.key} · updated ${timeAgo(i.updatedAt)}`}
    >
      {i.excerpt && (
        <Text size="2" color="gray">
          {i.excerpt}
        </Text>
      )}
      <Flex align="center" gap="2" wrap="wrap">
        <Person name={i.author} src={i.authorAvatar} size="1" />
        <Text size="1">{i.author}</Text>
        {project && (
          <Link href={href("prototypes", project.slug)} size="1" weight="medium">
            {project.name}
          </Link>
        )}
      </Flex>
    </Pin>
  );
}

export function Work() {
  const { work, projects, ticketsTool, repo } = useHub();
  const [search, setSearch] = useSessionState("hub.work.search", "");
  const [active, setActive] = useSessionState("hub.work.filters", []);
  const [sort, setSort] = useSessionState("hub.work.sort", "updated");
  const [view, setView] = useSessionState("hub.work.view", "pins");

  const options = useMemo(() => {
    const kinds = [...new Set(work.items.map((i) => i.kind))];
    const repos = [...new Set(work.items.map((i) => i.repo))];
    return [
      ...kinds.map((k) => ({ group: "Type", value: k, label: KIND_LABEL[k] || k })),
      ...(repos.length > 1 ? repos.map((r) => ({ group: "Repo", value: r, label: r.split("/").pop() })) : []),
      { group: "Status", value: "draft", label: "Drafts" },
      { group: "Status", value: "linked", label: "Linked to a prototype" },
    ];
  }, [work.items]);

  const list = applyFilters(
    work.items.filter((i) => matches(search, i.title, i.key, i.repo, i.branch, i.author, ...(i.labels || []))),
    active,
    (i, group) => (group === "Type" ? [i.kind] : group === "Repo" ? [i.repo] : [i.draft ? "draft" : "", i.project ? "linked" : ""]),
  ).sort((a, b) => (sort === "key" ? a.key.localeCompare(b.key, undefined, { numeric: true }) : (b.updatedAt || "").localeCompare(a.updatedAt || "")));

  const newest = work.items.reduce((a, b) => ((b.updatedAt || "") > (a?.updatedAt || "") ? b : a), null);
  const projectName = (slug) => projects.find((p) => p.slug === slug)?.name || slug;

  return (
    <Flex direction="column" gap="4">
      <PageHeader
        title="Work"
        actions={
          work.items.length > 0 && (
            <SegmentedControl.Root value={view} onValueChange={setView} aria-label="View">
              <SegmentedControl.Item value="pins">Pins</SegmentedControl.Item>
              <SegmentedControl.Item value="list">List</SegmentedControl.Item>
            </SegmentedControl.Root>
          )
        }
      >
        Open tickets and pull requests, and the prototype each belongs to.
      </PageHeader>
      {work.errors.map((e) => (
        <Callout.Root key={e.source} highContrast>
          <Callout.Icon>
            <ExclamationTriangleIcon />
          </Callout.Icon>
          <Callout.Text>
            {sourceName(e.source)} didn't load: {e.message}
          </Callout.Text>
        </Callout.Root>
      ))}

      {ticketsTool && !work.sources.includes(ticketsTool) && (
        <Callout.Root color="gray" variant="surface" highContrast>
          <Callout.Text>
            Your pipeline files tickets in {sourceName(ticketsTool)}, and this list shows {work.sources.map(sourceName).join(" and ")}. To include them, add{" "}
            <Code highContrast>{ticketsTool}</Code> to <Code highContrast>hub.work.sources</Code> in <Code highContrast>design-system.config.yaml</Code>.
          </Callout.Text>
        </Callout.Root>
      )}

      {work.items.length === 0 && !work.errors.length ? (
        <EmptyState
          icon={<CheckCircledIcon />}
          title="No open work"
          why={`There are no open tickets or pull requests in ${work.sources.map(sourceName).join(" or ")}.`}
          action={
            repo?.url ? (
              <Button asChild variant="soft" highContrast>
                <a href={`${repo.url}/issues/new`} target="_blank" rel="noreferrer">
                  Open an issue
                </a>
              </Button>
            ) : (
              <Command>/discovery</Command>
            )
          }
        />
      ) : work.items.length > 0 ? (
        <>
          <FilterBar
            search={search}
            onSearch={setSearch}
            searchId="work-search"
            searchLabel="Search work by title, number, repo or label"
            options={options}
            active={active}
            onActive={setActive}
            sort={sort}
            onSort={setSort}
            sortOptions={SORTS}
          />
          {list.length === 0 ? (
            <EmptyState
              title="No work matches"
              why="Your search or filters don't match any open ticket or pull request."
              action={
                <Button
                  variant="soft"
                  highContrast
                  onClick={() => {
                    setSearch("");
                    setActive([]);
                    focusById("work-search");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : view === "pins" ? (
            <Masonry min="260px">
              {list.map((i) => (
                <WorkPin key={i.url} item={i} latest={i === newest} />
              ))}
            </Masonry>
          ) : (
            <Table.Root variant="surface" size="3">
              <Table.Header>
                <Table.Row>
                  <Table.ColumnHeaderCell>Title</Table.ColumnHeaderCell>
                  <Table.ColumnHeaderCell>Type</Table.ColumnHeaderCell>
                  <Table.ColumnHeaderCell>Prototype</Table.ColumnHeaderCell>
                  <Table.ColumnHeaderCell>Updated</Table.ColumnHeaderCell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {list.map((i) => (
                  <Table.Row key={i.url}>
                    <Table.RowHeaderCell>
                      <Flex gap="3" align="center">
                        <Person name={i.author} src={i.authorAvatar} size="2" />
                        <Flex direction="column" gap="1">
                          <ExternalLink href={i.url} weight="medium" highContrast underline="hover">
                            {i.title}
                          </ExternalLink>
                          <Text size="1" color="gray">
                            {i.key}
                            {i.branch ? ` · ${i.branch}` : ""}
                            {i.base && i.base !== "main" ? ` → ${i.base}` : ""}
                          </Text>
                        </Flex>
                      </Flex>
                    </Table.RowHeaderCell>
                    <Table.Cell>
                      <Flex gap="1" wrap="wrap">
                        <Badge variant="soft" color="gray" highContrast>
                          {KIND_LABEL[i.kind] || i.kind}
                        </Badge>
                        {i.draft && (
                          <Badge variant="outline" color="gray" highContrast>
                            Draft
                          </Badge>
                        )}
                        {i.kind === "ticket" && i.state && (
                          <Badge variant="outline" color="gray" highContrast>
                            {i.state}
                          </Badge>
                        )}
                      </Flex>
                    </Table.Cell>
                    <Table.Cell>
                      {i.project ? (
                        <Link href={href("prototypes", i.project)} size="2">
                          {projectName(i.project)}
                        </Link>
                      ) : (
                        <Text size="2" color="gray">
                          None
                        </Text>
                      )}
                    </Table.Cell>
                    <Table.Cell>
                      <Text size="2" color="gray">
                        {timeAgo(i.updatedAt)}
                      </Text>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          )}
        </>
      ) : null}
    </Flex>
  );
}
