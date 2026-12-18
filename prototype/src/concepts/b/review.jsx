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

export const importable = (r) => r.included && Boolean(r.name);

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
            </Text>
            )}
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
                    <Button size="2" onClick={leaveOut}>
                      Leave {plural(selectedIncluded.length, "row")} out
                    </Button>
                  ) : (
                    <Button size="2" onClick={putBack}>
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
                    <Table.ColumnHeaderCell>Client and shoot</Table.ColumnHeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {pageRows.map((r) => {
                    const failed = failedSet.has(r.id);
                    const label = r.name || "Row with no name";
                    return (
                      <Table.Row key={r.id} align="center">
                        <Table.Cell>
                          <Checkbox size="3" checked={selected.has(r.id)} onCheckedChange={() => toggle(r.id)} aria-label={`Select ${label}`} />
                        </Table.Cell>
                        <Table.Cell>
                          <Flex direction="column" gap="1" minWidth="0">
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
                            {r.included && (failed || r.problem) && (
                              <Flex align="center" gap="2" wrap="wrap">
                                <Badge color={failed || r.problem.kind === "noName" ? "red" : "amber"} variant="soft">
                                  <ExclamationTriangleIcon aria-hidden />
                                  {failed ? "Email already used" : r.problem.text}
                                </Badge>
                                <Button size="2" variant="soft" color="gray" onClick={() => setEditing(r)} aria-label={`Fix ${label}`}>
                                  Fix
                                </Button>
                              </Flex>
                            )}
                          </Flex>
                        </Table.Cell>
                      </Table.Row>
                    );
                  })}
                </Table.Body>
              </Table.Root>
              <Flex justify="between" align="center" gap="2" wrap="wrap">
                <Text size="1" color="gray">
                  Rows {safePage * PAGE_SIZE + 1}–{safePage * PAGE_SIZE + pageRows.length} of {visible.length}. Selected rows stay selected
                  when you change page.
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
