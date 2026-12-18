// The CORE's organisms, built exactly as core/ux-library/organisms describes them.
import { Badge, Box, Button, DropdownMenu, Flex, Heading, IconButton, Select, Text, TextField } from "@radix-ui/themes";
import { Cross2Icon, MagnifyingGlassIcon, MixerHorizontalIcon } from "@radix-ui/react-icons";

const MAX_CHIPS = 5; // FILTER-BAR-01

/**
 * FILTER-BAR: search (left), a chip per active filter, a "Filters" menu, "Clear all"
 * with 2+ filters, and sort (right).
 *
 * options: [{ group, value, label }]   active: ["group:value", ...] in the order applied
 */
export function FilterBar({ search, onSearch, searchLabel, options, active, onActive, sort, onSort, sortOptions }) {
  const labelOf = (key) => {
    const o = options.find((x) => `${x.group}:${x.value}` === key);
    return o ? `${o.group}: ${o.label}` : key;
  };
  const toggle = (key) => onActive(active.includes(key) ? active.filter((k) => k !== key) : [...active, key]);
  const shown = active.slice(0, MAX_CHIPS);
  const overflow = active.length - shown.length;
  const groups = [...new Set(options.map((o) => o.group))];

  return (
    <Flex align="center" gap="2" wrap="wrap">
      <Box flexGrow="1" minWidth="220px" maxWidth="360px">
        <TextField.Root placeholder={searchLabel} aria-label={searchLabel} value={search} onChange={(e) => onSearch(e.target.value)}>
          <TextField.Slot>
            <MagnifyingGlassIcon aria-hidden />
          </TextField.Slot>
          {search && (
            <TextField.Slot>
              <IconButton size="1" variant="ghost" color="gray" aria-label="Clear search" onClick={() => onSearch("")}>
                <Cross2Icon />
              </IconButton>
            </TextField.Slot>
          )}
        </TextField.Root>
      </Box>

      {shown.map((key) => (
        <Badge key={key} size="2" variant="soft">
          {labelOf(key)}
          <IconButton size="1" variant="ghost" aria-label={`Remove filter ${labelOf(key)}`} onClick={() => toggle(key)}>
            <Cross2Icon />
          </IconButton>
        </Badge>
      ))}

      {options.length > 0 && (
        <DropdownMenu.Root>
          <DropdownMenu.Trigger>
            <Button variant="soft" color="gray">
              <MixerHorizontalIcon aria-hidden />
              {overflow > 0 ? `${overflow} more` : "Filters"}
              <DropdownMenu.TriggerIcon />
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content>
            {groups.map((group, i) => (
              <Box key={group}>
                {i > 0 && <DropdownMenu.Separator />}
                <DropdownMenu.Label>{group}</DropdownMenu.Label>
                {options
                  .filter((o) => o.group === group)
                  .map((o) => {
                    const key = `${o.group}:${o.value}`;
                    return (
                      <DropdownMenu.CheckboxItem key={key} checked={active.includes(key)} onCheckedChange={() => toggle(key)} onSelect={(e) => e.preventDefault()}>
                        {o.label}
                      </DropdownMenu.CheckboxItem>
                    );
                  })}
              </Box>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      )}

      {active.length >= 2 && (
        <Button variant="ghost" onClick={() => onActive([])}>
          Clear all
        </Button>
      )}

      {sortOptions && (
        <Flex ml="auto" align="center" gap="2">
          <Text as="label" size="2" color="gray" htmlFor="hub-sort">
            Sort
          </Text>
          <Select.Root value={sort} onValueChange={onSort}>
            <Select.Trigger id="hub-sort" variant="soft" color="gray" />
            <Select.Content>
              {sortOptions.map((o) => (
                <Select.Item key={o.value} value={o.value}>
                  {o.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </Flex>
      )}
    </Flex>
  );
}

/** Applies FilterBar's active list: items match every group, and any value within a group. */
export function applyFilters(items, active, valuesOf) {
  const byGroup = {};
  for (const key of active) {
    const [group, ...rest] = key.split(":");
    (byGroup[group] ||= []).push(rest.join(":"));
  }
  return items.filter((item) => Object.entries(byGroup).every(([group, values]) => values.some((v) => valuesOf(item, group).includes(v))));
}

/**
 * EMPTY-STATE: says what's empty and why, with exactly one next step.
 * icon is decorative and hidden from screen readers (EMPTY-STATE-03).
 */
export function EmptyState({ icon, title, why, action }) {
  return (
    <Flex direction="column" align="center" gap="3" py="8">
      {icon && (
        <Text color="gray" aria-hidden>
          {icon}
        </Text>
      )}
      <Flex direction="column" align="center" gap="1">
        <Heading size="4" as="h3" align="center">
          {title}
        </Heading>
        <Text size="2" color="gray" align="center">
          {why}
        </Text>
      </Flex>
      {action}
    </Flex>
  );
}
