import { Box, Button, Callout, Flex, Heading, Progress, Text } from "@radix-ui/themes";
import { CrossCircledIcon, ReloadIcon } from "@radix-ui/react-icons";
import { plural } from "./data.js";
import { FlowHeader, Page } from "./parts.jsx";

/**
 * Import running (states.md row 22) and whole-import failure (row 25).
 * H-002: progress with a count, nothing can be pressed twice. Progress bars are exempt from H-014.
 */
export function Importing({ status, done, total, fileName, onRetry, onBack }) {
  if (status === "failed") {
    return (
      <Box>
        <FlowHeader stepName="Import stopped" file={fileName} onBack={onBack} backLabel="Back to your rows" />
        <Page>
          <Flex direction="column" gap="4" py="4">
            <Heading as="h2" size="5">
              Nothing was imported
            </Heading>
            <Callout.Root color="red" role="alert">
              <Callout.Icon>
                <CrossCircledIcon aria-hidden />
              </Callout.Icon>
              <Callout.Text>
                The connection dropped before the import finished, so we stopped and saved nothing. Your column matches, fixes and left-out
                rows are all kept. When you're back online, try again.
              </Callout.Text>
            </Callout.Root>
            <Button size="3" onClick={onRetry}>
              <ReloadIcon aria-hidden /> Try the import again
            </Button>
            <Button size="3" variant="soft" color="gray" onClick={onBack}>
              Back to your rows
            </Button>
          </Flex>
        </Page>
      </Box>
    );
  }
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <Box>
      <FlowHeader stepName="Importing" file={fileName} />
      <Page>
        <Flex direction="column" gap="3" py="8" role="status" aria-live="polite">
          <Heading as="h2" size="5">
            Bringing your clients in
          </Heading>
          <Progress value={pct} size="3" aria-label="Import progress" />
          <Text size="2">
            Imported {done} of {plural(total, "client")}
          </Text>
          <Text size="2" color="gray">
            You can leave this screen. The import carries on and we'll tell you when it's done.
          </Text>
        </Flex>
      </Page>
    </Box>
  );
}
