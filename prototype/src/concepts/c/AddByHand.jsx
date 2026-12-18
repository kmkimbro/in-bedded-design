import { useMemo, useState } from "react";
import { Badge, Box, Button, Callout, Card, Flex, Heading, Separator, Text, TextArea } from "@radix-ui/themes";
import { ArrowLeftIcon, ExclamationTriangleIcon, InfoCircledIcon } from "@radix-ui/react-icons";

/**
 * Critique C-2: declining inbox access is a real path, not a dead end. "Add clients without connecting" leads here:
 * paste or type people, one per line, from notes, contacts or a spreadsheet, check what we read, then add them.
 * Composed from Radix (Heading, Text, TextArea, Card, Button, Callout). No organism covers a paste-in list; closest
 * is BULK-ACTION-TABLE's review step, kept much lighter. Candidate organism: "Quick paste list".
 * Rules: H-005 visible label, H-013 what we read is shown before adding, H-004 unreadable lines named with the fix,
 * H-010 one primary, H-012 the text stays if you go back and return in the same visit.
 */

const EMAIL = /[^\s,;<>]+@[^\s,;<>]+\.[^\s,;<>]+/;

// One person per line: "Name, email" or "Name <email>" or "Name" or "email". Phone numbers are kept as a note.
export function parseLines(text) {
  const people = [];
  const problems = [];
  text.split("\n").forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    const email = line.match(EMAIL)?.[0] ?? "";
    const name = line
      .replace(email, "")
      .replace(/[<>\t,;]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!name && !email) problems.push({ line: i + 1, text: line });
    else if (!name) problems.push({ line: i + 1, text: line, why: "has an email but no name" });
    else people.push({ name, email });
  });
  return { people, problems };
}

const EXAMPLE = `Hannah Lee, hannah.lee@example.com
Alvarez family <marisol.alvarez@example.com>
Grace O'Neill
priya.nair@example.com
Rosa Delgado	rosa.delgado@example.com`;

export function AddByHand({ text, setText, onAdd, onBack }) {
  const [tried, setTried] = useState(false);
  const { people, problems } = useMemo(() => parseLines(text), [text]);
  const empty = people.length === 0;

  return (
    <Flex direction="column" gap="5">
      <Box>
        <Button variant="ghost" color="gray" size="2" onClick={onBack}>
          <ArrowLeftIcon aria-hidden /> Back
        </Button>
      </Box>

      <Flex direction="column" gap="2">
        <Heading as="h1" size="6">
          Add clients without connecting
        </Heading>
        <Text size="2" color="gray">
          No access to your email needed. Paste names from your notes, contacts or a spreadsheet, or type them. One
          person per line. An email is optional.
        </Text>
      </Flex>

      <Flex direction="column" gap="2">
        <Text as="label" htmlFor="c-paste" size="2" weight="medium">
          Your clients
        </Text>
        <Text id="c-paste-hint" size="1" color="gray">
          For example: Hannah Lee, hannah.lee@example.com
        </Text>
        <TextArea
          id="c-paste"
          size="3"
          rows={7}
          resize="vertical"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-describedby={tried && empty ? "c-paste-hint c-paste-error" : "c-paste-hint"}
          aria-invalid={tried && empty}
        />
        {tried && empty && (
          <Text id="c-paste-error" size="2" color="red" role="alert">
            Add at least one name, one per line.
          </Text>
        )}
        <Flex align="center" gap="2" wrap="wrap">
          <Badge color="gray" variant="outline">
            Prototype only
          </Badge>
          <Button size="1" variant="ghost" color="gray" onClick={() => setText(EXAMPLE)}>
            Fill with an example list
          </Button>
        </Flex>
      </Flex>

      {/* What we read, before anything is added (H-013). */}
      {(people.length > 0 || problems.length > 0) && (
        <Flex direction="column" gap="2" role="status">
          <Heading as="h2" size="3">
            We'll add {people.length} {people.length === 1 ? "client" : "clients"}
          </Heading>
          {people.length > 0 && (
            <Card>
              <Flex direction="column" gap="2">
                {people.map((p, i) => (
                  <Box key={`${p.name}-${i}`}>
                    {i > 0 && <Separator size="4" mb="2" />}
                    <Text as="p" size="2" weight="medium">
                      {p.name}
                    </Text>
                    <Text as="p" size="1" color="gray" className="concept-c-break">
                      {p.email || "No email yet. You can add it later."}
                    </Text>
                  </Box>
                ))}
              </Flex>
            </Card>
          )}
          {problems.length > 0 && (
            <Callout.Root color="amber" size="1">
              <Callout.Icon>
                <ExclamationTriangleIcon />
              </Callout.Icon>
              <Callout.Text>
                {problems.length === 1 ? "1 line" : `${problems.length} lines`} won't be added:{" "}
                {problems.map((p) => `line ${p.line} ${p.why ?? "has no name"}`).join("; ")}. Add a name before the
                email to include {problems.length === 1 ? "it" : "them"}.
              </Callout.Text>
            </Callout.Root>
          )}
        </Flex>
      )}

      <Separator size="4" />

      <Flex direction="column" gap="2">
        <Button
          size="3"
          onClick={() => {
            setTried(true);
            if (!empty) onAdd(people);
          }}
        >
          {empty ? "Add clients" : `Add ${people.length} ${people.length === 1 ? "client" : "clients"}`}
        </Button>
        <Flex gap="2" align="start">
          <Text as="div" color="gray" aria-hidden>
            <InfoCircledIcon />
          </Text>
          <Text size="1" color="gray">
            You can connect your email or gallery tool later to find more. Nothing is read until you choose to.
          </Text>
        </Flex>
      </Flex>
    </Flex>
  );
}
