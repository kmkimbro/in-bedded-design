import { useState } from "react";
import {
  AlertDialog,
  Badge,
  Box,
  Button,
  Callout,
  Card,
  DataList,
  Flex,
  Heading,
  Separator,
  Skeleton,
  Switch,
  Text,
} from "@radix-ui/themes";
import { ArrowLeftIcon, CalendarIcon, CheckCircledIcon, ExclamationTriangleIcon, ReloadIcon } from "@radix-ui/react-icons";
import { EMAIL_PROVIDERS, GALLERY_PROVIDERS, SOURCE_LABEL } from "./data.js";

const needsDate = (c) => c.job && c.confidence === "check" && !c.checked;

/** Stage 6: real clients and the next job, straight after confirming. */
export function Clients({ state, clients, connections, onRetry, onRemoveAll, onOpenJob, onAddJob }) {
  const [watch, setWatch] = useState(false);
  const withJobs = clients.filter((c) => c.job).sort((a, b) => (a.job.date || "9").localeCompare(b.job.date || "9"));
  const next = withJobs[0];
  const others = withJobs.slice(1);
  const noJob = clients.filter((c) => !c.job);
  const emailName = EMAIL_PROVIDERS.find((p) => p.value === connections.email.provider)?.label;
  const galleryName = GALLERY_PROVIDERS.find((p) => p.value === connections.gallery.provider)?.label;
  // Where these clients came from, in words. Clients can now come from connected tools, by hand (the decline path,
  // critique C-2), or both.
  const fromEmail = clients.some((c) => c.source === "email" || c.source === "both");
  const fromGallery = clients.some((c) => c.source === "gallery" || c.source === "both");
  const byHand = clients.some((c) => c.source === "manual");
  const fromParts = [fromEmail && emailName, fromGallery && galleryName].filter(Boolean);
  const fromText = [fromParts.length ? `from ${fromParts.join(" and ")}` : "", byHand ? "that you added" : ""]
    .filter(Boolean)
    .join(" and ");
  const emailOn = connections.email.status === "connected";

  if (state === "loading")
    return (
      // H-002 / EMPTY-STATE Don't: skeleton, not the empty state.
      <Flex direction="column" gap="3" aria-busy="true" aria-label="Loading your clients">
        <Heading as="h1" size="6">
          Clients
        </Heading>
        {[0, 1, 2, 3].map((i) => (
          <Card key={i}>
            <Skeleton>
              <Text size="3">Client name and next job placeholder</Text>
            </Skeleton>
          </Card>
        ))}
      </Flex>
    );

  if (state === "error")
    return (
      <Flex direction="column" gap="4">
        <Heading as="h1" size="6">
          Clients
        </Heading>
        <Callout.Root color="red" role="alert">
          <Callout.Icon>
            <ExclamationTriangleIcon />
          </Callout.Icon>
          <Callout.Text>
            Your clients didn't load because the connection dropped. They're saved. Check your signal and try again.
          </Callout.Text>
          <Box>
            <Button variant="soft" color="red" size="2" onClick={onRetry}>
              <ReloadIcon aria-hidden /> Try again
            </Button>
          </Box>
        </Callout.Root>
      </Flex>
    );

  return (
    <Flex direction="column" gap="5">
      <Heading as="h1" size="6">
        Clients
      </Heading>

      {/* Success (states.md row 23): what happened, Undo (H-003, BULK-ACTION-TABLE-04), one next step. */}
      <Callout.Root color="green">
        <Callout.Icon>
          <CheckCircledIcon />
        </Callout.Icon>
        <Callout.Text>
          Added {clients.length} clients{withJobs.length > 0 ? ` and ${withJobs.length} upcoming jobs` : ""} {fromText}.
        </Callout.Text>
        <Box>
          <UndoAll count={clients.length} jobs={withJobs.length} fromText={fromText} touchesTools={fromParts.length > 0} onConfirm={onRemoveAll} />
        </Box>
      </Callout.Root>

      {next ? (
        // The next job, most prominent, with the screen's one primary action (H-010). Hands off to inquiry-to-delivery stage 1.
        <Card size="3">
          <Flex direction="column" gap="3">
            <Text size="1" weight="medium" color="gray">
              YOUR NEXT JOB
            </Text>
            <Flex direction="column" gap="1">
              <Heading as="h2" size="5">
                {next.job.type} · {next.name}
              </Heading>
              <Flex align="center" gap="2" wrap="wrap">
                <Text as="div" color="gray" aria-hidden>
                  <CalendarIcon />
                </Text>
                <Text size="2">{next.job.label}</Text>
                <Text size="2" color="gray">
                  · in 4 weeks
                </Text>
              </Flex>
            </Flex>
            <Button size="3" onClick={() => onOpenJob(next.id)}>
              Open this job
            </Button>
          </Flex>
        </Card>
      ) : (
        // EMPTY-STATE (clients but no upcoming jobs): why, and one next step (states.md row 44, EMPTY-STATE-01, -02).
        <Card size="3">
          <Flex direction="column" align="center" gap="3" py="4">
            <Text as="div" color="gray" aria-hidden>
              <CalendarIcon />
            </Text>
            <Heading as="h2" size="4" align="center">
              No upcoming jobs yet
            </Heading>
            <Text size="2" color="gray" align="center">
              {fromParts.length
                ? "We found your clients, but nothing in your email or galleries looked like a booked date. Add your next job so it's here when you need it."
                : "Your clients are in, but none of them has a shoot date yet. Add your next job so it's here when you need it."}
            </Text>
            <Button size="3" onClick={onAddJob}>
              Add your next job
            </Button>
          </Flex>
        </Card>
      )}

      {others.length > 0 && (
        <Flex direction="column" gap="2">
          <Heading as="h2" size="3">
            Coming up ({others.length})
          </Heading>
          {others.map((c) => (
            <Card key={c.id} asChild>
              <button type="button" onClick={() => onOpenJob(c.id)} className="concept-c-cardbutton">
                <Flex align="center" justify="between" gap="3">
                  <Flex direction="column" gap="1">
                    <Text size="2" weight="medium">
                      {c.name}
                    </Text>
                    <Text size="1" color="gray">
                      {c.job.type} · {c.job.label}
                    </Text>
                  </Flex>
                  {needsDate(c) && (
                    <Badge color="amber" variant="soft">
                      Date to confirm
                    </Badge>
                  )}
                </Flex>
              </button>
            </Card>
          ))}
        </Flex>
      )}

      {noJob.length > 0 && (
        <Flex direction="column" gap="2">
          <Heading as="h2" size="3">
            Other clients ({noJob.length})
          </Heading>
          <Card>
            <Flex direction="column" gap="2">
              {noJob.map((c, i) => (
                <Box key={c.id}>
                  {i > 0 && <Separator size="4" mb="2" />}
                  <Text as="p" size="2" weight="medium">
                    {c.name}
                  </Text>
                  <Text as="p" size="1" color="gray">
                    {c.note || `From ${SOURCE_LABEL[c.source].toLowerCase()}`}
                  </Text>
                </Box>
              ))}
            </Flex>
          </Card>
        </Flex>
      )}

      {/* Stage 7 nudge, opt-in (trust): keep finding new inquiries. */}
      {emailOn ? (
      <Card>
        <Flex direction="column" gap="2">
          <Text as="label" size="2">
            <Flex gap="3" align="start" justify="between">
              <Text weight="medium">Add new inquiries from {emailName} for me to check</Text>
              <Switch checked={watch} onCheckedChange={setWatch} />
            </Flex>
          </Text>
          <Text size="1" color="gray">
            {watch
              ? "On. When someone new asks about a shoot, they'll show up here for you to confirm. Nothing is added without you."
              : "Off. Turn on to have new people who ask about a shoot show up here for you to confirm."}
          </Text>
        </Flex>
      </Card>
      ) : (
        // Declined or skipped email: no nudge to connect, just say it's still possible (critique C-2: no is a real path).
        <Text size="2" color="gray">
          Your email isn't connected. That's fine: add new clients by hand as they come in, or connect it later.
        </Text>
      )}
    </Flex>
  );
}

function UndoAll({ count, jobs, fromText, touchesTools, onConfirm }) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger>
        <Button size="2" variant="soft" color="gray">
          Undo
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Content maxWidth="calc(var(--space-9) * 6)" className="motion-scale">
        <AlertDialog.Title>Remove the {count} clients we added?</AlertDialog.Title>
        <AlertDialog.Description size="2">
          This removes the {count} clients{jobs > 0 ? ` and ${jobs} upcoming jobs` : ""} {fromText}.
          {touchesTools ? " Your email and galleries aren't changed." : ""}
        </AlertDialog.Description>
        <Flex gap="3" mt="4" justify="end" wrap="wrap">
          <AlertDialog.Cancel>
            <Button variant="soft" color="gray">
              Keep them
            </Button>
          </AlertDialog.Cancel>
          <AlertDialog.Action>
            <Button color="red" onClick={onConfirm}>
              Remove {count} clients
            </Button>
          </AlertDialog.Action>
        </Flex>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}

/** The first real job (stage 6): everything we found about it in one place. Hands off to inquiry-to-delivery. */
export function JobDetail({ client, onBack }) {
  if (!client) return null;
  return (
    <Flex direction="column" gap="5">
      <Box>
        <Button variant="ghost" color="gray" size="2" onClick={onBack}>
          <ArrowLeftIcon aria-hidden /> Clients
        </Button>
      </Box>
      <Flex direction="column" gap="1">
        <Heading as="h1" size="6">
          {client.job?.type} · {client.name}
        </Heading>
        <Text size="2" color="gray">
          {client.job?.label}
        </Text>
      </Flex>
      <DataList.Root orientation="vertical">
        <DataList.Item>
          <DataList.Label>Client</DataList.Label>
          <DataList.Value>
            {client.name}, {client.email}
          </DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>{client.source === "manual" ? "Added" : "Found in"}</DataList.Label>
          <DataList.Value>{SOURCE_LABEL[client.source]}</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Where the date came from</DataList.Label>
          <DataList.Value>{client.evidence}</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Gallery</DataList.Label>
          <DataList.Value>
            {client.source === "email" ? "None yet. We'll create one in your gallery tool when you deliver." : "Linked to your gallery tool"}
          </DataList.Value>
        </DataList.Item>
      </DataList.Root>
      <Callout.Root color="gray" variant="surface" size="1">
        <Callout.Text>
          Prototype ends here. Next is stage 1 of the inquiry-to-delivery journey: confirming details and sending the
          session guide.
        </Callout.Text>
      </Callout.Root>
    </Flex>
  );
}
