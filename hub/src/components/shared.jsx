import { Children, cloneElement, createContext, isValidElement, useContext, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Avatar,
  Badge,
  Blockquote,
  Box,
  Code,
  DataList,
  Em,
  Flex,
  Grid,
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
import { PHASES, PHASE_LABEL, SEVERITY_COLOR, cap } from "../lib.js";

export const HubData = createContext(null);
export const useHub = () => useContext(HubData);

export function PhaseBadge({ phase }) {
  return (
    <Badge color="gray" variant="soft" highContrast>
      {PHASE_LABEL[phase] || cap(phase)}
    </Badge>
  );
}

export function SeverityBadge({ severity }) {
  if (!severity) return null;
  return (
    <Badge color={severity in SEVERITY_COLOR ? SEVERITY_COLOR[severity] : "gray"} variant="soft" highContrast>
      {cap(severity)}
    </Badge>
  );
}

export function StarterBadge({ starter }) {
  if (!starter) return null;
  return (
    <Badge color="gray" variant="soft" highContrast title="An example written to show the format. Not your rule yet.">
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
        <IconButton size="1" variant="ghost" highContrast color={failed ? undefined : "gray"} aria-label={label} onClick={copy}>
          {copied ? <CheckIcon /> : failed ? <CrossCircledIcon /> : <CopyIcon />}
        </IconButton>
      </Tooltip>
      {failed && (
        <Text size="1" highContrast>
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
      <Heading as="h2" size="6" mt="2">
        {children}
      </Heading>
    ),
    h2: ({ children }) => (
      <Heading as="h3" size="4" mt="4">
        {children}
      </Heading>
    ),
    h3: ({ children }) => (
      <Heading as="h4" size="3" mt="3">
        {children}
      </Heading>
    ),
    h4: ({ children }) => (
      <Heading as="h5" size="2" mt="2">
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
      <Text color={checked ? undefined : "gray"} role="img" aria-label={checked ? "Done" : "Not done"} mr="1">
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

/** The page's h1, with an optional line under it and actions on the right. */
export function PageHeader({ title, children, eyebrow, actions }) {
  return (
    <Flex justify="between" align="end" gap="4" wrap="wrap">
      <Flex direction="column" gap="2">
        {eyebrow && (
          <Text size="2" weight="medium" color="gray">
            {eyebrow}
          </Text>
        )}
        <Heading as="h1" size="8" weight="bold">
          {title}
        </Heading>
        {children && (
          <Text size="3" color="gray">
            {children}
          </Text>
        )}
      </Flex>
      {actions && (
        <Flex gap="2" align="center">
          {actions}
        </Flex>
      )}
    </Flex>
  );
}

/** A tinted square with an icon in it, for stats, tools and sections. Decorative. Gray, or the accent when it marks something that needs attention. */
export function IconTile({ icon, accent = false, size = "3" }) {
  return <Avatar size={size} variant="soft" color={accent ? undefined : "gray"} highContrast fallback={icon} aria-hidden />;
}

/** The five phases as segments: done, current, still to come. */
export function PhaseStepper({ phase, labels = false }) {
  const index = PHASES.indexOf(phase);
  const steps = PHASES.slice(0, 5);
  return (
    <Flex direction="column" gap="2" role="img" aria-label={phase === "done" ? "All phases done" : `Phase ${index + 1} of 5: ${PHASE_LABEL[phase]}`}>
      <Flex gap="1">
        {steps.map((ph, i) => (
          <Box key={ph} flexGrow="1" className="hub-step" data-state={i < index || phase === "done" ? "done" : i === index ? "current" : "todo"} />
        ))}
      </Flex>
      {labels && (
        <Flex gap="1" aria-hidden>
          {steps.map((ph, i) => (
            <Box key={ph} flexGrow="1" flexBasis="0">
              <Text size="1" color={i === index ? undefined : "gray"} highContrast={i === index} weight={i === index ? "bold" : "regular"}>
                {PHASE_LABEL[ph]}
              </Text>
            </Box>
          ))}
        </Flex>
      )}
    </Flex>
  );
}

/** A person, as an avatar with their GitHub picture when there is one. */
export function Person({ name, src, size = "1" }) {
  return <Avatar size={size} radius="full" src={src || undefined} fallback={(name || "?").slice(0, 1).toUpperCase()} alt="" />;
}

/** Focus a field after the control that had focus goes away (H-007). */
export const focusById = (id) => requestAnimationFrame(() => document.getElementById(id)?.focus());

// Every tile is plain gray. Colour only ever means something: the solid accent marks what needs you (or a blocking rule).
const TONES = ["gray"];

/**
 * A pin: a big, even card. Every pin is the same 4:3 tile: a picture, live component or big type on top, the title on
 * the tile's foot, and its badges in the top corners. Meta and description appear over the tile on hover or focus.
 * The tile is plain gray, or the solid accent when it needs attention.
 * Composed from Radix layout and text; tiles and hover are tokens in hub.css.
 */
export function Pin({ href: to, external, media, overlay, corner, title, level = "h3", meta, description, children, accent = false, tone, index = 0, label }) {
  const LinkTag = to ? "a" : "div";
  const linkProps = to ? { href: to, ...(external ? { target: "_blank", rel: "noreferrer" } : {}) } : {};
  const t = accent ? "accent" : tone || TONES[index % TONES.length];
  const more = meta || description;
  return (
    <Flex direction="column" className="hub-pin">
      <LinkTag {...linkProps} className="hub-pin-link" aria-label={label} tabIndex={to ? undefined : 0}>
        <Box position="relative" className="hub-pin-media" data-tone={t}>
          {media}
          <Flex direction="column" justify="center" gap="1" px="4" className="hub-pin-caption">
            <Heading as={level} size="3" weight="bold" className="hub-pin-title" truncate>
              {title}
            </Heading>
            {meta && (
              <Text size="1" color="gray" truncate>
                {meta}
              </Text>
            )}
          </Flex>
          {more && (
            <Flex direction="column" justify="end" gap="2" p="4" className="hub-pin-more">
              <Heading as="p" size="3" weight="bold">
                {title}
              </Heading>
              {meta && (
                <Text size="2" color="gray">
                  {meta}
                </Text>
              )}
              {description && <Text size="2">{description}</Text>}
            </Flex>
          )}
          {(overlay || corner) && (
            <Flex position="absolute" top="0" left="0" right="0" p="4" gap="1" justify="between" align="start" className="hub-pin-badges">
              <Flex gap="1" wrap="wrap" className="hub-pin-overlay">
                {overlay}
              </Flex>
              <Flex gap="1" className="hub-pin-overlay">
                {corner}
              </Flex>
            </Flex>
          )}
        </Box>
      </LinkTag>
      {children && (
        <Flex direction="column" gap="3" pt="3" px="1">
          {children}
        </Flex>
      )}
    </Flex>
  );
}

/** An even grid of big pins: every card the same width and tile shape. Passes each pin its place, for the tone rhythm. */
export function Masonry({ children, min = "240px" }) {
  let i = 0;
  return (
    <Grid columns={`repeat(auto-fill, minmax(min(${min}, 100%), 1fr))`} gap="4">
      {Children.map(children, (c) => (isValidElement(c) && typeof c.type === "function" ? cloneElement(c, { index: i++ }) : c))}
    </Grid>
  );
}

/** Big type on a tile, for pins that have no picture (a ticket number, a rule id). Fills the tile. */
export function PinGlyph({ big, small, icon }) {
  return (
    <Flex direction="column" justify="center" p="4" height="100%" className="hub-pin-glyph-wrap">
      <Flex align="end" justify="between" gap="3">
        <Box minWidth="0">
          <Text as="div" weight="bold" className="hub-pin-glyph">
            {big}
          </Text>
          {small && (
            <Text as="div" size="3" className="hub-pin-glyph-small">
              {small}
            </Text>
          )}
        </Box>
        {icon && (
          <Text className="hub-pin-glyph-icon" aria-hidden>
            {icon}
          </Text>
        )}
      </Flex>
    </Flex>
  );
}
