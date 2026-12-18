import { Box, Button, Callout, Card, Flex, Heading, Skeleton, Text } from "@radix-ui/themes";
import { EnvelopeClosedIcon, ExclamationTriangleIcon, ImageIcon, ReloadIcon } from "@radix-ui/react-icons";

/** Stage 3: the empty product right after sign-up. EMPTY-STATE (first use), plus loading and error. */
export function Home({ state, onStart, onRetry }) {
  return (
    <Flex direction="column" gap="4">
      <Heading as="h1" size="6">
        Clients
      </Heading>

      {state === "loading" && (
        // EMPTY-STATE Don't: no empty state while loading. A skeleton of the list instead (H-002).
        <Flex direction="column" gap="3" aria-busy="true" aria-label="Loading your clients">
          {[0, 1, 2].map((i) => (
            <Card key={i}>
              <Flex direction="column" gap="2">
                <Skeleton>
                  <Text size="3">Client name placeholder</Text>
                </Skeleton>
                <Skeleton>
                  <Text size="2">Next job and date placeholder</Text>
                </Skeleton>
              </Flex>
            </Card>
          ))}
        </Flex>
      )}

      {state === "error" && (
        // H-004: where the list would be, says what happened and what to do.
        <Callout.Root color="red" role="alert">
          <Callout.Icon>
            <ExclamationTriangleIcon />
          </Callout.Icon>
          <Callout.Text>
            Your client list didn't load because the connection dropped. Nothing is lost. Check your signal and try again.
          </Callout.Text>
          <Box>
            <Button variant="soft" color="red" size="2" onClick={onRetry}>
              <ReloadIcon aria-hidden /> Try again
            </Button>
          </Box>
        </Callout.Root>
      )}

      {state === "empty" && (
        // EMPTY-STATE first use: says why it's empty (new account) and gives one next step (EMPTY-STATE-01, -02, H-011).
        <Flex direction="column" align="center" gap="3" py="8">
          {/* EMPTY-STATE-03: decorative icons, hidden from screen readers, at their native size */}
          <Text as="div" color="gray" aria-hidden>
            <Flex gap="2">
              <EnvelopeClosedIcon />
              <ImageIcon />
            </Flex>
          </Text>
          <Heading as="h2" size="4" align="center">
            No clients yet
          </Heading>
          <Text size="2" color="gray" align="center">
            Your account is new, so this list is empty. Your clients are probably already in your email and your gallery
            tool. Connect them and we'll find your clients and upcoming jobs for you. You check everything before it's
            saved.
          </Text>
          <Button size="3" onClick={onStart}>
            Find my clients
          </Button>
          <Text size="1" color="gray" align="center">
            Takes about 2 minutes. We only read; we never send anything.
          </Text>
        </Flex>
      )}
    </Flex>
  );
}
