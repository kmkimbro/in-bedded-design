import { useState } from "react";
import {
  AlertDialog,
  Avatar,
  Badge,
  Box,
  Button,
  Callout,
  Card,
  DataList,
  Flex,
  Heading,
  IconButton,
  Tabs,
  Text,
  TextField,
} from "@radix-ui/themes";
import { CalendarIcon, CheckCircledIcon, ExclamationTriangleIcon, MagnifyingGlassIcon, PlusIcon, ReloadIcon } from "@radix-ui/react-icons";
import { formatDate, isUpcoming, plural, sortRows } from "./data.js";
import { ListSkeleton } from "./start.jsx";
import { AppBar, Page } from "./parts.jsx";

/**
 * Stage 6: real clients and the next job in the product (states.md rows 42-46).
 * Success after import says what came in and offers Undo, confirmed with the count (H-003, BULK-ACTION-TABLE-04).
 */
export function Clients({ clients, status, importInfo, onUndoImport, onOpenJob, onAddClient, onRetry }) {
  const [tab, setTab] = useState("upcoming");
  const [query, setQuery] = useState("");
  const sorted = sortRows(clients);
  const upcoming = sorted.filter(isUpcoming);
  const [next, ...later] = upcoming;
  const q = query.trim().toLowerCase();
  const allMatches = sorted.filter((c) => !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));

  return (
    <Box>
      <AppBar
        title="Clients"
        right={
          <IconButton size="3" variant="soft" color="gray" aria-label="Add a client" onClick={onAddClient}>
            <PlusIcon />
          </IconButton>
        }
      />
      <Page>
        <Flex direction="column" gap="4">
          {importInfo && status === "default" && (
            <Callout.Root color="green">
              <Callout.Icon>
                <CheckCircledIcon aria-hidden />
              </Callout.Icon>
              <Flex direction="column" gap="2" align="start">
                <Callout.Text>
                  {plural(importInfo.count, "client")} and {plural(importInfo.jobs, "upcoming job")} are in, from {importInfo.fileName}.
                  {importInfo.leftOut > 0 && ` ${plural(importInfo.leftOut, "row")} you left out stayed behind.`}
                </Callout.Text>
                <AlertDialog.Root>
                  <AlertDialog.Trigger>
                    <Button size="2" variant="ghost" color="gray">
                      Undo this import
                    </Button>
                  </AlertDialog.Trigger>
                  <AlertDialog.Content>
                    <AlertDialog.Title>Remove {plural(importInfo.count, "imported client")}?</AlertDialog.Title>
                    <AlertDialog.Description size="2">
                      This takes out the {plural(importInfo.count, "client")} and {plural(importInfo.jobs, "upcoming job")} that came from{" "}
                      {importInfo.fileName}. Your file isn't changed, and you can bring it in again.
                    </AlertDialog.Description>
                    <Flex gap="3" mt="4" justify="end" wrap="wrap">
                      <AlertDialog.Cancel>
                        <Button variant="soft" color="gray" size="3">
                          Keep them
                        </Button>
                      </AlertDialog.Cancel>
                      <AlertDialog.Action>
                        <Button color="red" size="3" onClick={onUndoImport}>
                          Remove {plural(importInfo.count, "client")}
                        </Button>
                      </AlertDialog.Action>
                    </Flex>
                  </AlertDialog.Content>
                </AlertDialog.Root>
              </Flex>
            </Callout.Root>
          )}

          {status === "loading" && <ListSkeleton />}
          {status === "error" && (
            <Flex direction="column" gap="3" py="6" align="start">
              <Callout.Root color="red" role="alert">
                <Callout.Icon>
                  <ExclamationTriangleIcon aria-hidden />
                </Callout.Icon>
                <Callout.Text>Your clients didn't load because the connection dropped. They're safe. Check you're online, then try again.</Callout.Text>
              </Callout.Root>
              <Button variant="soft" size="3" onClick={onRetry}>
                <ReloadIcon aria-hidden /> Try again
              </Button>
            </Flex>
          )}

          {status === "default" && (
            <Tabs.Root value={tab} onValueChange={setTab}>
              <Tabs.List size="2">
                <Tabs.Trigger value="upcoming">Upcoming jobs ({upcoming.length})</Tabs.Trigger>
                <Tabs.Trigger value="all">All clients ({clients.length})</Tabs.Trigger>
              </Tabs.List>
              <Box pt="4">
                <Tabs.Content value="upcoming">
                  {next ? (
                    <Flex direction="column" gap="3">
                      {/* The next job is the most prominent thing, with the one primary action (H-010). */}
                      <Card size="3">
                        <Flex direction="column" gap="3">
                          <Flex>
                            <Badge variant="soft">Next up</Badge>
                          </Flex>
                          <Flex direction="column" gap="1">
                            <Heading as="h2" size="5">
                              {next.name}
                            </Heading>
                            <Text size="2">
                              {next.type} · {formatDate(next.date)}
                            </Text>
                            {next.location && (
                              <Text size="2" color="gray">
                                {next.location}
                              </Text>
                            )}
                          </Flex>
                          <Button size="3" onClick={() => onOpenJob(next)}>
                            Open job
                          </Button>
                        </Flex>
                      </Card>
                      <Text size="2" weight="medium" color="gray" mt="2">
                        Later
                      </Text>
                      {later.map((c) => (
                        <JobRow key={c.id} client={c} onOpen={() => onOpenJob(c)} />
                      ))}
                    </Flex>
                  ) : (
                    // EMPTY-STATE: clients but no upcoming jobs (states.md row 44).
                    <Flex direction="column" align="center" gap="3" py="8">
                      <Avatar aria-hidden size="5" variant="soft" color="gray" fallback={<CalendarIcon />} />
                      <Heading as="h2" size="4" align="center">
                        No upcoming jobs
                      </Heading>
                      <Text size="2" color="gray" align="center">
                        Your {plural(clients.length, "client")} are in, but none has a shoot after today. Add the next one when it's booked.
                      </Text>
                      <Button size="3" onClick={onAddClient}>
                        Add a job
                      </Button>
                    </Flex>
                  )}
                </Tabs.Content>
                <Tabs.Content value="all">
                  <Flex direction="column" gap="3">
                    <Flex direction="column" gap="1">
                      <Text as="label" htmlFor="b-client-search" size="2" weight="medium">
                        Search clients by name or email
                      </Text>
                      <TextField.Root id="b-client-search" size="3" value={query} onChange={(e) => setQuery(e.target.value)}>
                        <TextField.Slot>
                          <MagnifyingGlassIcon aria-hidden />
                        </TextField.Slot>
                      </TextField.Root>
                    </Flex>
                    {allMatches.length === 0 ? (
                      <Flex direction="column" align="center" gap="3" py="6">
                        <Heading as="h2" size="4" align="center">
                          No clients match “{query}”
                        </Heading>
                        <Text size="2" color="gray" align="center">
                          Check the spelling, or search by email instead.
                        </Text>
                        <Button size="3" variant="soft" onClick={() => setQuery("")}>
                          Clear search
                        </Button>
                      </Flex>
                    ) : (
                      allMatches.map((c) => <JobRow key={c.id} client={c} onOpen={() => onOpenJob(c)} showPast />)
                    )}
                  </Flex>
                </Tabs.Content>
              </Box>
            </Tabs.Root>
          )}
        </Flex>
      </Page>
    </Box>
  );
}

function JobRow({ client, onOpen, showPast }) {
  return (
    <Card asChild>
      <button type="button" onClick={onOpen} aria-label={`Open ${client.name}`}>
        <Flex justify="between" align="center" gap="3">
          <Flex direction="column" gap="1" minWidth="0">
            <Text size="2" weight="medium" truncate>
              {client.name}
            </Text>
            <Text size="1" color="gray" truncate>
              {client.type}
              {client.location ? ` · ${client.location}` : ""}
            </Text>
          </Flex>
          <Text size="2" color={showPast && !isUpcoming(client) ? "gray" : undefined}>
            {client.date ? formatDate(client.date) : "No date"}
          </Text>
        </Flex>
      </button>
    </Card>
  );
}

/** One job, handing off to stage 1 of inquiry-to-delivery. Everything here came from the spreadsheet (H-009). */
export function Job({ client, origin, onBack }) {
  return (
    <Box>
      <AppBar title={client.name} onBack={onBack} />
      <Page>
        <Flex direction="column" gap="4">
          <Flex direction="column" gap="1">
            <Text size="2" color="gray">
              {client.type}
            </Text>
            <Heading as="h2" size="5">
              {client.date ? formatDate(client.date) : "No date yet"}
            </Heading>
          </Flex>
          <DataList.Root orientation={{ initial: "vertical", sm: "horizontal" }}>
            <DataList.Item>
              <DataList.Label>Location</DataList.Label>
              <DataList.Value>{client.location || "Not set"}</DataList.Value>
            </DataList.Item>
            <DataList.Item>
              <DataList.Label>Email</DataList.Label>
              <DataList.Value>{client.email || "Not set"}</DataList.Value>
            </DataList.Item>
            <DataList.Item>
              <DataList.Label>Phone</DataList.Label>
              <DataList.Value>{client.phone || "Not set"}</DataList.Value>
            </DataList.Item>
            <DataList.Item>
              <DataList.Label>Notes</DataList.Label>
              <DataList.Value>{client.notes || "None"}</DataList.Value>
            </DataList.Item>
          </DataList.Root>
          <Text size="1" color="gray">
            {origin}
          </Text>
          <Button size="3" asChild>
            <a href={`mailto:${client.email}`}>Email {client.name}</a>
          </Button>
        </Flex>
      </Page>
    </Box>
  );
}
