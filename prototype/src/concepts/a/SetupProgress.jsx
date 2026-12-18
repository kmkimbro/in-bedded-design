import { Badge, Box, Button, Card, Flex, Heading, IconButton, Progress, Skeleton, Text, VisuallyHidden } from "@radix-ui/themes";
import { CheckCircledIcon, CircleIcon, Cross1Icon } from "@radix-ui/react-icons";

// NOT IN SYSTEM: setup progress checklist. Candidate organism "Setup progress".
// Composed from Card + Heading + Progress + Text + Button + IconButton + Radix Icons. No Radix "Checklist" or "Stepper".
// The bet of Concept A: setup is optional and comes after value, so this card never blocks anything.
// Rules followed: H-010 (one emphasised next step per card), H-013 (each step says what it's for),
// H-002 (loading keeps its space, row 52), H-004 (errors on the row), H-003 (hiding is reversible from the menu, row 51).

export const NotInSystem = () => (
  <Badge size="1" variant="soft" color="gray">
    NOT IN SYSTEM
  </Badge>
);

export function setupSteps({ jobCount, history, gallery }) {
  return [
    { id: "next", title: "Add your next job", why: "So you know what's coming.", done: jobCount >= 1, action: "Add a job" },
    { id: "upcoming", title: "Add your other booked jobs", why: "So nothing that's booked gets missed.", done: jobCount >= 2, action: "Add a job" },
    { id: "history", title: "Bring in past clients", why: "From a spreadsheet, another tool, or as they come back.", done: history !== "none", action: "Choose how" },
    { id: "gallery", title: "Connect your gallery tool", why: "So client details aren't typed twice.", done: gallery === "connected", action: "Connect" },
  ];
}

export function SetupProgress({ steps, loading, gallery, onStep, onHide }) {
  const doneCount = steps.filter((s) => s.done).length;
  const nextId = steps.find((s) => !s.done)?.id;
  const complete = doneCount === steps.length;

  if (complete) {
    return (
      <Card size="2" className="motion-fade" data-state="open">
        <Flex gap="3" align="start">
          <Text color="green" aria-hidden>
            <CheckCircledIcon />
          </Text>
          <Flex direction="column" gap="2" flexGrow="1">
            <Flex gap="2" align="center" wrap="wrap">
              <Heading as="h3" size="3">
                You're all set up
              </Heading>
              <NotInSystem />
            </Flex>
            <Text size="2" color="gray">
              Your jobs, past clients and gallery tool are all in one place. This card won't show again.
            </Text>
            <Flex>
              <Button variant="soft" color="gray" size="2" onClick={onHide}>
                Close
              </Button>
            </Flex>
          </Flex>
        </Flex>
      </Card>
    );
  }

  return (
    <Card size="2" aria-labelledby="a-setup-title">
      <Skeleton loading={loading}>
        <Flex direction="column" gap="3">
          <Flex justify="between" align="start" gap="2">
            <Flex direction="column" gap="1">
              <Flex gap="2" align="center" wrap="wrap">
                <Heading as="h3" size="3" id="a-setup-title">
                  Finish setting up, when it suits you
                </Heading>
                <NotInSystem />
              </Flex>
              <Text size="2" color="gray">
                {doneCount} of {steps.length} done. Your jobs already work without the rest.
              </Text>
            </Flex>
            <IconButton variant="ghost" color="gray" size="2" aria-label="Hide setup progress" onClick={onHide}>
              <Cross1Icon />
            </IconButton>
          </Flex>
          <Progress value={(doneCount / steps.length) * 100} color="gray" highContrast aria-label={`Setup ${doneCount} of ${steps.length} done`} />
          <Flex direction="column" gap="3">
              {steps.map((s) => {
                const connecting = s.id === "gallery" && gallery === "connecting";
                const failed = s.id === "gallery" && gallery === "error";
                return (
                  <Flex key={s.id} gap="3" align="start">
                      <Text color={s.done ? "green" : "gray"} aria-hidden>
                        {s.done ? <CheckCircledIcon /> : <CircleIcon />}
                      </Text>
                      <Flex direction="column" gap="1" flexGrow="1">
                        <Text size="2" weight="medium" color={s.done ? "gray" : undefined}>
                          {s.title}
                          {s.done && <VisuallyHidden> (done)</VisuallyHidden>}
                        </Text>
                        {!s.done && (
                          <Text size="1" color="gray">
                            {s.why}
                          </Text>
                        )}
                        {failed && (
                          <Text size="2" color="red" role="alert">
                            Couldn't connect: access wasn't allowed on the gallery site. Try again and choose Allow when
                            it asks.
                          </Text>
                        )}
                        {connecting && (
                          <Text size="1" color="gray" role="status">
                            Waiting for the gallery site to say yes…
                          </Text>
                        )}
                      </Flex>
                      {!s.done && (
                        <Box flexShrink="0">
                          <Button
                            size="2"
                            variant={s.id === nextId ? "soft" : "outline"}
                            color={s.id === nextId ? undefined : "gray"}
                            loading={connecting}
                            onClick={() => onStep(s.id)}
                            aria-label={`${failed ? "Try again" : s.action}: ${s.title}`}
                          >
                            {failed ? "Try again" : s.action}
                          </Button>
                        </Box>
                      )}
                  </Flex>
                );
              })}
          </Flex>
        </Flex>
      </Skeleton>
    </Card>
  );
}
