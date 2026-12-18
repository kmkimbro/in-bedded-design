import { useState } from "react";
import { Avatar, Box, Button, Callout, Card, Flex, Heading, Select, Spinner, Tabs, Text, TextArea } from "@radix-ui/themes";
import { CheckIcon, Cross2Icon, ExclamationTriangleIcon, FileIcon, InfoCircledIcon, UploadIcon } from "@radix-ui/react-icons";
import { FlowHeader, NotInSystem, Page } from "./parts.jsx";

const TOOLS = ["HoneyBook", "17hats", "Dubsado", "Studio Ninja", "Another app"];

/**
 * Step 1: add a file (states.md rows 9-13 for a spreadsheet, rows 32-34 for another tool's export).
 * A "Choose file" button always exists, so a phone (no drag and drop) works the same as a desktop (H-001).
 * In the prototype, choosing a file pretends to pick the mock file; no real file is read.
 */
export function Upload({ source, status, fileName, tool, onToolChange, onChooseFile, onPaste, onCancel, onBack }) {
  const [dragging, setDragging] = useState(false);
  const [pasted, setPasted] = useState("");
  const [pasteError, setPasteError] = useState("");
  const isExport = source === "export";

  const submitPaste = () => {
    if (pasted.trim().split("\n").length < 2) {
      setPasteError("Paste at least two lines: the heading row and one client.");
      return;
    }
    setPasteError("");
    onPaste(pasted);
  };

  if (status === "reading") {
    // H-002: progress shows at once, with the file name and a way out.
    return (
      <Box>
        <FlowHeader step={1} stepName="Add your file" file={fileName} />
        <Page>
          <Flex direction="column" align="center" gap="3" py="8" role="status">
            <Spinner size="3" />
            <Text size="3" weight="medium" align="center">
              Reading {fileName}…
            </Text>
            <Text size="2" color="gray" align="center">
              Finding your columns and rows. This usually takes a few seconds.
            </Text>
            <Button variant="soft" color="gray" size="3" onClick={onCancel}>
              Cancel
            </Button>
          </Flex>
        </Page>
      </Box>
    );
  }

  if (status === "empty") {
    // EMPTY-STATE in the import: the file opened but has no rows (states.md row 13).
    return (
      <Box>
        <FlowHeader step={1} stepName="Add your file" file={fileName} onBack={onBack} />
        <Page>
          <Flex direction="column" align="center" gap="3" py="8">
            <Avatar aria-hidden size="5" variant="soft" color="gray" fallback={<FileIcon />} />
            <Heading as="h2" size="4" align="center">
              This file has no clients in it
            </Heading>
            <Text size="2" color="gray" align="center">
              {fileName} only has a heading row. If your clients are on another tab, save that tab as its own file and choose it.
            </Text>
            <Button size="3" onClick={onChooseFile}>
              Choose another file
            </Button>
          </Flex>
        </Page>
      </Box>
    );
  }

  const fileCard = (
    // NOT IN SYSTEM: drop area. A Card holding the file picker, with a drop target on desktop.
    <Card
      size="3"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        onChooseFile();
      }}
    >
      <Flex direction="column" align="center" gap="3" py="4">
        <Flex align="center" gap="2">
          <Text size="1" color="gray">
            Drop area
          </Text>
          <NotInSystem />
        </Flex>
        <Avatar aria-hidden size="4" variant="soft" color={dragging ? undefined : "gray"} fallback={<UploadIcon />} />
        <Text size="3" weight="medium" align="center">
          {dragging ? "Let go to add it" : isExport ? "Add your export file" : "Add your spreadsheet"}
        </Text>
        <Text size="2" color="gray" align="center">
          {isExport ? "A .csv file from your old app." : ".xlsx, .csv or .numbers. One sheet of clients, any column order."}
        </Text>
        <Button size="3" onClick={onChooseFile}>
          <FileIcon aria-hidden /> Choose file
        </Button>
        <Text size="1" color="gray" align="center">
          On a computer you can also drag the file here.
        </Text>
      </Flex>
    </Card>
  );

  const errorCallout = status === "error" && (
    // H-004: next to the upload area, says what went wrong and how to fix it.
    <Callout.Root color="red" role="alert">
      <Callout.Icon>
        <ExclamationTriangleIcon aria-hidden />
      </Callout.Icon>
      <Callout.Text>
        We couldn't open {fileName} because it has a password. Open it, remove the password (or use Save as → CSV), then choose it
        again.
      </Callout.Text>
    </Callout.Root>
  );

  return (
    <Box>
      <FlowHeader step={1} stepName="Add your file" onBack={onBack} />
      <Page>
        <Flex direction="column" gap="4">
          <Flex direction="column" gap="1">
            <Heading as="h2" size="5">
              {isExport ? "Bring your clients from another app" : "Drop in your spreadsheet"}
            </Heading>
            <Text size="2" color="gray">
              {isExport
                ? "Your clients and their shoot dates come across. Nothing is saved until you've checked them."
                : "Use it as it is. No need to tidy it or rename columns first. Nothing is saved until you've checked it."}
            </Text>
          </Flex>

          {isExport ? (
            <Flex direction="column" gap="4">
              <Flex direction="column" gap="1">
                <Text as="label" htmlFor="b-tool" size="2" weight="medium">
                  Which app are you moving from?
                </Text>
                <Select.Root value={tool} onValueChange={onToolChange} size="3">
                  <Select.Trigger id="b-tool" placeholder="Pick an app" />
                  <Select.Content>
                    {TOOLS.map((t) => (
                      <Select.Item key={t} value={t}>
                        {t}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select.Root>
              </Flex>
              {tool && (
                <Card>
                  <Flex direction="column" gap="2">
                    <Text size="2" weight="bold">
                      Get the file out of {tool}
                    </Text>
                    {/* Generic steps: we don't know each app's menus (assumption). */}
                    <Text as="p" size="2">
                      1. Open your contacts or clients list in {tool}.
                    </Text>
                    <Text as="p" size="2">
                      2. Look for Export or Download, and pick CSV.
                    </Text>
                    <Text as="p" size="2">
                      3. Come back here and choose the file.
                    </Text>
                  </Flex>
                </Card>
              )}
              {/* states.md row 35: say what comes across and what doesn't, before anything is saved. */}
              <Callout.Root color="gray" variant="surface">
                <Callout.Icon>
                  <InfoCircledIcon aria-hidden />
                </Callout.Icon>
                <Flex direction="column" gap="1">
                  <Text size="2" weight="bold">
                    What comes across
                  </Text>
                  <Text size="2">
                    <CheckIcon aria-hidden /> Clients, emails, phone numbers, shoot dates and notes
                  </Text>
                  <Text size="2">
                    <Cross2Icon aria-hidden /> Contracts, invoices and gallery links stay in {tool || "your old app"} for now
                  </Text>
                </Flex>
              </Callout.Root>
              {fileCard}
              {errorCallout}
            </Flex>
          ) : (
            <Tabs.Root defaultValue="file">
              <Tabs.List size="2">
                <Tabs.Trigger value="file">Upload a file</Tabs.Trigger>
                <Tabs.Trigger value="paste">Paste rows</Tabs.Trigger>
              </Tabs.List>
              <Box pt="4">
                <Tabs.Content value="file">
                  <Flex direction="column" gap="3">
                    {fileCard}
                    {errorCallout}
                  </Flex>
                </Tabs.Content>
                <Tabs.Content value="paste">
                  <Flex direction="column" gap="2">
                    <Text as="label" htmlFor="b-paste" size="2" weight="medium">
                      Paste rows from your sheet, including the heading row
                    </Text>
                    <Text id="b-paste-help" size="1" color="gray">
                      In your sheet, select the rows, copy, then paste here.
                    </Text>
                    <TextArea
                      id="b-paste"
                      size="3"
                      rows={6}
                      resize="vertical"
                      value={pasted}
                      onChange={(e) => setPasted(e.target.value)}
                      aria-describedby={pasteError ? "b-paste-help b-paste-error" : "b-paste-help"}
                      aria-invalid={Boolean(pasteError)}
                    />
                    {pasteError && (
                      <Text id="b-paste-error" size="2" color="red">
                        {pasteError}
                      </Text>
                    )}
                    <Button size="3" onClick={submitPaste}>
                      Use these rows
                    </Button>
                  </Flex>
                </Tabs.Content>
              </Box>
            </Tabs.Root>
          )}
        </Flex>
      </Page>
    </Box>
  );
}
