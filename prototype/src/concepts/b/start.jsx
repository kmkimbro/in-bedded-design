import { useState } from "react";
import { AlertDialog, Avatar, Box, Button, Callout, Card, Flex, Heading, Progress, RadioCards, Skeleton, Text, TextField, Select } from "@radix-ui/themes";
import { ExclamationTriangleIcon, ReloadIcon, TableIcon } from "@radix-ui/react-icons";
import { AppBar, FlowHeader, Page } from "./parts.jsx";
import { plural } from "./data.js";

/**
 * Stage 3, first look. EMPTY-STATE (first use): says why it's empty (new account, EMPTY-STATE-01),
 * one next step (EMPTY-STATE-02), decorative icon hidden (EMPTY-STATE-03).
 * Loading shows a skeleton, never the empty state (EMPTY-STATE Don't). Error says what and how (H-004).
 */
export function Home({ status, draft, draftSummary, onResume, onDiscard, onStart, onRetry }) {
  return (
    <Box>
      <AppBar title="Clients" />
      <Page>
        {status === "loading" && <ListSkeleton />}
        {status === "error" && (
          <Flex direction="column" gap="3" py="6" align="start">
            <Callout.Root color="red" role="alert">
              <Callout.Icon>
                <ExclamationTriangleIcon aria-hidden />
              </Callout.Icon>
              <Callout.Text>
                Your clients didn't load because the connection dropped. Nothing is lost. Check you're online, then try again.
              </Callout.Text>
            </Callout.Root>
            <Button variant="soft" size="3" onClick={onRetry}>
              <ReloadIcon aria-hidden /> Try again
            </Button>
          </Flex>
        )}
        {status === "empty" && draft && <ResumeImport draft={draft} summary={draftSummary} onResume={onResume} onDiscard={onDiscard} />}
        {status === "empty" && !draft && (
          <Flex direction="column" align="center" gap="3" py="8">
            <Avatar aria-hidden size="5" variant="soft" color="gray" fallback={<TableIcon />} />
            <Heading as="h2" size="4" align="center">
              No clients yet
            </Heading>
            <Text size="2" color="gray" align="center">
              Your account is new, so there's nothing here. Bring in the spreadsheet you already keep and we'll match it up for you. No retyping.
            </Text>
            <Button size="3" onClick={onStart}>
              Bring in my clients
            </Button>
          </Flex>
        )}
      </Page>
    </Box>
  );
}

export function ListSkeleton() {
  return (
    <Flex direction="column" gap="3" py="2" aria-busy="true" aria-label="Loading clients">
      {[0, 1, 2, 3].map((i) => (
        <Card key={i}>
          <Flex direction="column" gap="2">
            <Skeleton>
              <Text size="3">The Okafor family session</Text>
            </Skeleton>
            <Skeleton>
              <Text size="2">Sat 9 Jan 2027 · Riverside Park</Text>
            </Skeleton>
          </Flex>
        </Card>
      ))}
    </Flex>
  );
}

/**
 * Start-point chooser (states.md row 6). Candidate organism: no organism covers it.
 * RadioCards shows every option with what happens next (H-013), one primary (H-010).
 */
export function Source({ value, onChange, onContinue, onBack }) {
  return (
    <Box>
      <FlowHeader stepName="Getting started" onBack={onBack} backLabel="Back to clients" />
      <Page>
        <Flex direction="column" gap="4">
          <Flex direction="column" gap="1">
            <Heading as="h2" size="5" id="b-source-q">
              Where do your clients live now?
            </Heading>
            <Text size="2" color="gray">
              Pick the closest. You can add more later.
            </Text>
          </Flex>
          <RadioCards.Root value={value} onValueChange={onChange} columns="1" gap="3" aria-labelledby="b-source-q">
            <RadioCards.Item value="spreadsheet">
              <Flex direction="column" width="100%" gap="1">
                <Text weight="bold">In a spreadsheet</Text>
                <Text size="2" color="gray">
                  Excel, Google Sheets or Numbers. Upload it or paste the rows, and we'll match the columns.
                </Text>
              </Flex>
            </RadioCards.Item>
            <RadioCards.Item value="export">
              <Flex direction="column" width="100%" gap="1">
                <Text weight="bold">In another app</Text>
                <Text size="2" color="gray">
                  Export your contacts from it as a CSV file and drop that in. We'll show what comes across.
                </Text>
              </Flex>
            </RadioCards.Item>
            <RadioCards.Item value="fresh">
              <Flex direction="column" width="100%" gap="1">
                <Text weight="bold">Nowhere yet, I'll start fresh</Text>
                <Text size="2" color="gray">Add your next client by hand. It takes a minute.</Text>
              </Flex>
            </RadioCards.Item>
          </RadioCards.Root>
          <Button size="3" onClick={onContinue} disabled={!value}>
            Continue
          </Button>
        </Flex>
      </Page>
    </Box>
  );
}

const SHOOT_TYPES = ["Wedding", "Engagement", "Family", "Newborn", "Maternity", "Headshots", "Mini session"];

/** Path B, start fresh (states.md rows 27-30). Kept short: only the name is required (assumption). */
export function AddByHand({ onSave, onBack }) {
  const [form, setForm] = useState({ name: "", email: "", date: "", type: "Family" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Add the client's name, for example “The Okafor family”.");
      return;
    }
    setError("");
    setSaving(true);
    // Prototype only: pretend to save.
    setTimeout(() => onSave(form), 600);
  };
  return (
    <Box>
      <FlowHeader stepName="Start fresh" onBack={onBack} />
      <Page>
        <form onSubmit={submit} noValidate>
          <Flex direction="column" gap="4">
            <Flex direction="column" gap="1">
              <Heading as="h2" size="5">
                Who's your next client?
              </Heading>
              <Text size="2" color="gray">
                Start with the next shoot. The rest can come later.
              </Text>
            </Flex>
            <Flex direction="column" gap="1">
              <Text as="label" htmlFor="b-add-name" size="2" weight="medium">
                Client name
              </Text>
              <TextField.Root
                id="b-add-name"
                size="3"
                value={form.name}
                onChange={set("name")}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "b-add-name-error" : undefined}
              />
              {error && (
                <Text id="b-add-name-error" size="2" color="red">
                  {error}
                </Text>
              )}
            </Flex>
            <Flex direction="column" gap="1">
              <Text as="label" htmlFor="b-add-email" size="2" weight="medium">
                Email (optional)
              </Text>
              <TextField.Root id="b-add-email" size="3" type="email" value={form.email} onChange={set("email")} />
            </Flex>
            <Flex direction="column" gap="1">
              <Text as="label" htmlFor="b-add-date" size="2" weight="medium">
                Next shoot date (optional)
              </Text>
              <TextField.Root id="b-add-date" size="3" type="date" value={form.date} onChange={set("date")} />
            </Flex>
            <Flex direction="column" gap="1">
              <Text as="label" htmlFor="b-add-type" size="2" weight="medium">
                Shoot type
              </Text>
              <Select.Root value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))} size="3">
                <Select.Trigger id="b-add-type" />
                <Select.Content>
                  {SHOOT_TYPES.map((t) => (
                    <Select.Item key={t} value={t}>
                      {t}
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select.Root>
            </Flex>
            <Button size="3" type="submit" loading={saving}>
              Save client
            </Button>
          </Flex>
        </form>
      </Page>
    </Box>
  );
}


const STEP = { match: { n: 2, name: "Match columns" }, review: { n: 3, name: "Check rows" } };
const savedFmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/**
 * Stage 7, interrupted import (states.md row 48). Coming back after leaving mid-matching or mid-review.
 * The draft was saved as they went (H-012); this names the file and the step so nothing has to be remembered (H-013).
 * One primary: pick up (H-010). Discard is confirmed in an AlertDialog that says exactly what's lost (H-003).
 * Candidate organism: "Resume draft" (Card + Progress + one primary + confirmed discard), with Setup progress (row 47).
 */
function ResumeImport({ draft, summary, onResume, onDiscard }) {
  const step = STEP[draft.step] ?? STEP.match;
  const lost = [
    summary.changedColumns > 0
      ? `${plural(summary.changedColumns, "column")} you changed`
      : `your column matches (${summary.matchedColumns} of ${summary.totalColumns})`,
    summary.fixed > 0 && `${plural(summary.fixed, "row")} you fixed`,
    summary.leftOut > 0 && `${plural(summary.leftOut, "row")} you left out`,
  ].filter(Boolean);
  const lostText = lost.length > 1 ? `${lost.slice(0, -1).join(", ")} and ${lost.at(-1)}` : lost[0];

  return (
    <Flex direction="column" gap="4" py="4">
      <Card size="3">
        <Flex direction="column" gap="3">
          <Flex direction="column" gap="1">
            <Text size="1" color="gray">
              Saved {savedFmt.format(new Date(draft.savedAt))}
            </Text>
            <Heading as="h2" size="5">
              Pick up where you left off
            </Heading>
            <Text size="2">
              {draft.file.name} · Step {step.n} of 3 · {step.name}
            </Text>
          </Flex>
          <Progress value={(step.n / 3) * 100} size="2" aria-label={`Step ${step.n} of 3`} />
          <Text size="2" color="gray">
            {plural(summary.rows, "row")} from your file, with {lostText}. Nothing has been imported yet.
          </Text>
          <Flex direction={{ initial: "column", sm: "row" }} gap="3">
            <Button size="3" onClick={onResume}>
              Pick up at {step.name.toLowerCase()}
            </Button>
            <AlertDialog.Root>
              <AlertDialog.Trigger>
                <Button size="3" variant="soft" color="gray">
                  Discard this import
                </Button>
              </AlertDialog.Trigger>
              <AlertDialog.Content>
                <AlertDialog.Title>Discard the import of {draft.file.name}?</AlertDialog.Title>
                <AlertDialog.Description size="2">
                  You'll lose {lostText}. Nothing from it has been imported, and your file isn't changed, so you can start again with it
                  any time.
                </AlertDialog.Description>
                <Flex gap="3" mt="4" justify="end" wrap="wrap">
                  <AlertDialog.Cancel>
                    <Button variant="soft" color="gray" size="3">
                      Keep it
                    </Button>
                  </AlertDialog.Cancel>
                  <AlertDialog.Action>
                    <Button color="red" size="3" onClick={onDiscard}>
                      Discard import
                    </Button>
                  </AlertDialog.Action>
                </Flex>
              </AlertDialog.Content>
            </AlertDialog.Root>
          </Flex>
        </Flex>
      </Card>
      <Text size="2" color="gray" align="center">
        No clients in your account yet. They'll show here once you finish.
      </Text>
    </Flex>
  );
}
