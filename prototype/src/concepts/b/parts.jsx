import { Badge, Box, Container, Flex, Heading, IconButton, Separator, Text } from "@radix-ui/themes";
import { ArrowLeftIcon } from "@radix-ui/react-icons";

/** Small gray label for anything that isn't in the design system yet (exploration stage rule). */
export function NotInSystem() {
  return (
    <Badge color="gray" variant="soft" size="1">
      NOT IN SYSTEM
    </Badge>
  );
}

/** App bar used on the product screens (Clients, Job). */
export function AppBar({ title, onBack, right }) {
  return (
    <Box>
    <Flex align="center" justify="between" gap="3" px="4" py="3">
      <Flex align="center" gap="2" minWidth="0">
        {onBack && (
          <IconButton variant="ghost" color="gray" size="2" aria-label="Back" onClick={onBack}>
            <ArrowLeftIcon />
          </IconButton>
        )}
        <Heading as="h1" size="4" truncate>
          {title}
        </Heading>
      </Flex>
      {right}
    </Flex>
    <Separator size="4" />
    </Box>
  );
}

/**
 * Header for the import flow. Keeps the file name and the step in view on every step (H-013),
 * so nobody has to remember which file they're importing.
 */
export function FlowHeader({ step, total = 3, stepName, file, onBack, backLabel = "Back" }) {
  return (
    <Box>
    <Flex direction="column" gap="1" px="4" py="3">
      <Flex align="center" gap="2">
        {onBack && (
          <IconButton variant="ghost" color="gray" size="2" aria-label={backLabel} onClick={onBack}>
            <ArrowLeftIcon />
          </IconButton>
        )}
        <Flex direction="column" minWidth="0">
          <Text size="1" color="gray">
            {step ? `Step ${step} of ${total} · ${stepName}` : stepName}
          </Text>
          <Heading as="h1" size="3" truncate>
            {file ? file : "Bring in your clients"}
          </Heading>
        </Flex>
      </Flex>
    </Flex>
    <Separator size="4" />
    </Box>
  );
}

/** Page body: full width on a phone, a readable column on desktop. */
export function Page({ children, size = "2" }) {
  return (
    <Container size={size} px="4" py="4">
      <Box>{children}</Box>
    </Container>
  );
}
