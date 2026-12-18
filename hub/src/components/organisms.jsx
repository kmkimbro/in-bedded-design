// The CORE's organisms, built exactly as core/ux-library/organisms describes them.
import { useId, useRef } from "react";
import { Badge, Box, Button, DropdownMenu, Flex, Heading, IconButton, Select, Text, TextField } from "@radix-ui/themes";
import { Cross2Icon, MagnifyingGlassIcon, MixerHorizontalIcon } from "@radix-ui/react-icons";

const MAX_CHIPS = 5; // FILTER-BAR-01

/**
 * FILTER-BAR: search (left), a chip per active filter, a "Filters" menu, "Clear all"
 * with 2+ filters, and sort (right).
 *
 * options: [{ group, value, label }]   active: ["group:value", ...] in the order applied
 */
export function FilterBar({ search, onSearch, searchLabel, searchId, options, active, onActive, sort, onSort, sortOptions }) {
  const autoId = useId();
  const inputId = searchId || `search-${autoId}`;
  const sortId = `sort-${autoId}`;
  const filtersRef = useRef(null);
  // A removed chip or "Clear all" unmounts the focused button, so put focus somewhere useful (H-007).
  const focusAfterRemove = (target) => requestAnimationFrame(() => (target === "search" ? document.getElementById(inputId) : filtersRef.current)?.focus());
  const labelOf = (key) => {
    const o = options.find((x) => `${x.group}:${x.value}` === key);
    return o ? `${o.group}: ${o.label}` : key;
  };
  const toggle = (key) => onActive(active.includes(key) ? active.filter((k) => k !== key) : [...active, key]);
  const removeChip = (key) => {
    toggle(key);
    focusAfterRemove("filters");
  };
  const shown = active.slice(0, MAX_CHIPS);
  const overflow = active.length - shown.length;
  const groups = [...new Set(options.map((o) => o.group))];

  return (
    <Flex direction="column" gap="1">
      <Text as="label" size="1" color="gray" htmlFor={inputId}>
        {searchLabel}
      </Text>
      <Flex align="center" gap="2" wrap="wrap">
        <SearchInput id={inputId} value={search} onChange={onSearch} />

        {shown.map((key) => (
          <Badge key={key} size="2" variant="soft" highContrast>
            {labelOf(key)}
            <IconButton size="1" variant="ghost" highContrast aria-label={`Remove filter ${labelOf(key)}`} onClick={() => removeChip(key)}>
              <Cross2Icon />
            </IconButton>
          </Badge>
        ))}

        {options.length > 0 && (
          <DropdownMenu.Root>
            <DropdownMenu.Trigger>
              <Button variant="soft" highContrast color="gray" ref={filtersRef}>
                <MixerHorizontalIcon aria-hidden />
                {overflow > 0 ? `${overflow} more` : "Filters"}
                <DropdownMenu.TriggerIcon />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content>
              {groups.map((group, i) => (
                <DropdownMenu.Group key={group}>
                  {i > 0 && <DropdownMenu.Separator />}
                  <DropdownMenu.Label>
                    <Text size="1" color="gray" highContrast>
                      {group}
                    </Text>
                  </DropdownMenu.Label>
                  {options
                    .filter((o) => o.group === group)
                    .map((o) => {
                      const key = `${o.group}:${o.value}`;
                      return (
                        <DropdownMenu.CheckboxItem
                          key={key}
                          checked={active.includes(key)}
                          onCheckedChange={() => toggle(key)}
                          onSelect={(e) => e.preventDefault()}
                        >
                          {o.label}
                        </DropdownMenu.CheckboxItem>
                      );
                    })}
                </DropdownMenu.Group>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Root>
        )}

        {active.length >= 2 && (
          <Button
            variant="ghost"
            highContrast
            onClick={() => {
              onActive([]);
              focusAfterRemove("search");
            }}
          >
            Clear all
          </Button>
        )}

        {sortOptions && (
          <Flex ml="auto" align="center" gap="2">
            <Text as="label" size="2" color="gray" htmlFor={sortId}>
              Sort
            </Text>
            <Select.Root value={sort} onValueChange={onSort}>
              <Select.Trigger id={sortId} variant="soft" color="gray" />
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
    </Flex>
  );
}

/** The search input inside FILTER-BAR. Its visible label sits above the bar. */
function SearchInput({ id, value, onChange }) {
  return (
    <Box flexGrow="1" minWidth="220px" maxWidth="360px">
      <TextField.Root id={id} type="search" value={value} onChange={(e) => onChange(e.target.value)}>
        <TextField.Slot>
          <MagnifyingGlassIcon aria-hidden />
        </TextField.Slot>
      </TextField.Root>
    </Box>
  );
}

/**
 * A search field with a visible label that says what it searches (H-005, FILTER-BAR-04).
 */
export function SearchField({ id, label, value, onChange, maxWidth = "360px" }) {
  return (
    <Flex direction="column" gap="1" flexGrow="1" minWidth="220px" maxWidth={maxWidth}>
      <Text as="label" size="1" color="gray" htmlFor={id}>
        {label}
      </Text>
      <TextField.Root id={id} type="search" value={value} onChange={(e) => onChange(e.target.value)}>
        <TextField.Slot>
          <MagnifyingGlassIcon aria-hidden />
        </TextField.Slot>
      </TextField.Root>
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
export function EmptyState({ icon, title, why, action, level = "h3" }) {
  return (
    <Flex direction="column" align="center" gap="3" py="8">
      {icon && (
        <Text color="gray" aria-hidden>
          {icon}
        </Text>
      )}
      <Flex direction="column" align="center" gap="1">
        <Heading size="4" as={level} align="center">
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
