import { useState } from "react";
import {
  AlertDialog,
  Badge,
  Box,
  Button,
  Callout,
  Card,
  CheckboxGroup,
  DataList,
  DropdownMenu,
  Flex,
  Heading,
  IconButton,
  Separator,
  Skeleton,
  Tabs,
  Text,
} from "@radix-ui/themes";
import {
  ArrowLeftIcon,
  BellIcon,
  CalendarIcon,
  CheckCircledIcon,
  DotsVerticalIcon,
  ExclamationTriangleIcon,
  InfoCircledIcon,
  PersonIcon,
  PlusIcon,
} from "@radix-ui/react-icons";
import { IMPORTED_SAMPLE, PHOTOGRAPHER, PREP, formatDate, inDays, reminderDate, typeLabel } from "./data.js";
import { SetupProgress } from "./SetupProgress.jsx";

/* ---------- EMPTY-STATE organism (core/ux-library/organisms/empty-state.md, starter) ----------
   Structure exactly as the organism says: Flex column, center, gap 3, py 8; decorative icon (EMPTY-STATE-03);
   Heading size 4 says what's empty in the user's words; gray Text says why (EMPTY-STATE-01); one Button (EMPTY-STATE-02). */
export function EmptyState({ icon: Icon, title, why, action, onAction }) {
  return (
    <Flex direction="column" align="center" gap="3" py="8" px="4">
      <Box aria-hidden>
        <Text color="gray">
          <Icon />
        </Text>
      </Box>
      <Heading as="h2" size="4" align="center">
        {title}
      </Heading>
      <Text size="2" color="gray" align="center">
        {why}
      </Text>
      <Button size="3" onClick={onAction}>
        {action}
      </Button>
    </Flex>
  );
}

export function AppHeader({ title, menu }) {
  return (
    <Flex justify="between" align="center" gap="3" px="4" pt="4">
      <Flex direction="column">
        <Text size="2" color="gray">
          Hi {PHOTOGRAPHER.firstName}
        </Text>
        <Heading as="h1" size="6">
          {title}
        </Heading>
      </Flex>
      {menu}
    </Flex>
  );
}

export function LoadingHome() {
  // Rows 4, 43: a skeleton of the screen, never the empty state while loading (EMPTY-STATE Don't, H-002).
  return (
    <Flex direction="column" gap="4" p="4" role="status" aria-label="Loading your jobs">
      <Skeleton>
        <Text size="6">Your jobs</Text>
      </Skeleton>
      <Skeleton>
        <Card size="3">
          <Text>Loading next job and the steps before it</Text>
          <Text>Loading</Text>
          <Text>Loading</Text>
        </Card>
      </Skeleton>
      <Skeleton>
        <Card size="2">
          <Text>Loading setup progress</Text>
        </Card>
      </Skeleton>
    </Flex>
  );
}

export function LoadError({ what, onRetry }) {
  // Rows 7, 46: plain message where the list would be, with a retry (H-004).
  return (
    <Flex direction="column" gap="3" p="4">
      <Callout.Root color="red" role="alert">
        <Callout.Icon>
          <ExclamationTriangleIcon />
        </Callout.Icon>
        <Callout.Text>
          {what} didn't load. Check you're online, then try again. Nothing you added has been lost.
        </Callout.Text>
      </Callout.Root>
      <Flex>
        <Button size="3" onClick={onRetry}>
          Try again
        </Button>
      </Flex>
    </Flex>
  );
}

// Critique A-3: the prep lists are invented (data.js PREP), so the UI says so. Testers shouldn't judge placeholder copy
// as the value moment. Prototype labelling, not product UI.
function PrepHeading({ id }) {
  return (
    <Flex direction="column" gap="1">
      <Flex gap="2" align="center" wrap="wrap">
        <Text id={id} size="2" weight="medium">
          Before the shoot
        </Text>
        <Badge variant="soft" color="gray" highContrast>
          Placeholder steps
        </Badge>
      </Flex>
      <Text size="1" color="gray">
        Example steps written for this prototype, not based on research.
      </Text>
    </Flex>
  );
}

function NextJobCard({ job, onToggle, onOpen }) {
  const prep = PREP[job.type] ?? PREP.other;
  return (
    <Card size="3" aria-labelledby="a-next-title">
      <Flex direction="column" gap="3">
        <Flex gap="2" align="center" wrap="wrap">
          <Badge size="2" variant="soft">
            Next up
          </Badge>
          <Text size="2" color="gray">
            {inDays(job.date)}
          </Text>
        </Flex>
        <Flex direction="column" gap="1">
          <Heading as="h2" size="5" id="a-next-title">
            {job.client}
          </Heading>
          <Text size="2" color="gray">
            {typeLabel(job.type)} · {formatDate(job.date)}
          </Text>
        </Flex>
        <Separator size="4" />
        <Flex direction="column" gap="2">
          <PrepHeading id={`a-prep-${job.id}`} />
          <CheckboxGroup.Root
            aria-labelledby={`a-prep-${job.id}`}
            value={job.done}
            onValueChange={(v) => onToggle(job.id, v)}
            size="2"
          >
            {prep.map((p) => (
              <CheckboxGroup.Item key={p} value={p}>
                {p}
              </CheckboxGroup.Item>
            ))}
          </CheckboxGroup.Root>
          <Flex gap="2" align="center">
            <Text color="gray" aria-hidden>
              <BellIcon />
            </Text>
            <Text size="1" color="gray">
              We'll remind you on {reminderDate(job.date)}, two days before.
            </Text>
          </Flex>
        </Flex>
        <Button size="3" onClick={() => onOpen(job.id)}>
          Open job
        </Button>
      </Flex>
    </Card>
  );
}

function LaterJobs({ jobs, onOpen, onAdd }) {
  return (
    <Flex direction="column" gap="2">
      <Heading as="h2" size="3">
        Later
      </Heading>
      {jobs.length === 0 && (
        <Text size="2" color="gray">
          Nothing else booked yet.
        </Text>
      )}
      {jobs.map((j) => (
        <Card key={j.id} asChild size="2">
          <button type="button" onClick={() => onOpen(j.id)} aria-label={`Open ${j.client}, ${typeLabel(j.type)}, ${formatDate(j.date)}`}>
            <Flex justify="between" align="center" gap="3">
              <Flex direction="column">
                <Text size="2" weight="medium">
                  {j.client}
                </Text>
                <Text size="1" color="gray">
                  {typeLabel(j.type)} · {formatDate(j.date)}
                </Text>
              </Flex>
              <Text size="1" color="gray">
                {inDays(j.date)}
              </Text>
            </Flex>
          </button>
        </Card>
      ))}
      <Flex>
        <Button variant="soft" color="gray" size="2" onClick={onAdd}>
          Add a job
        </Button>
      </Flex>
    </Flex>
  );
}

function ClientsList({ jobs, importedCount, onAddJob }) {
  const names = [...new Set(jobs.map((j) => j.client))];
  const imported = importedCount ? IMPORTED_SAMPLE : [];
  const total = names.length + importedCount;
  if (total === 0) {
    return (
      <EmptyState
        icon={PersonIcon}
        title="No clients yet"
        why="Clients appear here when you add a job for them, or when you bring in past clients."
        action="Add your next job"
        onAction={onAddJob}
      />
    );
  }
  return (
    <Flex direction="column" gap="2" p="4">
      <Text size="2" color="gray">
        {total} {total === 1 ? "client" : "clients"}
      </Text>
      {[...names.map((n) => ({ n, src: "From your jobs" })), ...imported.map((n) => ({ n, src: "Imported" }))].map(({ n, src }) => (
        <Card key={n} size="1">
          <Flex justify="between" align="center" gap="3" py="1">
            <Text size="2" weight="medium">
              {n}
            </Text>
            <Badge variant="soft" color="gray">
              {src}
            </Badge>
          </Flex>
        </Card>
      ))}
      {importedCount > IMPORTED_SAMPLE.length && (
        <Text size="2" color="gray">
          and {importedCount - IMPORTED_SAMPLE.length} more imported clients
        </Text>
      )}
    </Flex>
  );
}

export function JobDetail({ job, onBack, onToggle }) {
  const prep = PREP[job.type] ?? PREP.other;
  return (
    <Flex direction="column" gap="4" p="4">
      <Flex>
        <Button variant="ghost" color="gray" size="2" onClick={onBack}>
          <ArrowLeftIcon aria-hidden /> Your jobs
        </Button>
      </Flex>
      <Flex direction="column" gap="1">
        <Heading as="h1" size="6">
          {job.client}
        </Heading>
        <Text size="2" color="gray">
          {typeLabel(job.type)} · {inDays(job.date)}
        </Text>
      </Flex>
      <DataList.Root orientation="vertical" size="2">
        <DataList.Item>
          <DataList.Label>Shoot date</DataList.Label>
          <DataList.Value>{formatDate(job.date)}</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Email or phone</DataList.Label>
          <DataList.Value>
            <Text color="gray">Not added yet. Add it when you next message them.</Text>
          </DataList.Value>
        </DataList.Item>
      </DataList.Root>
      <Flex direction="column" gap="2">
        <PrepHeading id="a-detail-prep" />
        <CheckboxGroup.Root aria-labelledby="a-detail-prep" value={job.done} onValueChange={(v) => onToggle(job.id, v)}>
          {prep.map((p) => (
            <CheckboxGroup.Item key={p} value={p}>
              {p}
            </CheckboxGroup.Item>
          ))}
        </CheckboxGroup.Root>
      </Flex>
      <Callout.Root color="gray" variant="surface">
        <Callout.Icon>
          <InfoCircledIcon />
        </Callout.Icon>
        <Callout.Text>
          Prototype ends here. From this page the job continues into the inquiry-to-delivery journey (contract, deposit,
          gallery).
        </Callout.Text>
      </Callout.Root>
    </Flex>
  );
}

export function Home({
  jobs,
  importedCount,
  listState,
  flash,
  onUndoFlash,
  draft,
  onResumeDraft,
  onDiscardDraft,
  steps,
  setupLoading,
  setupHidden,
  setupFinished,
  gallery,
  onStep,
  onHideSetup,
  onShowSetup,
  onAddJob,
  onOpenJob,
  onToggle,
  onRetry,
  onHistory,
  tab,
  onTab,
}) {
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [next, ...later] = jobs;

  const menu = (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        <IconButton variant="ghost" color="gray" size="3" aria-label="More options">
          <DotsVerticalIcon />
        </IconButton>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content align="end">
        <DropdownMenu.Item onSelect={onAddJob}>Add a job</DropdownMenu.Item>
        <DropdownMenu.Item onSelect={onHistory}>Bring in past clients</DropdownMenu.Item>
        {setupHidden && !setupFinished && <DropdownMenu.Item onSelect={onShowSetup}>Show setup progress</DropdownMenu.Item>}
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );

  return (
    <Flex direction="column" gap="3">
      <AppHeader title="Your jobs" menu={menu} />
      <Tabs.Root value={tab} onValueChange={onTab}>
        <Box px="4">
          <Tabs.List size="2">
            <Tabs.Trigger value="jobs">Upcoming jobs</Tabs.Trigger>
            <Tabs.Trigger value="clients">Clients</Tabs.Trigger>
          </Tabs.List>
        </Box>

        <Tabs.Content value="jobs">
          {listState === "loading" && <LoadingHome />}
          {listState === "error" && <LoadError what="Your jobs" onRetry={onRetry} />}
          {listState === "ok" && (
            <Flex direction="column" gap="4" p="4">
              {flash && (
                <Callout.Root color="green" role="status">
                  <Callout.Icon>
                    <CheckCircledIcon />
                  </Callout.Icon>
                  <Flex direction="column" gap="2">
                    <Callout.Text>{flash.text}</Callout.Text>
                    {(flash.undo || flash.addAnother) && (
                      <Flex gap="3" wrap="wrap">
                        {flash.addAnother && (
                          // Critique A-1: right after a job saves, offer the next one inline, so "next few jobs"
                          // (brief criterion 1) is one tap away. Soft, so "Open job" stays the one primary (H-010).
                          <Button variant="soft" size="2" onClick={onAddJob}>
                            <PlusIcon aria-hidden /> Add another job
                          </Button>
                        )}
                        {flash.undo && (
                          <Button variant="soft" color="gray" size="2" onClick={onUndoFlash}>
                            {flash.undo}
                          </Button>
                        )}
                      </Flex>
                    )}
                  </Flex>
                </Callout.Root>
              )}

              {draft && (
                // Row 48: coming back after leaving mid-way. The unsaved job is kept (H-012).
                <Card size="2">
                  <Flex direction="column" gap="2">
                    <Text size="2" weight="medium">
                      Pick up where you left off
                    </Text>
                    <Text size="2" color="gray">
                      You started adding {draft.client ? `a job for ${draft.client}` : "a job"}
                      {draft.date ? ` on ${formatDate(draft.date)}` : ""} but didn't save it.
                    </Text>
                    <Flex gap="3" wrap="wrap">
                      <Button size="2" variant="soft" onClick={onResumeDraft}>
                        Finish adding it
                      </Button>
                      <Button size="2" variant="ghost" color="gray" onClick={() => setConfirmDiscard(true)}>
                        Discard
                      </Button>
                    </Flex>
                  </Flex>
                </Card>
              )}

              {next ? (
                <NextJobCard job={next} onToggle={onToggle} onOpen={onOpenJob} />
              ) : (
                // Row 44 (clients but nothing booked) and row 8 (skipped / nothing yet): different reasons, different text (EMPTY-STATE-01).
                <Card size="2">
                  <EmptyState
                    icon={CalendarIcon}
                    title="No upcoming jobs"
                    why={
                      importedCount
                        ? `You have ${importedCount} clients but nothing booked ahead. Add the next shoot when it's booked.`
                        : "Nothing is booked yet. Add the next shoot when it's booked."
                    }
                    action="Add a job"
                    onAction={onAddJob}
                  />
                </Card>
              )}

              {!setupHidden && !setupFinished && (
                <SetupProgress steps={steps} loading={setupLoading} gallery={gallery} onStep={onStep} onHide={onHideSetup} />
              )}

              {next && <LaterJobs jobs={later} onOpen={onOpenJob} onAdd={onAddJob} />}
            </Flex>
          )}
        </Tabs.Content>

        <Tabs.Content value="clients">
          {listState === "ok" ? (
            <ClientsList jobs={jobs} importedCount={importedCount} onAddJob={onAddJob} />
          ) : listState === "loading" ? (
            <LoadingHome />
          ) : (
            <LoadError what="Your clients" onRetry={onRetry} />
          )}
        </Tabs.Content>
      </Tabs.Root>

      <AlertDialog.Root open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <AlertDialog.Content>
          <AlertDialog.Title>Discard the unsaved job?</AlertDialog.Title>
          <AlertDialog.Description size="2">
            The details you typed{draft?.client ? ` for ${draft.client}` : ""} will be lost.
          </AlertDialog.Description>
          <Flex gap="3" mt="4" justify="end" wrap="wrap">
            <AlertDialog.Cancel>
              <Button variant="soft" color="gray">
                Keep it
              </Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action>
              <Button color="red" onClick={onDiscardDraft}>
                Discard job details
              </Button>
            </AlertDialog.Action>
          </Flex>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </Flex>
  );
}
