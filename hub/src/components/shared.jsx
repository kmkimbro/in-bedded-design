import { useState, useContext, createContext } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Badge,
  Blockquote,
  Box,
  Code,
  DataList,
  Em,
  Flex,
  Heading,
  IconButton,
  Link,
  Separator,
  Strong,
  Table,
  Text,
  Tooltip,
  VisuallyHidden,
} from "@radix-ui/themes";
import { CheckCircledIcon, CheckIcon, CircleIcon, CopyIcon, CrossCircledIcon } from "@radix-ui/react-icons";
import { PHASE_COLOR, PHASE_LABEL, SEVERITY_COLOR, cap } from "../lib.js";

export const HubData = createContext(null);
export const useHub = () => useContext(HubData);

export function PhaseBadge({ phase }) {
  return (
    <Badge color={PHASE_COLOR[phase] || "gray"} variant="soft" highContrast>
      {PHASE_LABEL[phase] || cap(phase)}
    </Badge>
  );
}

export function SeverityBadge({ severity }) {
  if (!severity) return null;
  return (
    <Badge color={SEVERITY_COLOR[severity] || "gray"} variant="soft" highContrast>
      {cap(severity)}
    </Badge>
  );
}

export function StarterBadge({ starter }) {
  if (!starter) return null;
  return (
    <Badge color="gray" variant="outline" highContrast title="An example written to show the format. Not your rule yet.">
      Starter example
    </Badge>
  );
}

/** Copies text, and shows that it worked right away (H-002). */
export function CopyButton({ text, label }) {
  const [status, setStatus] = useState(""); // "" | "copied" | "failed"
  const copied = status === "copied";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
      setTimeout(() => setStatus(""), 1500);
    } catch {
      setStatus("failed");
      setTimeout(() => setStatus(""), 4000);
    }
  };
  const message = copied ? "Copied" : status === "failed" ? "Couldn't copy. Select the text and copy it." : "";
  const failed = status === "failed";
  return (
    <>
      <Tooltip content={message || label}>
        <IconButton size="1" variant="ghost" highContrast color={copied ? "grass" : failed ? "red" : "gray"} aria-label={label} onClick={copy}>
          {copied ? <CheckIcon /> : failed ? <CrossCircledIcon /> : <CopyIcon />}
        </IconButton>
      </Tooltip>
      {failed && (
        <Text size="1" color="red" highContrast>
          {message}
        </Text>
      )}
      <VisuallyHidden aria-live="polite">{message}</VisuallyHidden>
    </>
  );
}

/** A command people or agents run, with a copy button. */
export function Command({ children }) {
  return (
    <Flex align="center" gap="2">
      <Code size="2" variant="soft" color="gray" highContrast className="hub-break">
        {children}
      </Code>
      <CopyButton text={children} label="Copy command" />
    </Flex>
  );
}

export function ExternalLink({ href, children, ...props }) {
  return (
    <Link href={href} target="_blank" rel="noreferrer" {...props}>
      {children}
    </Link>
  );
}

// ---------- markdown, mapped to Radix text and layout components ----------

function resolveHref(href, file, repo) {
  if (!href || /^(https?:|mailto:|#)/.test(href) || !repo?.url || !file) return href;
  const dir = file.split("/").slice(0, -1).join("/");
  const parts = [...dir.split("/"), ...href.split("/")];
  const out = [];
  for (const p of parts) {
    if (p === "..") out.pop();
    else if (p && p !== ".") out.push(p);
  }
  return `${repo.url}/blob/${repo.branch}/${out.join("/")}`;
}

export function Markdown({ children, file }) {
  const { repo } = useHub();
  const components = {
    h1: ({ children }) => (
      <Heading as="h3" size="6" mt="2">
        {children}
      </Heading>
    ),
    h2: ({ children }) => (
      <Heading as="h4" size="4" mt="4">
        {children}
      </Heading>
    ),
    h3: ({ children }) => (
      <Heading as="h5" size="3" mt="3">
        {children}
      </Heading>
    ),
    h4: ({ children }) => (
      <Heading as="h6" size="2" mt="2">
        {children}
      </Heading>
    ),
    p: ({ children }) => (
      <Text as="p" size="2">
        {children}
      </Text>
    ),
    a: ({ href, children }) => (
      <ExternalLink href={resolveHref(href, file, repo)} underline="always">
        {children}
      </ExternalLink>
    ),
    strong: ({ children }) => <Strong>{children}</Strong>,
    em: ({ children }) => <Em>{children}</Em>,
    code: ({ children }) => (
      <Code size="2" highContrast>
        {children}
      </Code>
    ),
    pre: ({ node }) => (
      <Box asChild m="0" p="3" overflowX="auto" className="hub-pre">
        <Text asChild size="1" color="gray" highContrast>
          <pre>{node?.children?.[0]?.children?.[0]?.value ?? ""}</pre>
        </Text>
      </Box>
    ),
    blockquote: ({ children }) => <Blockquote size="2">{children}</Blockquote>,
    hr: () => <Separator size="4" my="2" />,
    ul: ({ children }) => (
      <Box asChild m="0" pl="5">
        <ul>{children}</ul>
      </Box>
    ),
    ol: ({ children }) => (
      <Box asChild m="0" pl="5">
        <ol>{children}</ol>
      </Box>
    ),
    li: ({ children }) => (
      <Text size="2" asChild>
        <li>{children}</li>
      </Text>
    ),
    table: ({ children }) => (
      <Box overflowX="auto">
        <Table.Root size="1" variant="surface">
          {children}
        </Table.Root>
      </Box>
    ),
    thead: ({ children }) => <Table.Header>{children}</Table.Header>,
    tbody: ({ children }) => <Table.Body>{children}</Table.Body>,
    tr: ({ children }) => <Table.Row>{children}</Table.Row>,
    th: ({ children }) => <Table.ColumnHeaderCell>{children}</Table.ColumnHeaderCell>,
    td: ({ children }) => <Table.Cell>{children}</Table.Cell>,
    input: ({ checked }) => (
      <Text color={checked ? "grass" : "gray"} role="img" aria-label={checked ? "Done" : "Not done"} mr="1">
        {checked ? <CheckCircledIcon /> : <CircleIcon />}
      </Text>
    ),
  };
  return (
    <Flex direction="column" gap="3">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children || ""}
      </ReactMarkdown>
    </Flex>
  );
}

/** Frontmatter as a DataList, skipping empty values. */
export function Frontmatter({ data, skip = [] }) {
  const rows = Object.entries(data || {}).filter(([k, v]) => !skip.includes(k) && v !== "" && v != null && !(Array.isArray(v) && v.length === 0));
  if (!rows.length) return null;
  const show = (v) => (Array.isArray(v) ? v.join(", ") : typeof v === "object" ? JSON.stringify(v) : String(v));
  return (
    <DataList.Root size="2">
      {rows.map(([k, v]) => (
        <DataList.Item key={k}>
          <DataList.Label minWidth="120px">{k.replaceAll("_", " ")}</DataList.Label>
          <DataList.Value>{show(v)}</DataList.Value>
        </DataList.Item>
      ))}
    </DataList.Root>
  );
}

/** The h2 that opens each section, under the site's h1. */
export function PageHeader({ title, children }) {
  return (
    <Flex direction="column" gap="1">
      <Heading as="h2" size="5">
        {title}
      </Heading>
      {children && (
        <Text size="2" color="gray">
          {children}
        </Text>
      )}
    </Flex>
  );
}

/** Focus a field after the control that had focus goes away (H-007). */
export const focusById = (id) => requestAnimationFrame(() => document.getElementById(id)?.focus());
