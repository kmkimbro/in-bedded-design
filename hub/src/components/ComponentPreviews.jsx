import {
  AccessibleIcon,
  AlertDialog,
  AspectRatio,
  Avatar,
  Badge,
  Blockquote,
  Box,
  Button,
  Callout,
  Card,
  Checkbox,
  CheckboxCards,
  CheckboxGroup,
  Code,
  Container,
  ContextMenu,
  DataList,
  Dialog,
  DropdownMenu,
  Em,
  Flex,
  Grid,
  Heading,
  HoverCard,
  IconButton,
  Inset,
  Kbd,
  Link,
  Popover,
  Progress,
  Quote,
  Radio,
  RadioCards,
  RadioGroup,
  ScrollArea,
  Section,
  SegmentedControl,
  Select,
  Separator,
  Skeleton,
  Slider,
  Spinner,
  Strong,
  Switch,
  Table,
  TabNav,
  Tabs,
  Text,
  TextArea,
  TextField,
  Tooltip,
  VisuallyHidden,
} from "@radix-ui/themes";
import { BookmarkIcon, CaretDownIcon, InfoCircledIcon, MagnifyingGlassIcon, StarIcon } from "@radix-ui/react-icons";

/** A gray block that stands in for content inside layout components. */
const Fill = ({ children }) => (
  <Box p="2" className="hub-fill">
    <Text size="1" color="gray" highContrast>
      {children}
    </Text>
  </Box>
);

/**
 * One small, working example of every Radix Themes component in components.json, for the CORE gallery.
 * Each uses the component as shipped, through its props. Labels inside are sample text.
 */
export const PREVIEWS = {
  AccessibleIcon: () => (
    <IconButton variant="soft" highContrast aria-label="Bookmark">
      <AccessibleIcon label="Bookmark">
        <BookmarkIcon />
      </AccessibleIcon>
    </IconButton>
  ),
  AlertDialog: () => (
    <AlertDialog.Root>
      <AlertDialog.Trigger>
        <Button variant="soft" highContrast>
          Delete project
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Content maxWidth="400px">
        <AlertDialog.Title>Delete project?</AlertDialog.Title>
        <AlertDialog.Description size="2">This is a preview. Nothing will be deleted.</AlertDialog.Description>
        <Flex gap="3" mt="4" justify="end">
          <AlertDialog.Cancel>
            <Button variant="soft" color="gray" highContrast>
              Cancel
            </Button>
          </AlertDialog.Cancel>
          <AlertDialog.Action>
            <Button variant="soft" highContrast>
              Delete
            </Button>
          </AlertDialog.Action>
        </Flex>
      </AlertDialog.Content>
    </AlertDialog.Root>
  ),
  AspectRatio: () => (
    <Box width="160px">
      <AspectRatio ratio={16 / 9}>
        <Flex height="100%" align="center" justify="center" className="hub-fill">
          <Text size="1" color="gray" highContrast>
            16 : 9
          </Text>
        </Flex>
      </AspectRatio>
    </Box>
  ),
  Avatar: () => (
    <Flex gap="2">
      <Avatar fallback="KK" variant="solid" />
      <Avatar fallback="AB" variant="soft" highContrast />
      <Avatar fallback="CD" variant="soft" color="gray" highContrast />
    </Flex>
  ),
  Badge: () => (
    <Flex gap="2" wrap="wrap" justify="center">
      <Badge variant="soft" highContrast>
        Needs you
      </Badge>
      <Badge variant="soft" color="gray" highContrast>
        Test
      </Badge>
      <Badge variant="soft" color="gray" highContrast>
        Draft
      </Badge>
    </Flex>
  ),
  Blockquote: () => <Blockquote size="2">Good design is as little design as possible.</Blockquote>,
  Box: () => <Fill>Box</Fill>,
  Button: () => (
    <Flex gap="2" wrap="wrap" justify="center">
      <Button variant="solid" highContrast>
        Solid
      </Button>
      <Button variant="soft" color="gray" highContrast>
        Soft
      </Button>
      <Button variant="ghost" color="gray" highContrast>
        Ghost
      </Button>
    </Flex>
  ),
  Callout: () => (
    <Callout.Root size="1" variant="soft" highContrast>
      <Callout.Icon>
        <InfoCircledIcon />
      </Callout.Icon>
      <Callout.Text>One more test session to go.</Callout.Text>
    </Callout.Root>
  ),
  Card: () => (
    <Card size="1" variant="ghost">
      <Text as="div" size="2" weight="bold">
        Card title
      </Text>
      <Text as="div" size="1" color="gray">
        Supporting text
      </Text>
    </Card>
  ),
  Checkbox: () => (
    <Text as="label" size="2">
      <Flex gap="2" align="center">
        <Checkbox variant="soft" defaultChecked highContrast /> Remember me
      </Flex>
    </Text>
  ),
  CheckboxCards: () => (
    <CheckboxCards.Root defaultValue={["a"]} columns="2" size="1" highContrast>
      <CheckboxCards.Item value="a">Email</CheckboxCards.Item>
      <CheckboxCards.Item value="b">Slack</CheckboxCards.Item>
    </CheckboxCards.Root>
  ),
  CheckboxGroup: () => (
    <CheckboxGroup.Root variant="soft" defaultValue={["1"]} size="2" highContrast>
      <CheckboxGroup.Item value="1">Discovery</CheckboxGroup.Item>
      <CheckboxGroup.Item value="2">Exploration</CheckboxGroup.Item>
    </CheckboxGroup.Root>
  ),
  Code: () => (
    <Text size="2">
      Run <Code highContrast>npm run dev</Code>
    </Text>
  ),
  Container: () => (
    <Box width="100%">
      <Container size="1">
        <Fill>Container, centered with a max width</Fill>
      </Container>
    </Box>
  ),
  ContextMenu: () => (
    <ContextMenu.Root>
      <ContextMenu.Trigger>
        <Flex p="4" align="center" justify="center" className="hub-fill hub-dashed">
          <Text size="1" color="gray" highContrast>
            Right-click here
          </Text>
        </Flex>
      </ContextMenu.Trigger>
      <ContextMenu.Content size="1">
        <ContextMenu.Item>Open</ContextMenu.Item>
        <ContextMenu.Item>Duplicate</ContextMenu.Item>
        <ContextMenu.Separator />
        <ContextMenu.Item>Archive</ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Root>
  ),
  DataList: () => (
    <DataList.Root size="1">
      <DataList.Item>
        <DataList.Label minWidth="60px">Phase</DataList.Label>
        <DataList.Value>Test</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label minWidth="60px">Ticket</DataList.Label>
        <DataList.Value>DES-142</DataList.Value>
      </DataList.Item>
    </DataList.Root>
  ),
  Dialog: () => (
    <Dialog.Root>
      <Dialog.Trigger>
        <Button variant="soft" highContrast>
          Edit profile
        </Button>
      </Dialog.Trigger>
      <Dialog.Content maxWidth="420px">
        <Dialog.Title>Edit profile</Dialog.Title>
        <Dialog.Description size="2" mb="3">
          This is a preview dialog.
        </Dialog.Description>
        <TextField.Root variant="soft" color="gray" defaultValue="Kellee" aria-label="Name" />
        <Flex gap="3" mt="4" justify="end">
          <Dialog.Close>
            <Button variant="soft" color="gray" highContrast>
              Close
            </Button>
          </Dialog.Close>
        </Flex>
      </Dialog.Content>
    </Dialog.Root>
  ),
  DropdownMenu: () => (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        <Button variant="soft" color="gray" highContrast>
          Options <CaretDownIcon />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content size="1">
        <DropdownMenu.Item shortcut="⌘ E">Edit</DropdownMenu.Item>
        <DropdownMenu.Item shortcut="⌘ D">Duplicate</DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item>Archive</DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  ),
  Em: () => (
    <Text size="2">
      Make it <Em>feel</Em> right
    </Text>
  ),
  Flex: () => (
    <Flex gap="2">
      <Fill>1</Fill>
      <Fill>2</Fill>
      <Fill>3</Fill>
    </Flex>
  ),
  Grid: () => (
    <Grid columns="3" gap="2" width="160px">
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <Fill key={n}>{n}</Fill>
      ))}
    </Grid>
  ),
  Heading: () => <Heading size="5">The quick brown fox</Heading>,
  HoverCard: () => (
    <Text size="2">
      Made by{" "}
      <HoverCard.Root>
        <HoverCard.Trigger>
          <Link href="#" onClick={(e) => e.preventDefault()}>
            @radix
          </Link>
        </HoverCard.Trigger>
        <HoverCard.Content size="1" maxWidth="260px">
          <Flex gap="3">
            <Avatar fallback="R" size="2" />
            <Text as="div" size="1">
              <Strong>Radix</Strong> builds open-source components for the web.
            </Text>
          </Flex>
        </HoverCard.Content>
      </HoverCard.Root>
    </Text>
  ),
  IconButton: () => (
    <Flex gap="2">
      <IconButton variant="soft" highContrast aria-label="Star">
        <StarIcon />
      </IconButton>
      <IconButton variant="soft" color="gray" highContrast aria-label="Search">
        <MagnifyingGlassIcon />
      </IconButton>
      <IconButton variant="ghost" color="gray" highContrast aria-label="Bookmark">
        <BookmarkIcon />
      </IconButton>
    </Flex>
  ),
  Inset: () => (
    <Box width="160px">
      <Card size="1" variant="ghost">
        <Inset side="top" pb="current">
          <Box height="48px" className="hub-fill" />
        </Inset>
        <Text size="1">Content flush to the edge</Text>
      </Card>
    </Box>
  ),
  Kbd: () => (
    <Text size="2">
      Press <Kbd>⌘ K</Kbd> to search
    </Text>
  ),
  Link: () => (
    <Text size="2">
      Read the <Link href="https://www.radix-ui.com/themes/docs">Radix docs</Link>
    </Text>
  ),
  Popover: () => (
    <Popover.Root>
      <Popover.Trigger>
        <Button variant="soft" color="gray" highContrast>
          Add comment
        </Button>
      </Popover.Trigger>
      <Popover.Content size="1" width="260px">
        <TextArea variant="soft" color="gray" placeholder="Write a comment…" aria-label="Comment" />
      </Popover.Content>
    </Popover.Root>
  ),
  Progress: () => (
    <Box width="180px">
      <Progress value={60} aria-label="60 percent" />
    </Box>
  ),
  Quote: () => (
    <Text size="2">
      She said <Quote>ship it</Quote> and left.
    </Text>
  ),
  Radio: () => (
    <Flex gap="3">
      <Text as="label" size="2">
        <Flex gap="2" align="center">
          <Radio variant="soft" name="preview-radio" value="1" defaultChecked highContrast /> Grid
        </Flex>
      </Text>
      <Text as="label" size="2">
        <Flex gap="2" align="center">
          <Radio variant="soft" name="preview-radio" value="2" highContrast /> Board
        </Flex>
      </Text>
    </Flex>
  ),
  RadioCards: () => (
    <RadioCards.Root defaultValue="1" columns="2" size="1" highContrast>
      <RadioCards.Item value="1">Monthly</RadioCards.Item>
      <RadioCards.Item value="2">Yearly</RadioCards.Item>
    </RadioCards.Root>
  ),
  RadioGroup: () => (
    <RadioGroup.Root variant="soft" defaultValue="1" size="2" highContrast aria-label="Density">
      <RadioGroup.Item value="1">Comfortable</RadioGroup.Item>
      <RadioGroup.Item value="2">Compact</RadioGroup.Item>
    </RadioGroup.Root>
  ),
  ScrollArea: () => (
    <Box height="72px" width="180px">
      <ScrollArea type="always" scrollbars="vertical">
        <Box pr="3">
          <Text as="p" size="1">
            A scroll area with a custom scrollbar. This text runs longer than its box so there is something to scroll through, line after line, until it ends
            here.
          </Text>
        </Box>
      </ScrollArea>
    </Box>
  ),
  Section: () => (
    <Box width="100%">
      <Section size="1" className="hub-fill">
        <Text as="div" size="1" color="gray" highContrast align="center">
          Section, vertical spacing
        </Text>
      </Section>
    </Box>
  ),
  SegmentedControl: () => (
    <SegmentedControl.Root defaultValue="board" size="1">
      <SegmentedControl.Item value="board">Board</SegmentedControl.Item>
      <SegmentedControl.Item value="grid">Grid</SegmentedControl.Item>
      <SegmentedControl.Item value="list">List</SegmentedControl.Item>
    </SegmentedControl.Root>
  ),
  Select: () => (
    <Select.Root defaultValue="test">
      <Select.Trigger variant="soft" color="gray" aria-label="Phase" />
      <Select.Content>
        <Select.Item value="discovery">Discovery</Select.Item>
        <Select.Item value="test">Test</Select.Item>
        <Select.Item value="delivery">Delivery</Select.Item>
      </Select.Content>
    </Select.Root>
  ),
  Separator: () => (
    <Flex align="center" gap="3">
      <Text size="2">Prototypes</Text>
      <Separator orientation="vertical" />
      <Text size="2">Work</Text>
      <Separator orientation="vertical" />
      <Text size="2">Tools</Text>
    </Flex>
  ),
  Skeleton: () => (
    <Flex direction="column" gap="2" width="180px">
      <Skeleton height="12px" width="70%" />
      <Skeleton height="12px" />
      <Skeleton height="12px" width="85%" />
    </Flex>
  ),
  Slider: () => (
    <Box width="180px">
      <Slider variant="soft" defaultValue={[40]} aria-label="Volume" />
    </Box>
  ),
  Spinner: () => (
    <Flex gap="3" align="center">
      <Spinner />
      <Text size="2" color="gray">
        Loading…
      </Text>
    </Flex>
  ),
  Strong: () => (
    <Text size="2">
      This is <Strong>important</Strong>
    </Text>
  ),
  Switch: () => (
    <Flex direction="column" gap="2">
      <Text as="label" size="2">
        <Flex gap="2" align="center">
          <Switch variant="soft" defaultChecked highContrast /> Notifications
        </Flex>
      </Text>
      <Text as="label" size="2">
        <Flex gap="2" align="center">
          <Switch variant="soft" highContrast /> Weekly digest
        </Flex>
      </Text>
    </Flex>
  ),
  Table: () => (
    <Table.Root size="1" variant="ghost">
      <Table.Header>
        <Table.Row>
          <Table.ColumnHeaderCell>Name</Table.ColumnHeaderCell>
          <Table.ColumnHeaderCell>Phase</Table.ColumnHeaderCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Row>
          <Table.RowHeaderCell>Bulk edit</Table.RowHeaderCell>
          <Table.Cell>Test</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table.Root>
  ),
  TabNav: () => (
    <TabNav.Root size="1">
      <TabNav.Link href="#" active onClick={(e) => e.preventDefault()}>
        Overview
      </TabNav.Link>
      <TabNav.Link href="#" onClick={(e) => e.preventDefault()}>
        Work
      </TabNav.Link>
      <TabNav.Link href="#" onClick={(e) => e.preventDefault()}>
        Tools
      </TabNav.Link>
    </TabNav.Root>
  ),
  Tabs: () => (
    <Tabs.Root defaultValue="a">
      <Tabs.List size="1">
        <Tabs.Trigger value="a">Account</Tabs.Trigger>
        <Tabs.Trigger value="b">Billing</Tabs.Trigger>
      </Tabs.List>
      <Box pt="2">
        <Tabs.Content value="a">
          <Text size="1">Account settings</Text>
        </Tabs.Content>
        <Tabs.Content value="b">
          <Text size="1">Billing settings</Text>
        </Tabs.Content>
      </Box>
    </Tabs.Root>
  ),
  Text: () => (
    <Flex direction="column" align="center">
      <Text size="3" weight="bold">
        Bold text
      </Text>
      <Text size="2">Regular text</Text>
      <Text size="1" color="gray">
        Muted caption
      </Text>
    </Flex>
  ),
  TextArea: () => (
    <Box width="200px">
      <TextArea variant="soft" color="gray" placeholder="Leave a note…" aria-label="Note" />
    </Box>
  ),
  TextField: () => (
    <TextField.Root variant="soft" color="gray" placeholder="Search…" aria-label="Search">
      <TextField.Slot>
        <MagnifyingGlassIcon />
      </TextField.Slot>
    </TextField.Root>
  ),
  Theme: () => (
    <Flex direction="column" gap="2" align="center">
      <Flex gap="1" aria-hidden>
        {[3, 5, 7, 9, 11].map((s) => (
          <Box key={`a${s}`} className="hub-swatch" data-scale="accent" data-step={s} />
        ))}
      </Flex>
      <Flex gap="1" aria-hidden>
        {[3, 5, 7, 9, 11].map((s) => (
          <Box key={`g${s}`} className="hub-swatch" data-scale="gray" data-step={s} />
        ))}
      </Flex>
      <Text size="1" color="gray">
        Accent and gray, set once on the root
      </Text>
    </Flex>
  ),
  Tooltip: () => (
    <Tooltip content="Copy to clipboard">
      <Button variant="soft" color="gray" highContrast>
        Hover me
      </Button>
    </Tooltip>
  ),
  VisuallyHidden: () => (
    <Text size="1" color="gray" align="center">
      Hidden from sight, read by screen readers
      <VisuallyHidden>This text is only for screen readers.</VisuallyHidden>
    </Text>
  ),
};
