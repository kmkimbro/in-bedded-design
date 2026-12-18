import { useEffect, useMemo, useState } from "react";
import {
  Badge,
  Blockquote,
  Box,
  Button,
  Callout,
  Card,
  Checkbox,
  Dialog,
  DropdownMenu,
  Flex,
  Heading,
  Progress,
  SegmentedControl,
  Table,
  Text,
  TextField,
} from "@radix-ui/themes";
import { ArrowLeftIcon, CheckCircledIcon, ChevronDownIcon, ExclamationTriangleIcon, InfoCircledIcon } from "@radix-ui/react-icons";
import { SOURCE_LABEL } from "./data.js";
import { NotInSystem } from "./NotInSystem.jsx";

const FAIL_IDS = ["dankim", "carter"];
const STEP = 180; // prototype pacing for the fake save, not a UI duration

const needsCheck = (r) => r.confidence === "check" && !r.checked;

/**
 * Stage 4 for this concept: check who we found before anything is saved.
 * BULK-ACTION-TABLE (selection, count, scope, one bulk primary, More menu, partial failure) on a draft list.
 * NOT IN SYSTEM: confidence badges with the reason and the evidence ("where we found this").
 */
export function Review({ rows, setRows, failNext, setFailNext, showToast, onDone, onBack }) {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(() => new Set());
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(null); // null | { done, total }
  const [failed, setFailed] = useState([]);

  const included = rows.filter((r) => r.included);
  const leftOut = rows.filter((r) => !r.included);
  const visible = filter === "check" ? included.filter(needsCheck) : included;
  const checkCount = included.filter(needsCheck).length;
  const jobs = included.filter((r) => r.job);
  const jobsToConfirm = jobs.filter(needsCheck).length;
  const busy = adding !== null;

  const selectedVisible = visible.filter((r) => selected.has(r.id));
  const allVisibleSelected = visible.length > 0 && selectedVisible.length === visible.length;
  const headerChecked = allVisibleSelected ? true : selectedVisible.length > 0 ? "indeterminate" : false;

  // If the filter hides rows, keep their selection (BULK-ACTION-TABLE Do: keep the selection, and say so).
  const hiddenSelected = selected.size - selectedVisible.length;

  const toggle = (id) =>
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  const toggleAll = () =>
    setSelected((s) => {
      const n = new Set(s);
      if (allVisibleSelected) visible.forEach((r) => n.delete(r.id));
      else visible.forEach((r) => n.add(r.id));
      return n;
    });

  const patch = (ids, fn) => setRows((rs) => rs.map((r) => (ids.includes(r.id) ? fn(r) : r)));

  const leaveOut = (ids) => {
    const before = rows;
    patch(ids, (r) => ({ ...r, included: false }));
    setSelected(new Set());
    // Draft-only, so H-003's exception applies, but Undo is offered anyway (BULK-ACTION-TABLE-04 spirit).
    showToast(`Left out ${ids.length} ${ids.length === 1 ? "person" : "people"}. They won't be added.`, () => setRows(before));
  };

  const add = (ids) => {
    setFailed([]);
    setAdding({ done: 0, total: ids.length, ids });
  };

  useEffect(() => {
    if (!adding) return;
    if (adding.done >= adding.total) {
      if (failNext) {
        const f = adding.ids.filter((id) => FAIL_IDS.includes(id));
        setFailNext(false);
        setFailed(f);
        setSelected(new Set(f)); // BULK-ACTION-TABLE: partial failure keeps the failed rows selected
        setAdding(null);
        return;
      }
      setAdding(null);
      onDone(rows.filter((r) => r.included).map((r) => r.id));
      return;
    }
    const t = setTimeout(() => setAdding((a) => a && { ...a, done: Math.min(a.total, a.done + 2) }), STEP);
    return () => clearTimeout(t);
  }, [adding, failNext, onDone, rows, setFailNext]);

  const failedRows = rows.filter((r) => r.included && failed.includes(r.id));
  const editRow = rows.find((r) => r.id === editing);

  return (
    <Flex direction="column" gap="5">
      <Box>
        <Button variant="ghost" color="gray" size="2" onClick={onBack} disabled={busy}>
          <ArrowLeftIcon aria-hidden /> Back to connections
        </Button>
      </Box>

      <Flex direction="column" gap="2">
        <Heading as="h1" size="6">
          Check who we found
        </Heading>
        <Text size="2" color="gray">
          {included.length} people from your email and gallery tool. {jobs.length} have an upcoming job we guessed from
          their messages or galleries.{" "}
          {checkCount > 0 ? `${checkCount} need a quick check.` : "Everything has been checked."} Nothing is saved until
          you add them.
        </Text>
      </Flex>

      {/* NOT IN SYSTEM: confidence legend. Explains how sure each guess is (trust). */}
      <Callout.Root color="gray" variant="surface" size="1">
        <Callout.Icon>
          <InfoCircledIcon />
        </Callout.Icon>
        <Callout.Text>
          <Badge color="green" variant="soft">
            Looks right
          </Badge>{" "}
          means a booking, deposit or delivered gallery backs it up.{" "}
          <Badge color="amber" variant="soft">
            Check this
          </Badge>{" "}
          means we're guessing, and we say why. Open any row to see exactly where we found it. <NotInSystem />
        </Callout.Text>
      </Callout.Root>

      {failedRows.length > 0 && (
        // BULK-ACTION-TABLE partial failure + H-004: which rows failed, why, and how to fix. The rest are in.
        <Callout.Root color="red" role="alert">
          <Callout.Icon>
            <ExclamationTriangleIcon />
          </Callout.Icon>
          <Callout.Text>
            {failedRows.map((r) => r.name).join(" and ")} weren't added: the gallery tool stopped answering while we
            checked them. The other {included.length - failedRows.length} people are in. They're still selected below.
            Try them again, or leave them out.
          </Callout.Text>
        </Callout.Root>
      )}

      <Flex direction="column" gap="3">
        <Flex align="center" justify="between" gap="3" wrap="wrap">
          <Text as="label" size="2" weight="medium" id="c-review-filter">
            Show
          </Text>
          <SegmentedControl.Root
            value={filter}
            onValueChange={setFilter}
            size="2"
            aria-labelledby="c-review-filter"
            className="concept-c-grow"
          >
            <SegmentedControl.Item value="all">All {included.length}</SegmentedControl.Item>
            <SegmentedControl.Item value="check">Needs a check {checkCount}</SegmentedControl.Item>
          </SegmentedControl.Root>
        </Flex>

        {/* BULK-ACTION-TABLE action bar. Count always shown (-02); actions only when something is selected (-01). */}
        <Flex justify="between" align="center" gap="3" wrap="wrap" className="concept-c-actionbar" aria-live="polite">
          {selectedVisible.length === 0 ? (
            <Text size="2" color="gray">
              {hiddenSelected > 0
                ? `${hiddenSelected} selected in "All" (hidden by this view)`
                : "Select people to leave them out or mark them checked."}
            </Text>
          ) : (
            <>
              <Text size="2" weight="medium">
                {allVisibleSelected
                  ? filter === "check"
                    ? `All ${visible.length} that need a check selected` // BULK-ACTION-TABLE-03: names the scope
                    : `All ${visible.length} people on this list selected`
                  : `${selectedVisible.length} selected`}
                {hiddenSelected > 0 ? ` (+${hiddenSelected} hidden)` : ""}
              </Text>
              <Flex gap="2" align="center">
                {/* BULK-ACTION-TABLE-05: one bulk primary (soft so the page keeps one solid, H-010); the rest in More */}
                <Button size="2" variant="soft" disabled={busy} onClick={() => leaveOut([...selected])}>
                  Leave out {selected.size}
                </Button>
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger disabled={busy}>
                    <Button size="2" variant="soft" color="gray">
                      More <ChevronDownIcon aria-hidden />
                    </Button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Content>
                    <DropdownMenu.Item
                      onSelect={() => {
                        patch([...selected], (r) => ({ ...r, checked: true }));
                        setSelected(new Set());
                      }}
                    >
                      Mark {selected.size} as checked
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      onSelect={() => {
                        const before = rows;
                        patch([...selected], (r) => ({ ...r, job: null }));
                        showToast(`Removed the job guess from ${selected.size}.`, () => setRows(before));
                        setSelected(new Set());
                      }}
                    >
                      Remove job guesses
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator />
                    <DropdownMenu.Item onSelect={() => setSelected(new Set())}>Clear selection</DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Root>
              </Flex>
            </>
          )}
        </Flex>

        {visible.length === 0 ? (
          // EMPTY-STATE (filter matches nothing): why, and one next step (EMPTY-STATE-01, -02, H-011).
          <Flex direction="column" align="center" gap="3" py="6">
            <Text as="div" color="green" aria-hidden>
              <CheckCircledIcon />
            </Text>
            <Heading as="h2" size="4" align="center">
              {filter === "check" ? "Nothing left to check" : "Everyone is left out"}
            </Heading>
            <Text size="2" color="gray" align="center">
              {filter === "check"
                ? "You've checked every guess. Switch back to see everyone we'll add."
                : "You've left out everyone we found. Put people back from the list below."}
            </Text>
            {filter === "check" && (
              <Button size="2" variant="soft" onClick={() => setFilter("all")}>
                Show all {included.length}
              </Button>
            )}
          </Flex>
        ) : (
          <Table.Root variant="surface" size="2">
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeaderCell>
                  <Checkbox
                    size="2"
                    checked={headerChecked}
                    onCheckedChange={toggleAll}
                    disabled={busy}
                    aria-label={allVisibleSelected ? "Clear selection" : `Select all ${visible.length}`}
                  />
                </Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>Client</Table.ColumnHeaderCell>
                <Table.ColumnHeaderCell>Upcoming job (our guess)</Table.ColumnHeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {visible.map((r) => (
                <Table.Row key={r.id} align="start" data-selected={selected.has(r.id) || undefined}>
                  <Table.Cell>
                    <Checkbox
                      size="2"
                      checked={selected.has(r.id)}
                      onCheckedChange={() => toggle(r.id)}
                      disabled={busy}
                      aria-label={`Select ${r.name}`}
                    />
                  </Table.Cell>
                  <Table.Cell>
                    <Flex direction="column" gap="1">
                      <Text size="2" weight="medium">
                        {r.name}
                      </Text>
                      <Text size="1" color="gray" className="concept-c-break">
                        {r.email}
                      </Text>
                      <Text size="1" color="gray">
                        From {SOURCE_LABEL[r.source].toLowerCase()}
                      </Text>
                    </Flex>
                  </Table.Cell>
                  <Table.Cell>
                    <Flex direction="column" gap="1" align="start">
                      {r.job ? (
                        <>
                          <Text size="2">{r.job.type}</Text>
                          <Text size="1" color="gray">
                            {r.job.label}
                          </Text>
                        </>
                      ) : (
                        <Text size="2" color="gray">
                          {r.note || "No upcoming job found"}
                        </Text>
                      )}
                      <ConfidenceBadge row={r} />
                      {needsCheck(r) && (
                        <Text size="1" color="gray">
                          {r.reason}
                        </Text>
                      )}
                      <Button
                        size="2"
                        variant="ghost"
                        color={needsCheck(r) ? undefined : "gray"}
                        disabled={busy}
                        onClick={() => setEditing(r.id)}
                        aria-label={`${needsCheck(r) ? "Check" : "See or edit"} ${r.name}`}
                      >
                        {needsCheck(r) ? "Check" : "See where we found this"}
                      </Button>
                    </Flex>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
        )}
      </Flex>

      {leftOut.length > 0 && (
        <Flex direction="column" gap="2">
          <Heading as="h2" size="3">
            Left out ({leftOut.length})
          </Heading>
          <Text size="2" color="gray">
            These won't be added. Put anyone back if we left them out by mistake.
          </Text>
          {leftOut.map((r) => (
            <Card key={r.id}>
              <Flex align="center" justify="between" gap="3">
                <Text size="2">{r.name}</Text>
                <Button size="2" variant="soft" color="gray" onClick={() => patch([r.id], (x) => ({ ...x, included: true }))}>
                  Put back
                </Button>
              </Flex>
            </Card>
          ))}
        </Flex>
      )}

      {/* Page primary (H-010): add everything that's included. */}
      <Card size="2">
        <Flex direction="column" gap="3">
          {failedRows.length > 0 ? (
            <Text size="2">
              <Text weight="medium">{included.length - failedRows.length} clients are in.</Text>{" "}
              {failedRows.length} still to add.
            </Text>
          ) : (
            <Text size="2">
              We'll add <Text weight="medium">{included.length} clients</Text> and{" "}
              <Text weight="medium">{jobs.length} upcoming jobs</Text>
              {jobsToConfirm > 0 ? `. ${jobsToConfirm} job dates are still guesses and will be marked "Date to confirm".` : "."}
            </Text>
          )}
          {busy && (
            // BULK-ACTION-TABLE action running + H-002: progress, actions disabled.
            <Flex direction="column" gap="1">
              <Progress value={(adding.done / adding.total) * 100} aria-label="Adding clients" />
              <Text size="1" color="gray" aria-live="polite">
                Adding {Math.min(adding.done, adding.total)} of {adding.total}…
              </Text>
            </Flex>
          )}
          {failedRows.length > 0 ? (
            <Flex gap="3" wrap="wrap">
              <Button size="3" loading={busy} onClick={() => add(failed)}>
                Try {failedRows.length} again
              </Button>
              <Button
                size="3"
                variant="soft"
                color="gray"
                disabled={busy}
                onClick={() => onDone(included.filter((r) => !failed.includes(r.id)).map((r) => r.id))}
              >
                Continue without them
              </Button>
            </Flex>
          ) : (
            <Button size="3" loading={busy} disabled={included.length === 0} onClick={() => add(included.map((r) => r.id))}>
              Add {included.length} clients
            </Button>
          )}
        </Flex>
      </Card>

      {editRow && (
        <EditDialog
          row={editRow}
          onClose={() => setEditing(null)}
          onSave={(next) => {
            patch([editRow.id], () => ({ ...next, checked: true }));
            setEditing(null);
          }}
          onLeaveOut={() => {
            setEditing(null);
            leaveOut([editRow.id]);
          }}
        />
      )}
    </Flex>
  );
}

function ConfidenceBadge({ row }) {
  // NOT IN SYSTEM: confidence as a status Badge (named colour scales through the color prop, tokens.md).
  if (row.checked)
    return (
      <Badge color="gray" variant="soft">
        <CheckCircledIcon aria-hidden /> Checked by you
      </Badge>
    );
  if (row.confidence === "check")
    return (
      <Badge color="amber" variant="soft">
        Check this
      </Badge>
    );
  return (
    <Badge color="green" variant="soft">
      Looks right
    </Badge>
  );
}

/** One row: see the evidence, fix the guess. Known values are pre-filled (H-009); typed input survives errors (H-012). */
function EditDialog({ row, onClose, onSave, onLeaveOut }) {
  const [name, setName] = useState(row.name);
  const [email, setEmail] = useState(row.email);
  const [type, setType] = useState(row.job?.type ?? "");
  const [date, setDate] = useState(row.job?.date ?? "");
  const [error, setError] = useState(null);
  const ids = useMemo(() => ({ name: `c-edit-name-${row.id}`, email: `c-edit-email-${row.id}`, type: `c-edit-type-${row.id}`, date: `c-edit-date-${row.id}` }), [row.id]);

  const save = () => {
    if (!name.trim()) {
      setError("Add the client's name so you can find them later.");
      return;
    }
    const job = type || date ? { type: type || "Shoot", date, label: date ? formatDate(date) : "Date to confirm" } : null;
    onSave({ ...row, name: name.trim(), email, job });
  };

  return (
    <Dialog.Root open onOpenChange={(o) => !o && onClose()}>
      <Dialog.Content maxWidth="calc(var(--space-9) * 7)" className="motion-scale">
        <Dialog.Title>{needsCheck(row) ? "Check this guess" : row.name}</Dialog.Title>
        <Dialog.Description size="2" color="gray">
          From {SOURCE_LABEL[row.source].toLowerCase()}.
          {needsCheck(row) ? ` ${row.reason}.` : ""}
        </Dialog.Description>

        <Box my="3">
          <Text as="p" size="1" weight="medium" color="gray" mb="1">
            Where we found this
          </Text>
          <Blockquote size="2">{row.evidence}</Blockquote>
        </Box>

        <Flex direction="column" gap="3">
          <Flex direction="column" gap="1">
            <Text as="label" size="2" weight="medium" htmlFor={ids.name}>
              Client name
            </Text>
            <TextField.Root
              id={ids.name}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              color={error ? "red" : undefined}
              aria-invalid={!!error}
              aria-describedby={error ? `${ids.name}-err` : undefined}
            />
            {error && (
              <Text size="1" color="red" id={`${ids.name}-err`} role="alert">
                {error}
              </Text>
            )}
          </Flex>
          <Flex direction="column" gap="1">
            <Text as="label" size="2" weight="medium" htmlFor={ids.email}>
              Email
            </Text>
            <TextField.Root id={ids.email} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Flex>
          <Flex gap="3" wrap="wrap">
            <Flex direction="column" gap="1" className="concept-c-grow">
              <Text as="label" size="2" weight="medium" htmlFor={ids.type}>
                Upcoming job
              </Text>
              <TextField.Root id={ids.type} value={type} onChange={(e) => setType(e.target.value)} />
            </Flex>
            <Flex direction="column" gap="1" className="concept-c-grow">
              <Text as="label" size="2" weight="medium" htmlFor={ids.date}>
                Date
              </Text>
              <TextField.Root id={ids.date} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Flex>
          </Flex>
          <Text size="1" color="gray">
            Clear both job fields if there's no upcoming job.
          </Text>
        </Flex>

        <Flex gap="3" mt="4" justify="between" wrap="wrap">
          <Button variant="soft" color="gray" onClick={onLeaveOut}>
            Leave out
          </Button>
          <Flex gap="3" wrap="wrap">
            <Dialog.Close>
              <Button variant="soft" color="gray">
                Cancel
              </Button>
            </Dialog.Close>
            <Button onClick={save}>{needsCheck(row) ? "Looks right now" : "Save"}</Button>
          </Flex>
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  );
}

function formatDate(iso) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}
