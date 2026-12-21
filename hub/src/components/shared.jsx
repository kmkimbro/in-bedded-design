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
import { ArrowRightIcon, CheckCircledIcon, CheckIcon, CircleIcon, CopyIcon, CrossCircledIcon, ExternalLinkIcon } from "@radix-ui/react-icons";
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
export function PageHeader({ title, children, eyebrow, actions, icon }) {
  // The page's title as one big bento card: the node this page is on the branch map.
  return (
    <Flex justify="between" align="stretch" gap="5" p={{ initial: "4", md: "5" }} wrap="wrap" className="hub-card hub-title-card">
      <Flex direction="column" justify="end" gap="2" flexBasis="0" flexGrow="1" minWidth="0">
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
      {(icon || actions) && (
        <Flex direction="column" justify="between" align="end" gap="4">
          {icon && (
            <Box className="hub-pin-art" aria-hidden>
              {icon}
            </Box>
          )}
          {actions && (
            <Flex gap="2" align="center" wrap="wrap" justify="end">
              {actions}
            </Flex>
          )}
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
 * A pin: every card in the hub. One 3:2 tile, one layout (the Overview stat card's): the title and an arrow on top,
 * the picture, live component or a big icon (art) in the middle, and at the foot the big value (for PinGlyph media), the badges and one
 * line of detail. Meta and description also appear over the tile on hover or focus.
 * The tile is plain gray, or the accent tint when it needs attention.
 * Composed from Radix layout and text; tiles and hover are tokens in hub.css.
 */
export function Pin({ href: to, external, media, art, overlay, corner, title, level = "h3", meta, description, children, accent = false, tone, index = 0, label }) {
  const LinkTag = to ? "a" : "div";
  const linkProps = to ? { href: to, ...(external ? { target: "_blank", rel: "noreferrer" } : {}) } : {};
  const t = accent ? "accent" : tone || TONES[index % TONES.length];
  const glyph = isValidElement(media) && media.type === PinGlyph ? media.props : null;
  const line = glyph ? [glyph.small, meta].filter(Boolean).join(" · ") : meta;
  return (
    <Flex direction="column" className="hub-pin">
      <LinkTag {...linkProps} className="hub-pin-link" aria-label={label} tabIndex={to ? undefined : 0}>
        <Flex position="relative" direction="column" justify="between" gap="3" p="4" className="hub-pin-media" data-tone={t}>
          <Flex justify="between" align="start" gap="3">
            <Heading as={level} size="3" weight="bold" truncate>
              {title}
            </Heading>
            {to && (
              <Box flexShrink="0" className="hub-pin-arrow">
                {external ? <ExternalLinkIcon aria-hidden /> : <ArrowRightIcon aria-hidden />}
              </Box>
            )}
          </Flex>
          {!glyph && media && (
            <Box position="relative" flexGrow="1" minHeight="0">
              {media}
            </Box>
          )}
          {art && (
            <Flex flexGrow="1" align="center" justify="center" minHeight="0" className="hub-pin-art" aria-hidden>
              {art}
            </Flex>
          )}
          <Box minWidth="0">
            {glyph && (
              <Text as="div" weight="bold" className="hub-pin-glyph">
                {glyph.big}
              </Text>
            )}
            <Flex align="center" gap="2" minWidth="0" mt={glyph ? "1" : "0"}>
              {(overlay || corner) && (
                <Flex gap="1" flexShrink="0" className="hub-pin-overlay">
                  {overlay}
                  {corner}
                </Flex>
              )}
              {line && (
                <Text size="2" className="hub-pin-sub" truncate>
                  {line}
                </Text>
              )}
            </Flex>
          </Box>
          {description && (
            <Flex direction="column" justify="end" gap="2" p="4" className="hub-pin-more">
              <Heading as="p" size="3" weight="bold">
                {title}
              </Heading>
              {line && (
                <Text size="2" color="gray">
                  {line}
                </Text>
              )}
              <Text size="2">{description}</Text>
            </Flex>
          )}
        </Flex>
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

/** Big type at a pin's foot, for pins that have no picture (a count, a ticket number, a rule id). Pin lays it out. */
export function PinGlyph() {
  return null;
}
