import { useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Callout,
  Card,
  Checkbox,
  Dialog,
  DropdownMenu,
  Flex,
  Heading,
  IconButton,
  Table,
  Text,
  TextField,
} from "@radix-ui/themes";
import {
  ChevronDownIcon,
  Cross2Icon,
  CrossCircledIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
  MixerHorizontalIcon,
} from "@radix-ui/react-icons";
import { formatDate, isUpcoming, plural } from "./data.js";
import { FlowHeader, Page } from "./parts.jsx";

const PAGE_SIZE = 10;

// A row becomes a client if it's in, has a name, and isn't an extra payment row merged into another row.
export const importable = (r) => r.included && Boolean(r.name) && !r.mergeInto;

/** What a row needs, in words (status is never colour alone). null = nothing to do. */
const rowStatus = (r, failed) => {
  if (!r.included) return null;
  if (failed) return { color: "red", text: "Email already used" };
  if (!r.problem) return null;
  return { color: r.problem.kind === "noName" ? "red" : "amber", text: r.problem.text };
};

/** One row as a stack of lines: used in the phone card list. */
function RowDetails({ row: r, failed, onFix }) {
  const status = rowStatus(r, failed);
  return (
    <Flex direction="column" gap="1" minWidth="0" flexGrow="1">
      <Text size="2" weight="medium" color={r.name && r.included ? undefined : "gray"}>
        {r.name || "No name"}
      </Text>
      <Text size="1" color="gray" truncate>
        {r.email || "No email"}
      </Text>
      <Text size="1">
        {r.date ? formatDate(r.date) : "No date"} · {r.type}
        {isUpcoming(r) ? " · upcoming" : ""}
      </Text>
      {!r.included && (
        <Flex>
          <Badge color="gray" variant="soft">
            Left out
          </Badge>
        </Flex>
      )}
      {status && (
        <Flex direction="column" gap="2" align="start" pt="1">
          <Badge color={status.color} variant="soft" className="b-badge-wrap">
            <ExclamationTriangleIcon aria-hidden />
            {status.text}
          </Badge>
          <Button size="2" variant="soft" color="gray" onClick={onFix} aria-label={`Fix ${r.name || "row with no name"}`}>
            Fix
          </Button>
        </Flex>
      )}
    </Flex>
  );
}

/**
 * Step 3: review rows before import (states.md rows 17-24). BULK-ACTION-TABLE, with FILTER-BAR above it
 * (30 rows, over the ~20-row threshold) and EMPTY-STATE when a filter matches nothing.
 * Upcoming jobs come first (journey stage 4 opportunity: start with what's next).
 */
export function Review({ rows, setRows, fileName, failedIds, onImport, onRetryFailed, onBack, notify }) {
  const [selected, setSelected] = useState(() => new Set(failedIds));
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(() => (failedIds.length ? ["failed"] : [])); // order = order applied (FILTER-BAR Do)
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState(null);
  const [phoneAll, setPhoneAll] = useState(false);

  const problems = rows.filter((r) => r.problem && r.included);
  const failedSet = new Set(failedIds.filter((id) => rows.find((r) => r.id === id)?.conflict));
  const FILTERS = {
    problems: { label: "Needs a look", test: (r) => Boolean(r.problem) },
    upcoming: { label: "Upcoming jobs", test: isUpcoming },
    left: { label: "Left out", test: (r) => !r.included },
    failed: { label: "Didn't import", test: (r) => failedIds.includes(r.id) },
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (r) =>
        filters.every((f) => FILTERS[f].test(r)) &&
        (!q || r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, query, filters, failedIds]);

  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, pages - 1);
  const pageRows = visible.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  const ready = rows.filter(importable);
  const readyJobs = ready.filter(isUpcoming).length;
  const blocked = rows.filter((r) => r.included && !r.name).length;
  const merged = rows.filter((r) => r.included && r.mergeInto).length;

  const toggleFilter = (f, on) => {
    setFilters((cur) => (on ? [...cur.filter((x) => x !== f), f] : cur.filter((x) => x !== f)));
    setPage(0);
  };
  const clearAll = () => {
    setFilters([]);
    setQuery("");
    setPage(0);
  };

  // Selection (BULK-ACTION-TABLE-02, -03). Kept across pages and filters (organism Do).
  const pageIds = pageRows.map((r) => r.id);
  const allOnPage = pageIds.length > 0 && pageIds.every((id) => selected.has(id));
  const someOnPage = pageIds.some((id) => selected.has(id));
  const allVisibleSelected = visible.length > 0 && visible.every((r) => selected.has(r.id));
  const toggle = (id) =>
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  const toggleIds = (ids, on) =>
    setSelected((s) => {
      const n = new Set(s);
      ids.forEach((id) => (on ? n.add(id) : n.delete(id)));
      return n;
    });
  const togglePage = () =>
    setSelected((s) => {
      const n = new Set(s);
      pageIds.forEach((id) => (allOnPage ? n.delete(id) : n.add(id)));
      return n;
    });

  const selectedRows = rows.filter((r) => selected.has(r.id));
  const selectedIncluded = selectedRows.filter((r) => r.included);
  const retrySet = new Set(failedIds);
  const selectedFailed = selectedRows.filter((r) => retrySet.has(r.id) && r.included);

  const setIncluded = (ids, included) => setRows((rs) => rs.map((r) => (ids.includes(r.id) ? { ...r, included } : r)));

  const leaveOut = () => {
    const ids = selectedIncluded.map((r) => r.id);
    setIncluded(ids, false);
    setSelected(new Set());
    // H-003 exception (nothing saved yet), but Undo is cheap, so offer it anyway.
    notify(`${plural(ids.length, "row")} left out of the import`, () => setIncluded(ids, true));
  };
  const putBack = () => {
    const ids = selectedRows.filter((r) => !r.included).map((r) => r.id);
    setIncluded(ids, true);
    setSelected(new Set());
    notify(`${plural(ids.length, "row")} put back in the import`, () => setIncluded(ids, false));
  };

  // Phone list: lead with rows that need a look (problems, failed rows); the rest sit behind "See all".
  const phoneLead = visible.filter((r) => r.included && (r.problem || failedSet.has(r.id)));
  const phoneLeadOnly = !phoneAll && phoneLead.length > 0 && phoneLead.length < visible.length;
  const phoneRows = phoneLeadOnly ? phoneLead : pageRows;
  const phoneIds = phoneRows.map((r) => r.id);
  const phoneAllSelected = phoneIds.length > 0 && phoneIds.every((id) => selected.has(id));
  const phoneSomeSelected = phoneIds.some((id) => selected.has(id));

  const pager = pages > 1 && (
    <Flex justify="between" align="center" gap="2" wrap="wrap">
      <Text size="1" color="gray">
        Rows {safePage * PAGE_SIZE + 1}–{safePage * PAGE_SIZE + pageRows.length} of {visible.length}. Selected rows stay selected when you
        change page.
      </Text>
      <Flex gap="2">
        <Button variant="soft" color="gray" size="2" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>
          Previous
        </Button>
        <Button variant="soft" color="gray" size="2" disabled={safePage >= pages - 1} onClick={() => setPage(safePage + 1)}>
          Next
        </Button>
      </Flex>
    </Flex>
  );

  const scopeText = allVisibleSelected
    ? `All ${plural(visible.length, "row")}${filters.length || query ? " that match" : ""} selected`
    : allOnPage && visible.length > pageIds.length
      ? `All ${pageIds.length} on this page selected`
      : `${selected.size} selected`;

  return (
    <Box>
      <FlowHeader step={3} stepName="Check rows" file={fileName} onBack={onBack} backLabel="Back to columns" />
      <Page size="3">
        <Flex direction="column" gap="4">
          <Flex direction="column" gap="1">
            <Heading as="h2" size="5">
              {failedIds.length ? "Finish the last rows" : "Check your rows"}
            </Heading>
            {failedIds.length === 0 && (
            <Text size="2" color="gray">
              {plural(ready.length, "client")} and {plural(readyJobs, "upcoming job")} ready.{" "}
              {problems.length > 0 ? `${plural(problems.length, "row")} need${problems.length === 1 ? "s" : ""} a look.` : "Nothing needs a look."}
              {merged > 0 && ` ${plural(merged, "extra payment row")} will be merged into ${merged === 1 ? "its client" : "their clients"}.`}
            </Text>
            )}
            <Text size="1" color="gray">
              Saved as you go. If you leave, you can pick up where you left off.
            </Text>
            {failedIds.length === 0 && problems.length > 0 && !filters.includes("problems") && (
              <Flex>
                <Button variant="ghost" size="2" onClick={() => toggleFilter("problems", true)}>
                  Show only the {plural(problems.length, "row")} that need a look
                </Button>
              </Flex>
            )}
          </Flex>

          {failedIds.length > 0 && (
            // Partial failure (states.md row 24): say which rows and why; keep them selected (BULK-ACTION-TABLE Don't).
            <Callout.Root color="red" role="alert">
              <Callout.Icon>
                <CrossCircledIcon aria-hidden />
              </Callout.Icon>
              <Callout.Text>
                {plural(failedIds.length, "row")} didn't import because the email is already used by a client in your account. They're
                selected below. Change the email with Fix, or leave them out. Everything else is in.
              </Callout.Text>
            </Callout.Root>
          )}

          {/* FILTER-BAR */}
          <Flex direction="column" gap="2">
            <Text as="label" htmlFor="b-search" size="2" weight="medium">
              Search rows by name or email
            </Text>
            <Flex align="center" gap="2" wrap="wrap">
              <Box flexGrow="1" minWidth="0">
                <TextField.Root
                  id="b-search"
                  size="3"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(0);
                  }}
                >
                  <TextField.Slot>
                    <MagnifyingGlassIcon aria-hidden />
                  </TextField.Slot>
                </TextField.Root>
              </Box>
              <DropdownMenu.Root>
                <DropdownMenu.Trigger>
                  <Button variant="soft" color="gray" size="3">
                    <MixerHorizontalIcon aria-hidden /> Filters <ChevronDownIcon aria-hidden />
                  </Button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Content>
                  {Object.entries(FILTERS)
                    .filter(([k]) => k !== "failed" || failedIds.length)
                    .map(([k, f]) => (
                      <DropdownMenu.CheckboxItem key={k} checked={filters.includes(k)} onCheckedChange={(on) => toggleFilter(k, on)}>
                        {f.label} ({rows.filter(f.test).length})
                      </DropdownMenu.CheckboxItem>
                    ))}
                </DropdownMenu.Content>
              </DropdownMenu.Root>
            </Flex>
            {(filters.length > 0 || query) && (
              <Flex align="center" gap="2" wrap="wrap">
                {filters.map((f) => (
                  <Badge key={f} size="2" variant="soft" color="gray">
                    {FILTERS[f].label}
                    <IconButton size="1" variant="ghost" color="gray" aria-label={`Remove filter: ${FILTERS[f].label}`} onClick={() => toggleFilter(f, false)}>
                      <Cross2Icon />
                    </IconButton>
                  </Badge>
                ))}
                {filters.length + (query ? 1 : 0) >= 2 && (
                  <Button variant="ghost" size="2" onClick={clearAll}>
                    Clear all
                  </Button>
                )}
              </Flex>
            )}
          </Flex>

          {/* BULK-ACTION-TABLE action bar: only with a selection (BULK-ACTION-TABLE-01), always shows the count (-02). */}
          {selected.size > 0 && (
            <Card variant="surface" aria-label="Selected rows">
              <Flex justify="between" align="center" gap="3" wrap="wrap">
                <Flex direction="column" gap="1">
                  <Text size="2" weight="medium" role="status">
                    {scopeText}
                  </Text>
                  {/* BULK-ACTION-TABLE-03: name the scope, offer every matching row. */}
                  {allOnPage && !allVisibleSelected && (
                    <Button variant="ghost" size="2" onClick={() => setSelected(new Set([...selected, ...visible.map((r) => r.id)]))}>
                      Select all {plural(visible.length, "row")}
                    </Button>
                  )}
                </Flex>
                <Flex gap="2" align="center">
                  {/* BULK-ACTION-TABLE-05: one primary bulk action. */}
                  {selectedFailed.length > 0 ? (
                    <Button size="2" onClick={() => onRetryFailed(selectedFailed.map((r) => r.id))}>
                      Retry {plural(selectedFailed.length, "row")}
                    </Button>
                  ) : selectedIncluded.length > 0 ? (
                    // Soft, not solid: the page's one solid button is "Import N clients" in the footer (H-010).
                    <Button size="2" variant="soft" onClick={leaveOut}>
                      Leave {plural(selectedIncluded.length, "row")} out
                    </Button>
                  ) : (
                    <Button size="2" variant="soft" onClick={putBack}>
                      Put {plural(selectedRows.length, "row")} back
                    </Button>
                  )}
                  <DropdownMenu.Root>
                    <DropdownMenu.Trigger>
                      <Button variant="soft" color="gray" size="2">
                        More <ChevronDownIcon aria-hidden />
                      </Button>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Content>
                      {selectedFailed.length > 0 && selectedIncluded.length > 0 && (
                        <DropdownMenu.Item onSelect={leaveOut}>Leave {plural(selectedIncluded.length, "row")} out</DropdownMenu.Item>
                      )}
                      {selectedRows.some((r) => !r.included) && selectedIncluded.length > 0 && (
                        <DropdownMenu.Item onSelect={putBack}>Put left-out rows back</DropdownMenu.Item>
                      )}
                      <DropdownMenu.Item onSelect={() => setSelected(new Set())}>Clear selection</DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Root>
                </Flex>
              </Flex>
            </Card>
          )}

          {visible.length === 0 ? (
            // EMPTY-STATE (no results) + FILTER-BAR-05.
            <Flex direction="column" align="center" gap="3" py="8">
              <Heading as="h3" size="4" align="center">
                {filters.length === 1 && filters[0] === "problems" && !query ? "No rows need a look" : "No rows match"}
              </Heading>
              <Text size="2" color="gray" align="center">
                {filters.length === 1 && filters[0] === "problems" && !query
                  ? "Every row is ready to import."
                  : "Nothing in your file matches these filters."}
              </Text>
              <Button size="3" variant="soft" onClick={clearAll}>
                Clear filters
              </Button>
            </Flex>
          ) : (
            <Flex direction="column" gap="2">
              {/* Phone (under the sm breakpoint): a card list that leads with the rows that need a look; the rest wait
                  behind "See all" (critique B note 1). Radix responsive display, no media queries of our own. */}
              <Flex direction="column" gap="2" display={{ initial: "flex", sm: "none" }} className="b-narrow-flex">
                <Text as="label" size="2" weight="medium">
                  <Flex align="center" gap="3" py="1">
                    <Checkbox
                      size="3"
                      checked={phoneAllSelected ? true : phoneSomeSelected ? "indeterminate" : false}
                      onCheckedChange={() => toggleIds(phoneIds, !phoneAllSelected)}
                    />
                    {phoneLeadOnly ? `Needs a look (${phoneRows.length})` : `Select all ${phoneRows.length} shown`}
                  </Flex>
                </Text>
                {phoneRows.map((r) => (
                  <Card key={r.id} size="2">
                    <Flex gap="3" align="start">
                      <Checkbox
                        size="3"
                        checked={selected.has(r.id)}
                        onCheckedChange={() => toggle(r.id)}
                        aria-label={`Select ${r.name || "row with no name"}`}
                      />
                      <RowDetails row={r} failed={failedSet.has(r.id)} onFix={() => setEditing(r)} />
                    </Flex>
                  </Card>
                ))}
                {phoneLeadOnly ? (
                  <Flex direction="column" gap="2" pt="2">
                    <Text size="2" color="gray">
                      The other {plural(visible.length - phoneRows.length, "row")} look fine.
                    </Text>
                    <Button variant="soft" color="gray" size="3" onClick={() => setPhoneAll(true)}>
                      See all {plural(visible.length, "row")}
                    </Button>
                  </Flex>
                ) : (
                  pager
                )}
              </Flex>

              {/* Wider screens: the full table. */}
              <Box display={{ initial: "none", sm: "block" }} className="b-wide-only">
                <Flex direction="column" gap="2">
                  <Table.Root variant="surface" size="2">
                    <Table.Header>
                      <Table.Row>
                        <Table.ColumnHeaderCell width="0">
                          <Checkbox
                            size="3"
                            checked={allOnPage ? true : someOnPage ? "indeterminate" : false}
                            onCheckedChange={togglePage}
                            aria-label="Select all rows on this page"
                          />
                        </Table.ColumnHeaderCell>
                        <Table.ColumnHeaderCell>Client</Table.ColumnHeaderCell>
                        <Table.ColumnHeaderCell>Email</Table.ColumnHeaderCell>
                        <Table.ColumnHeaderCell>Shoot</Table.ColumnHeaderCell>
                        <Table.ColumnHeaderCell>Needs a look</Table.ColumnHeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {pageRows.map((r) => {
                        const label = r.name || "Row with no name";
                        const status = rowStatus(r, failedSet.has(r.id));
                        return (
                          <Table.Row key={r.id} align="center">
                            <Table.Cell>
                              <Checkbox size="3" checked={selected.has(r.id)} onCheckedChange={() => toggle(r.id)} aria-label={`Select ${label}`} />
                            </Table.Cell>
                            <Table.Cell>
                              <Flex direction="column" gap="1" align="start">
                                <Text size="2" weight="medium" color={r.name && r.included ? undefined : "gray"}>
                                  {r.name || "No name"}
                                </Text>
                                {!r.included && (
                                  <Badge color="gray" variant="soft">
                                    Left out
                                  </Badge>
                                )}
                              </Flex>
                            </Table.Cell>
                            <Table.Cell>
                              <Text size="2" color="gray">
                                {r.email || "No email"}
                              </Text>
                            </Table.Cell>
                            <Table.Cell>
                              <Text size="2">
                                {r.date ? formatDate(r.date) : "No date"}
                                {isUpcoming(r) ? " · upcoming" : ""}
                              </Text>
                              <Text as="p" size="1" color="gray">
                                {r.type}
                              </Text>
                            </Table.Cell>
                            <Table.Cell>
                              {status ? (
                                <Flex align="center" gap="2" wrap="wrap">
                                  <Badge color={status.color} variant="soft">
                                    <ExclamationTriangleIcon aria-hidden />
                                    {status.text}
                                  </Badge>
                                  <Button size="2" variant="soft" color="gray" onClick={() => setEditing(r)} aria-label={`Fix ${label}`}>
                                    Fix
                                  </Button>
                                </Flex>
                              ) : (
                                <Text size="2" color="gray">
                                  {r.included ? (r.mergeInto ? "Merged" : "Ready") : "—"}
                                </Text>
                              )}
                            </Table.Cell>
                          </Table.Row>
                        );
                      })}
                    </Table.Body>
                  </Table.Root>
                  {pager}
                </Flex>
              </Box>
            </Flex>
          )}
          {/* Page-level action (H-010: the one primary for the page footer). Hidden while retrying failed rows. */}
          {failedIds.length === 0 && (
            <Card size="2">
              <Flex direction="column" gap="3">
                <Flex direction="column" gap="1">
                  <Text size="2" weight="medium">
                    Ready: {plural(ready.length, "client")} and {plural(readyJobs, "upcoming job")}
                  </Text>
                  {blocked > 0 && (
                    <Text size="2" color="gray" id="b-blocked">
                      {plural(blocked, "row")} won't import until {blocked === 1 ? "it has" : "they have"} a name. Fix {blocked === 1 ? "it" : "them"}, or
                      leave {blocked === 1 ? "it" : "them"} out.
                    </Text>
                  )}
                  {merged > 0 && (
                    <Text size="2" color="gray">
                      {plural(merged, "extra payment row")} {merged === 1 ? "comes" : "come"} in as part of {merged === 1 ? "its" : "their"} client,
                      not as new clients. Payments themselves aren't imported.
                    </Text>
                  )}
                  {problems.some((p) => p.problem.kind === "date") && (
                    <Text size="2" color="gray">
                      Rows with a date we can't read come in as clients without a shoot date.
                    </Text>
                  )}
                </Flex>
                <Button size="3" onClick={onImport} disabled={ready.length === 0}>
                  Import {plural(ready.length, "client")}
                </Button>
              </Flex>
            </Card>
          )}
        </Flex>
      </Page>

      {editing && (
        <FixDialog
          row={editing}
          failed={failedSet.has(editing.id)}
          rows={rows}
          onClose={() => setEditing(null)}
          onSave={(patch) => {
            setRows((rs) => rs.map((r) => (r.id === editing.id ? { ...r, ...patch, problem: null } : r)));
            setEditing(null);
          }}
          onLeaveOut={() => {
            setIncluded([editing.id], false);
            const id = editing.id;
            setEditing(null);
            notify("1 row left out of the import", () => setIncluded([id], true));
          }}
        />
      )}
    </Box>
  );
}

/**
 * Fix one row. Pre-filled with what the file had (H-009), shows the original cell value so nobody has to
 * remember it (H-013), and errors sit under the field (H-004). Typed input is kept on error (H-012).
 */
function FixDialog({ row, failed, rows, onClose, onSave, onLeaveOut }) {
  const [name, setName] = useState(row.name);
  const [email, setEmail] = useState(row.email);
  const [date, setDate] = useState(row.date ?? "");
  const [error, setError] = useState({});
  const twin = row.problem?.kind === "duplicate" ? rows.find((r) => r.id !== row.id && r.email === row.email) : null;
  const mergeTarget = row.problem?.kind === "merge" ? rows.find((r) => r.id === row.mergeInto) : null;

  if (mergeTarget) {
    // Messy sheet: one row per payment. Nothing to type, so no fields: say what will happen and let them choose.
    return (
      <Dialog.Root open onOpenChange={(o) => !o && onClose()}>
        <Dialog.Content>
          <Dialog.Title>One client, more than one row</Dialog.Title>
          <Dialog.Description size="2" color="gray">
            Your file has a row for each payment. This row ({row.paid || "no amount"}
            {row.paidOn ? `, paid ${row.paidOn}` : ""}) is another one for {mergeTarget.name}, so we'll bring them in as one client.
            Payments aren't imported, and your file isn't changed.
          </Dialog.Description>
          <Flex gap="3" mt="5" justify="end" wrap="wrap">
            <Dialog.Close>
              <Button variant="ghost" color="gray" size="3">
                Cancel
              </Button>
            </Dialog.Close>
            <Button variant="soft" color="gray" size="3" onClick={() => onSave({ mergeInto: null })}>
              Keep as a separate client
            </Button>
            <Button size="3" onClick={() => onSave({})}>
              Merge into {mergeTarget.name}
            </Button>
          </Flex>
        </Dialog.Content>
      </Dialog.Root>
    );
  }

  const save = () => {
    const e = {};
    if (!name.trim()) e.name = "Add a name, for example “Jo Whitfield”.";
    if (failed && email === row.email) e.email = "This email is already used by another client. Use a different one, or leave this row out.";
    setError(e);
    if (Object.keys(e).length) return;
    onSave({ name: name.trim(), email, date: date || null, conflict: email === row.email ? row.conflict : false });
  };

  return (
    <Dialog.Root open onOpenChange={(o) => !o && onClose()}>
      <Dialog.Content>
        <Dialog.Title>Fix this row</Dialog.Title>
        <Dialog.Description size="2" color="gray">
          {failed ? "This email is already used by a client in your account." : row.problem?.text}
          {twin ? `. ${twin.name} is also in your file. Keep both, or leave this row out.` : ""}
        </Dialog.Description>
        <Flex direction="column" gap="3" mt="4">
          <Flex direction="column" gap="1">
            <Text as="label" htmlFor="b-fix-name" size="2" weight="medium">
              Client name
            </Text>
            <TextField.Root
              id="b-fix-name"
              size="3"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(error.name)}
              aria-describedby={error.name ? "b-fix-name-error" : undefined}
            />
            {error.name && (
              <Text id="b-fix-name-error" size="2" color="red">
                {error.name}
              </Text>
            )}
          </Flex>
          <Flex direction="column" gap="1">
            <Text as="label" htmlFor="b-fix-email" size="2" weight="medium">
              Email
            </Text>
            <TextField.Root
              id="b-fix-email"
              size="3"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(error.email)}
              aria-describedby={error.email ? "b-fix-email-error" : undefined}
            />
            {error.email && (
              <Text id="b-fix-email-error" size="2" color="red">
                {error.email}
              </Text>
            )}
          </Flex>
          <Flex direction="column" gap="1">
            <Text as="label" htmlFor="b-fix-date" size="2" weight="medium">
              Shoot date
            </Text>
            <TextField.Root id="b-fix-date" size="3" type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-describedby="b-fix-date-help" />
            <Text id="b-fix-date-help" size="1" color="gray">
              Your file says: “{row.dateRaw || "nothing"}”. Leave it empty if there's no date yet.
            </Text>
          </Flex>
        </Flex>
        <Flex gap="3" mt="5" justify="end" wrap="wrap">
          <Dialog.Close>
            <Button variant="ghost" color="gray" size="3">
              Cancel
            </Button>
          </Dialog.Close>
          <Button variant="soft" color="gray" size="3" onClick={onLeaveOut}>
            Leave this row out
          </Button>
          <Button size="3" onClick={save}>
            {twin ? "Keep both" : "Save row"}
          </Button>
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  );
}
