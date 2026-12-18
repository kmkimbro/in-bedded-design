import { useState } from "react";
import { Badge, Box, Button, Callout, Card, Flex, Grid, Heading, RadioCards, Select, Text } from "@radix-ui/themes";
import { ArrowRightIcon, ExclamationTriangleIcon } from "@radix-ui/react-icons";
import { FIELDS, fieldLabel, plural } from "./data.js";
import { FlowHeader, NotInSystem, Page } from "./parts.jsx";

/**
 * Step 2: column matching (states.md rows 14-16). NOT IN SYSTEM, candidate organism "Column matcher".
 * Each column from the file shows its heading and real sample values (H-013), the field it was matched to
 * (pre-filled, editable: H-009), and a status in words, not colour alone.
 * Unmatched columns say "won't be imported" so nothing is guessed silently (row 15).
 * No name column → Continue is disabled and the reason sits right next to it (row 16, H-004).
 */
export function Match({ columns, rows, tabs, tab, tabCounts, onTabChange, mapping, onChange, onContinue, onBack, fileName, rowCount }) {
  // Phone: "Matched for you" starts collapsed behind a count, so the columns that need a look lead (critique B note 1).
  const [showSure, setShowSure] = useState(false);
  const used = Object.values(mapping);
  const matched = columns.filter((c) => mapping[c.id] !== "skip").length;
  // A name can come from one column, or from first and last name columns joined.
  const hasName = used.includes("name") || used.includes("first") || used.includes("last");
  const joined = used.includes("first") && used.includes("last");
  const dupes = (field) => field !== "skip" && used.filter((v) => v === field).length > 1;
  const sure = columns.filter((c) => c.confidence === "sure");

  const sample = (key) =>
    [...new Set(rows.map((r) => r[key]).filter(Boolean))]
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
            <Text size="1" color="gray">
              Saved as you go. If you leave, you can pick up where you left off.
            </Text>
          </Flex>

          {tabs && (
            // Messy sheet: the file has more than one tab. Show each with what's on it (H-013) and pick the likely one (H-009).
            <Flex direction="column" gap="2">
              <Heading as="h3" size="2" color="gray" id="b-tab-q">
                Your file has {tabs.length} tabs. Which has your clients?
              </Heading>
              <RadioCards.Root value={tab} onValueChange={onTabChange} columns={{ initial: "1", sm: "3" }} gap="2" aria-labelledby="b-tab-q">
                {[...tabs, { value: "both", hint: "Everything, as one list" }].map((t) => (
                  <RadioCards.Item key={t.value} value={t.value}>
                    <Flex direction="column" width="100%" gap="1">
                      <Text weight="bold">{t.value === "both" ? "Both tabs" : t.value}</Text>
                      <Text size="2" color="gray">
                        {plural(tabCounts[t.value], "row")}. {t.hint}
                      </Text>
                    </Flex>
                  </RadioCards.Item>
                ))}
              </RadioCards.Root>
              <Text size="1" color="gray">
                Changing the tab starts the rows again. Your column matches stay.
              </Text>
            </Flex>
          )}

          {[
            ["Check these", columns.filter((c) => c.confidence !== "sure")],
            ["Matched for you", columns.filter((c) => c.confidence === "sure")],
          ].map(([groupTitle, group]) => (
          <Flex key={groupTitle} direction="column" gap="2">
          <Heading as="h3" size="2" color="gray">
            {groupTitle} ({group.length})
          </Heading>
          {groupTitle === "Matched for you" && !showSure && (
            // Phone only: a count and the column names instead of every card.
            <Box display={{ initial: "block", sm: "none" }} className="b-narrow-block">
              <Card>
                <Flex direction="column" gap="2" align="start">
                  <Text size="2">
                    {sure.map((c) => c.header).join(", ")}: matched for sure.
                  </Text>
                  <Button variant="soft" color="gray" size="2" onClick={() => setShowSure(true)} aria-expanded={false}>
                    Show {plural(group.length, "column")}
                  </Button>
                </Flex>
              </Card>
            </Box>
          )}
          <Grid
            columns={{ initial: "1", sm: "2" }}
            gap="3"
            display={groupTitle === "Matched for you" && !showSure ? { initial: "none", sm: "grid" } : "grid"}
            className={groupTitle === "Matched for you" && !showSure ? "b-wide-only" : undefined}
          >
            {group.map((c) => {
              const field = mapping[c.id];
              const changed = field !== c.guess;
              const status =
                (field === "first" || field === "last") && !dupes(field)
                  ? joined
                    ? { color: changed ? "green" : "amber", text: changed ? "Joined into Client name by you" : "Joined into Client name, check it" }
                    : { color: "amber", text: `Needs a ${field === "first" ? "last" : "first"} name column too` }
                  : field === "skip"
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
                    {c.hint && (
                      <Text size="2">{c.hint(rows)}</Text>
                    )}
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
