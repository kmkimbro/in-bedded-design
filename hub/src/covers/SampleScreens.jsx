import {
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  Checkbox,
  Flex,
  Heading,
  IconButton,
  Progress,
  RadioCards,
  Separator,
  Switch,
  Table,
  Text,
  TextField,
} from "@radix-ui/themes";
import {
  CheckCircledIcon,
  CircleIcon,
  Cross2Icon,
  DotsHorizontalIcon,
  DownloadIcon,
  FileTextIcon,
  MagnifyingGlassIcon,
  MixerHorizontalIcon,
  Pencil1Icon,
  PlusIcon,
  StarFilledIcon,
  TableIcon,
} from "@radix-ui/react-icons";

/*
 * Cover screens for the sample prototypes: small product screens built from the real Radix components,
 * captured to cover.jpg by scripts/capture-covers.mjs. Sample content only.
 * Real projects get their cover from their running prototype instead.
 */

const INVOICES = [
  ["INV-2041", "Northwind Co.", "$4,200.00", "Overdue"],
  ["INV-2042", "Acme Studio", "$1,180.00", "Sent"],
  ["INV-2043", "Lumen Labs", "$920.00", "Sent"],
  ["INV-2044", "Harbor & Pine", "$7,560.00", "Draft"],
  ["INV-2045", "Fieldwork", "$2,310.00", "Paid"],
];

export function BulkEdit() {
  return (
    <Flex direction="column" gap="3">
      <Flex align="center" justify="between">
        <Heading size="5">Invoices</Heading>
        <Button size="1" variant="soft" highContrast>
          <PlusIcon /> New invoice
        </Button>
      </Flex>
      <Flex align="center" gap="2" p="2" className="hub-cover-bar">
        <Text size="2" weight="bold">
          3 selected
        </Text>
        <Separator orientation="vertical" />
        <Button size="1" variant="ghost" color="gray" highContrast>
          <Pencil1Icon /> Edit fields
        </Button>
        <Button size="1" variant="ghost" color="gray" highContrast>
          Change status
        </Button>
        <Box flexGrow="1" />
        <IconButton size="1" variant="ghost" color="gray" highContrast aria-label="Clear selection">
          <Cross2Icon />
        </IconButton>
      </Flex>
      <Table.Root size="1" variant="surface">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeaderCell width="28px">
              <Checkbox size="1" checked="indeterminate" />
            </Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Invoice</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Client</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell justify="end">Amount</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Status</Table.ColumnHeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {INVOICES.map(([id, client, amount, status], i) => (
            <Table.Row key={id}>
              <Table.Cell>
                <Checkbox size="1" defaultChecked={i < 3} />
              </Table.Cell>
              <Table.RowHeaderCell>{id}</Table.RowHeaderCell>
              <Table.Cell>{client}</Table.Cell>
              <Table.Cell justify="end">{amount}</Table.Cell>
              <Table.Cell>
                <Badge size="1" variant="soft" color={status === "Overdue" ? undefined : "gray"} highContrast>
                  {status}
                </Badge>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Flex>
  );
}

const STEPS = [
  ["Create your workspace", true],
  ["Invite your teammates", true],
  ["Connect your bank", false],
  ["Send your first invoice", false],
];

function Onboarding() {
  return (
    <Card size="3">
      <Flex direction="column" gap="4">
        <Flex align="center" gap="3">
          <Avatar size="3" variant="soft" highContrast fallback={<StarFilledIcon />} />
          <Box>
            <Heading size="4">Get set up</Heading>
            <Text size="2" color="gray">
              2 of 4 done
            </Text>
          </Box>
        </Flex>
        <Progress value={50} aria-label="Setup progress" />
        <Flex direction="column" gap="3">
          {STEPS.map(([label, done]) => (
            <Flex key={label} align="center" gap="3">
              <Text color={done ? undefined : "gray"} aria-hidden>
                {done ? <CheckCircledIcon /> : <CircleIcon />}
              </Text>
              <Text size="2" weight={done ? "regular" : "medium"} color={done ? "gray" : undefined}>
                {label}
              </Text>
              <Box flexGrow="1" />
              {!done && (
                <Button size="1" variant="soft" color="gray" highContrast>
                  Start
                </Button>
              )}
            </Flex>
          ))}
        </Flex>
      </Flex>
    </Card>
  );
}

function Export() {
  return (
    <Card size="3">
      <Flex direction="column" gap="4">
        <Flex align="center" justify="between">
          <Heading size="4">Export 128 invoices</Heading>
          <IconButton size="1" variant="ghost" color="gray" highContrast aria-label="Close">
            <Cross2Icon />
          </IconButton>
        </Flex>
        <Text size="2" color="gray">
          Pick a format. We will email you when the file is ready.
        </Text>
        <RadioCards.Root defaultValue="csv" columns="3" size="1">
          <RadioCards.Item value="csv">
            <Flex direction="column" align="center" gap="1">
              <TableIcon />
              <Text size="2">CSV</Text>
            </Flex>
          </RadioCards.Item>
          <RadioCards.Item value="xlsx">
            <Flex direction="column" align="center" gap="1">
              <TableIcon />
              <Text size="2">Excel</Text>
            </Flex>
          </RadioCards.Item>
          <RadioCards.Item value="pdf">
            <Flex direction="column" align="center" gap="1">
              <FileTextIcon />
              <Text size="2">PDF</Text>
            </Flex>
          </RadioCards.Item>
        </RadioCards.Root>
        <Text as="label" size="2">
          <Flex gap="2" align="center">
            <Checkbox defaultChecked /> Include line items
          </Flex>
        </Text>
        <Flex gap="3" justify="end">
          <Button variant="soft" color="gray" highContrast>
            Cancel
          </Button>
          <Button variant="soft" highContrast>
            <DownloadIcon /> Export
          </Button>
        </Flex>
      </Flex>
    </Card>
  );
}

const ROLES = ["Admin", "Editor", "Viewer"];
const PERMS = [
  ["Send invoices", [true, true, false]],
  ["Edit clients", [true, true, false]],
  ["See reports", [true, true, true]],
  ["Manage billing", [true, false, false]],
  ["Invite people", [true, false, false]],
];

function Permissions() {
  return (
    <Flex direction="column" gap="3">
      <Flex align="center" justify="between">
        <Box>
          <Heading size="5">Roles</Heading>
          <Text size="2" color="gray">
            What each role can do
          </Text>
        </Box>
        <Flex gap="1">
          {["MK", "JP", "AL"].map((n) => (
            <Avatar key={n} size="2" radius="full" variant="soft" color="gray" highContrast fallback={n} />
          ))}
        </Flex>
      </Flex>
      <Table.Root size="1" variant="surface">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeaderCell>Permission</Table.ColumnHeaderCell>
            {ROLES.map((r) => (
              <Table.ColumnHeaderCell key={r} justify="center">
                {r}
              </Table.ColumnHeaderCell>
            ))}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {PERMS.map(([label, on]) => (
            <Table.Row key={label} align="center">
              <Table.RowHeaderCell>{label}</Table.RowHeaderCell>
              {on.map((v, i) => (
                <Table.Cell key={i} justify="center">
                  <Switch size="1" defaultChecked={v} />
                </Table.Cell>
              ))}
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Flex>
  );
}

const VIEWS = [
  ["Overdue this month", "12"],
  ["Big clients", "8"],
  ["Drafts I own", "5"],
  ["Paid last quarter", "64"],
];

function SavedFilters() {
  return (
    <Flex direction="column" gap="3">
      <Flex gap="2">
        <Box flexGrow="1">
          <TextField.Root size="2" placeholder="Search invoices" aria-label="Search invoices">
            <TextField.Slot>
              <MagnifyingGlassIcon />
            </TextField.Slot>
          </TextField.Root>
        </Box>
        <Button variant="soft" color="gray" highContrast>
          <MixerHorizontalIcon /> Filters
        </Button>
      </Flex>
      <Flex gap="2" wrap="wrap">
        {["Status: Overdue", "Amount > $1,000", "Owner: me"].map((c) => (
          <Badge key={c} size="2" variant="soft" highContrast>
            {c} <Cross2Icon />
          </Badge>
        ))}
      </Flex>
      <Card size="2">
        <Flex direction="column" gap="3">
          <Flex align="center" justify="between">
            <Text size="2" weight="bold">
              Saved views
            </Text>
            <Button size="1" variant="ghost" highContrast>
              <PlusIcon /> Save current
            </Button>
          </Flex>
          {VIEWS.map(([name, n], i) => (
            <Flex key={name} align="center" gap="3">
              <Text color={i === 0 ? undefined : "gray"} aria-hidden>
                <StarFilledIcon />
              </Text>
              <Text size="2" weight={i === 0 ? "medium" : "regular"}>
                {name}
              </Text>
              <Box flexGrow="1" />
              <Badge size="1" variant="soft" color="gray" highContrast radius="full">
                {n}
              </Badge>
              <IconButton size="1" variant="ghost" color="gray" highContrast aria-label="More">
                <DotsHorizontalIcon />
              </IconButton>
            </Flex>
          ))}
        </Flex>
      </Card>
    </Flex>
  );
}

const SCREENS = {
  "2026-12-10-bulk-edit-invoices": BulkEdit,
  "2026-12-15-onboarding-checklist": Onboarding,
  "2026-12-12-invoice-export": Export,
  "2026-12-02-team-permissions": Permissions,
  "2026-11-24-saved-filters": SavedFilters,
};

/** Rendered at #/cover/<slug>: one screen, 520px wide, on the page background. */
export function CoverScreen({ slug }) {
  const Screen = SCREENS[slug];
  if (!Screen) return null;
  return (
    <Box id="cover" width="520px" p="5" className="hub-cover-screen">
      <Screen />
    </Box>
  );
}
