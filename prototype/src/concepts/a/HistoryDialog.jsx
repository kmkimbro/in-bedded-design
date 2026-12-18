import { useEffect, useState } from "react";
import { Button, Callout, Dialog, Flex, Progress, RadioCards, Table, Text } from "@radix-ui/themes";
import { CheckCircledIcon, ExclamationTriangleIcon, FileTextIcon, LayersIcon, Pencil2Icon } from "@radix-ui/react-icons";
import { IMPORTED_CLIENT_COUNT, IMPORTED_PREVIEW } from "./data.js";

// "Bring in past clients", offered later from the setup checklist (stage 7), never up front.
// Concept A keeps import light on purpose: one file in, no column matching shown (that's Concept B's bet).
// Rules: H-010 one primary per step, H-013 choices are shown with what happens next, H-002 progress while reading,
// H-004 file errors next to the file button, H-005 the radio group has a visible label.
const SOURCES = [
  { value: "sheet", label: "A spreadsheet", hint: "Excel, Google Sheets, Numbers or CSV", icon: FileTextIcon },
  { value: "tool", label: "Another app", hint: "An export file from the app you used before", icon: LayersIcon },
  { value: "paper", label: "Paper or memory", hint: "No typing now: add them as they come back", icon: Pencil2Icon },
];

export function HistoryDialog({ open, onOpenChange, failImport, onImported, onAsYouGo, start, importedCount, onSeeAll, onUndo }) {
  const [source, setSource] = useState("");
  const [phase, setPhase] = useState("choose"); // choose | file | reading | error | done
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (open) {
      setSource(start?.source ?? "");
      setPhase(start?.phase ?? "choose");
      setPct(0);
    }
  }, [open, start]);

  useEffect(() => {
    if (phase !== "reading") return;
    const t = setInterval(() => setPct((p) => Math.min(100, p + 20)), 250);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (phase === "reading" && pct >= 100) {
      if (failImport()) setPhase("error");
      else {
        onImported();
        setPhase("done");
      }
    }
  }, [pct, phase, failImport, onImported]);

  const fileName = source === "tool" ? "client-export.csv" : "clients-2026.xlsx";
  const count = importedCount || IMPORTED_CLIENT_COUNT;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Content size="3">
        <Dialog.Title>Bring in past clients</Dialog.Title>
        <Dialog.Description size="2" color="gray">
          {phase === "done" ? "Here's what came in." : "Optional. Your upcoming jobs already work without this."}
        </Dialog.Description>

        {phase === "choose" && (
          <Flex direction="column" gap="4" mt="4">
            <Text id="a-source-label" size="2" weight="medium">
              Where do your past clients live now?
            </Text>
            <RadioCards.Root aria-labelledby="a-source-label" columns="1" gap="2" value={source} onValueChange={setSource}>
              {SOURCES.map((s) => (
                <RadioCards.Item key={s.value} value={s.value}>
                  <Flex gap="3" align="center" width="100%">
                    <s.icon aria-hidden />
                    <Flex direction="column">
                      <Text size="2" weight="medium">
                        {s.label}
                      </Text>
                      <Text size="1" color="gray">
                        {s.hint}
                      </Text>
                    </Flex>
                  </Flex>
                </RadioCards.Item>
              ))}
            </RadioCards.Root>
            {source === "paper" && (
              <Text size="2">
                No need to type your history now. When a past client books again, add them as a job and they join your
                client list.
              </Text>
            )}
            <Flex gap="3" justify="end" wrap="wrap">
              <Dialog.Close>
                <Button variant="soft" color="gray" size="2">
                  Not now
                </Button>
              </Dialog.Close>
              <Button
                size="2"
                disabled={!source}
                onClick={() => (source === "paper" ? onAsYouGo() : setPhase("file"))}
              >
                {source === "paper" ? "Add them as they come back" : "Continue"}
              </Button>
            </Flex>
            {!source && (
              <Text size="1" color="gray" align="right">
                Pick one to continue.
              </Text>
            )}
          </Flex>
        )}

        {(phase === "file" || phase === "error") && (
          <Flex direction="column" gap="3" mt="4">
            <Text size="2">
              {source === "tool"
                ? "Export your clients from the old app as a CSV file, then choose it here."
                : "Choose the file. We'll find names, emails and phone numbers, and show you what came in."}
            </Text>
            {phase === "error" && (
              <Callout.Root color="red" role="alert" size="1">
                <Callout.Icon>
                  <ExclamationTriangleIcon />
                </Callout.Icon>
                <Callout.Text>
                  {fileName} is password-protected, so we can't read it. Save a copy without a password, or as CSV, then
                  choose it again.
                </Callout.Text>
              </Callout.Root>
            )}
            <Text size="1" color="gray">
              Prototype: no real file is opened. Choosing uses a pretend file, {fileName}.
            </Text>
            <Flex gap="3" justify="end" wrap="wrap">
              <Button variant="soft" color="gray" size="2" onClick={() => setPhase("choose")}>
                Back
              </Button>
              <Button size="2" onClick={() => { setPct(0); setPhase("reading"); }}>
                {phase === "error" ? "Choose another file" : "Choose a file"}
              </Button>
            </Flex>
          </Flex>
        )}

        {phase === "reading" && (
          <Flex direction="column" gap="3" mt="4" role="status">
            <Text size="2">
              Reading {fileName}… {Math.round((pct / 100) * IMPORTED_CLIENT_COUNT)} of about {IMPORTED_CLIENT_COUNT} clients
            </Text>
            <Progress value={pct} color="gray" highContrast aria-label="Reading file" />
          </Flex>
        )}
        {phase === "done" && (
          // Critique A-2 / H-013: after import, show what came in (a sample with the count), not just a number.
          // Undo sits right next to it (H-003). If the import was undone, this closes (see index.jsx).
          <Flex direction="column" gap="3" mt="4">
            <Callout.Root color="green" role="status" size="1">
              <Callout.Icon>
                <CheckCircledIcon />
              </Callout.Icon>
              <Callout.Text>
                {count} past clients added from {fileName}. Here are the first {IMPORTED_PREVIEW.length}.
              </Callout.Text>
            </Callout.Root>
            <Table.Root variant="surface" size="1" aria-label={`First ${IMPORTED_PREVIEW.length} of ${count} imported clients`}>
              <Table.Header>
                <Table.Row>
                  <Table.ColumnHeaderCell>Client</Table.ColumnHeaderCell>
                  <Table.ColumnHeaderCell>Last shoot</Table.ColumnHeaderCell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {IMPORTED_PREVIEW.map((c) => (
                  <Table.Row key={c.name}>
                    <Table.RowHeaderCell>
                      <Flex direction="column">
                        <Text size="2" weight="medium">
                          {c.name}
                        </Text>
                        <Text size="1" color="gray">
                          {c.contact}
                        </Text>
                      </Flex>
                    </Table.RowHeaderCell>
                    <Table.Cell>
                      <Text size="2">{c.last}</Text>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
            <Text size="2" color="gray">
              and {count - IMPORTED_PREVIEW.length} more. Something look wrong? Undo removes only these {count}; jobs you
              added stay.
            </Text>
            <Flex gap="3" justify="end" wrap="wrap">
              <Button variant="soft" color="gray" size="2" onClick={onUndo}>
                Undo import
              </Button>
              <Button size="2" onClick={onSeeAll}>
                See all {count} clients
              </Button>
            </Flex>
          </Flex>
        )}
      </Dialog.Content>
    </Dialog.Root>
  );
}
