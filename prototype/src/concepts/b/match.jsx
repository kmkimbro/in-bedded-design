import { Badge, Box, Button, Callout, Card, Flex, Grid, Heading, Select, Text } from "@radix-ui/themes";
import { ArrowRightIcon, ExclamationTriangleIcon } from "@radix-ui/react-icons";
import { FIELDS, ROWS, fieldLabel, plural } from "./data.js";
import { FlowHeader, NotInSystem, Page } from "./parts.jsx";

/**
 * Step 2: column matching (states.md rows 14-16). NOT IN SYSTEM, candidate organism "Column matcher".
 * Each column from the file shows its heading and real sample values (H-013), the field it was matched to
 * (pre-filled, editable: H-009), and a status in words, not colour alone.
 * Unmatched columns say "won't be imported" so nothing is guessed silently (row 15).
 * No name column → Continue is disabled and the reason sits right next to it (row 16, H-004).
 */
export function Match({ columns, mapping, onChange, onContinue, onBack, fileName, rowCount }) {
  const used = Object.values(mapping);
  const matched = columns.filter((c) => mapping[c.id] !== "skip").length;
  const hasName = used.includes("name");
  const dupes = (field) => field !== "skip" && used.filter((v) => v === field).length > 1;

  const sample = (key) =>
    [...new Set(ROWS.map((r) => r[key]).filter(Boolean))]
      .slice(0, 2)
      .join(", ");

  return (
    <Box>
      <FlowHeader step={2} stepName="Match columns" file={fileName} onBack={onBack} backLabel="Back to your file" />
      <Page>
        <Flex direction="column" gap="4">
          <Flex direction="column" gap="1">
            <Flex align="center" gap="2" wrap="wrap">
              <Heading as="h2" size="5">
                Check your columns
              </Heading>
              <NotInSystem />
            </Flex>
            <Text size="2" color="gray">
              We found {plural(rowCount, "row")} and matched {matched} of {columns.length} columns. Change any that look wrong.
            </Text>
          </Flex>

          {[
            ["Check these", columns.filter((c) => c.confidence !== "sure")],
            ["Matched for you", columns.filter((c) => c.confidence === "sure")],
          ].map(([groupTitle, group]) => (
          <Flex key={groupTitle} direction="column" gap="2">
          <Heading as="h3" size="2" color="gray">
            {groupTitle} ({group.length})
          </Heading>
          <Grid columns={{ initial: "1", sm: "2" }} gap="3">
            {group.map((c) => {
              const field = mapping[c.id];
              const changed = field !== c.guess;
              const status =
                field === "skip"
                  ? { color: "gray", text: "Won't be imported" }
                  : dupes(field)
                    ? { color: "amber", text: `Two columns go to ${fieldLabel(field)}` }
                    : !changed && c.confidence === "guess"
                      ? { color: "amber", text: "Best guess, check it" }
                      : { color: "green", text: changed ? "Matched by you" : "Matched" };
              const labelId = `b-col-${c.id}`;
              return (
                <Card key={c.id}>
                  <Flex direction="column" gap="2">
                    <Flex justify="between" align="start" gap="2">
                      <Flex direction="column" minWidth="0">
                        <Text size="1" color="gray">
                          Column in your file
                        </Text>
                        <Text size="3" weight="bold" truncate>
                          {c.header}
                        </Text>
                      </Flex>
                      <Badge color={status.color} variant="soft">
                        {status.text}
                      </Badge>
                    </Flex>
                    <Text size="2" color="gray" truncate>
                      e.g. {sample(c.key) || "(empty)"}
                    </Text>
                    <Flex direction="column" gap="1">
                      <Text as="label" htmlFor={labelId} size="2" weight="medium">
                        Import as
                      </Text>
                      <Select.Root value={field} onValueChange={(v) => onChange(c.id, v)} size="3">
                        <Select.Trigger id={labelId} />
                        <Select.Content>
                          {FIELDS.map((f) => (
                            <Select.Item key={f.value} value={f.value}>
                              {f.label}
                            </Select.Item>
                          ))}
                        </Select.Content>
                      </Select.Root>
                    </Flex>
                  </Flex>
                </Card>
              );
            })}
          </Grid>
          </Flex>
          ))}

          <Flex direction="column" gap="2">
            {!hasName && (
              <Callout.Root color="red" role="alert" id="b-match-error">
                <Callout.Icon>
                  <ExclamationTriangleIcon aria-hidden />
                </Callout.Icon>
                <Callout.Text>Set one column to “Client name” to continue. Every client needs a name.</Callout.Text>
              </Callout.Root>
            )}
            <Button size="3" disabled={!hasName} onClick={onContinue} aria-describedby={!hasName ? "b-match-error" : undefined}>
              Check {plural(rowCount, "row")} <ArrowRightIcon aria-hidden />
            </Button>
          </Flex>
        </Flex>
      </Page>
    </Box>
  );
}
