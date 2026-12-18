import { Avatar, Badge, Box, Button, Card, Code, Flex, Grid, Heading, Inset, Tabs, Text } from "@radix-ui/themes";
import {
  ColorWheelIcon,
  ComponentInstanceIcon,
  ExternalLinkIcon,
  GitHubLogoIcon,
  ImageIcon,
  PlusIcon,
  MixIcon,
  TextIcon,
  TokensIcon,
} from "@radix-ui/react-icons";
import { EmptyState } from "../components/organisms.jsx";
import { Command, ExternalLink, Masonry, PageHeader, Pin, PinGlyph, useHub } from "../components/shared.jsx";
import { href } from "../lib.js";

const TOOL_ICONS = { icons: ComponentInstanceIcon, color: ColorWheelIcon, tokens: TokensIcon, text: TextIcon, image: ImageIcon };

function ToolCard({ tool }) {
  const openUrl = tool.url || tool.local_url;
  const Icon = TOOL_ICONS[tool.icon] || MixIcon;
  return (
    <Pin
      href={tool.embed?.route ? href(...tool.embed.route.split("/")) : openUrl || undefined}
      external={!tool.embed?.route && !!openUrl}
      level="h2"
      tone="soft"
      media={
        tool.cover ? (
          <Box className="hub-pin-shot">
            <img src={tool.cover} alt="" />
          </Box>
        ) : (
          <PinGlyph icon={<Icon />} big={tool.name} />
        )
      }
      overlay={(tool.tags || []).map((t) => (
        <Badge key={t} variant="soft" color="gray" highContrast>
          {t}
        </Badge>
      ))}
      title={tool.name}
      meta={tool.repo}
      description={tool.description}
    >
      <Flex direction="column" gap="4">
        <Flex gap="2" wrap="wrap">
          {tool.embed?.route && (
            <Button asChild variant="soft" highContrast>
              <a href={href(...tool.embed.route.split("/"))}>Open in the hub</a>
            </Button>
          )}
          {openUrl && !tool.embed && (
            <Button asChild variant="soft" highContrast>
              <a href={openUrl} target="_blank" rel="noreferrer">
                {tool.url ? "Open" : "Open locally"} <ExternalLinkIcon aria-hidden />
              </a>
            </Button>
          )}
          {tool.repo && (
            <Button asChild variant="outline" highContrast color="gray">
              <a href={`https://github.com/${tool.repo}`} target="_blank" rel="noreferrer">
                <GitHubLogoIcon aria-hidden /> Repo
              </a>
            </Button>
          )}
        </Flex>
      </Flex>
    </Pin>
  );
}

/** How to run a tool outside the hub, for people and for agents. */
function ToolUsage({ tool }) {
  return (
    <Flex direction="column" gap="2">
      <Heading as="h3" size="3">
        {tool.name}
      </Heading>
      <Flex direction="column">
        <Tabs.Root defaultValue="people">
          <Tabs.List size="1">
            <Tabs.Trigger value="people">Run it</Tabs.Trigger>
            {tool.agent && <Tabs.Trigger value="agents">For agents</Tabs.Trigger>}
          </Tabs.List>
          <Box pt="3">
            <Tabs.Content value="people">
              {tool.run ? (
                <Flex direction="column" gap="2">
                  <Command>{tool.run}</Command>
                  {!tool.url && tool.local_url && (
                    <Text size="1" color="gray">
                      Then open {tool.local_url}
                    </Text>
                  )}
                </Flex>
              ) : (
                <Text size="2" color="gray">
                  Open it from its card above.
                </Text>
              )}
            </Tabs.Content>
            {tool.agent && (
              <Tabs.Content value="agents">
                <Flex direction="column" gap="3">
                  <Text size="2" color="gray">
                    {tool.agent.summary}
                  </Text>
                  {(tool.agent.commands || []).map((c) => (
                    <Flex key={c.usage} direction="column" gap="1">
                      <Command>{c.usage}</Command>
                      <Text size="1" color="gray">
                        {c.does}
                      </Text>
                    </Flex>
                  ))}
                </Flex>
              </Tabs.Content>
            )}
          </Box>
        </Tabs.Root>
      </Flex>
    </Flex>
  );
}

export function Tools() {
  const { tools, repo } = useHub();
  return (
    <Flex direction="column" gap="4">
      <PageHeader title="Tools">Internal apps. People open them here, and agents call them from the command line.</PageHeader>
      {tools.length === 0 ? (
        <EmptyState
          icon={<MixIcon />}
          title="No internal tools yet"
          why="Tools you add to hub/tools.json show up here for people, and agents can call them."
          action={
            repo?.url ? (
              <Button asChild variant="soft" highContrast>
                <a href={`${repo.url}/edit/${repo.branch}/hub/tools.json`} target="_blank" rel="noreferrer">
                  Add a tool to tools.json
                </a>
              </Button>
            ) : (
              <Command>hub/tools.json</Command>
            )
          }
        />
      ) : (
        <Masonry>
          {tools.map((t) => (
            <ToolCard key={t.id} tool={t} />
          ))}
          <Box className="hub-add-card" p="5" mt="0">
            <Flex direction="column" align="center" justify="center" gap="3" height="100%">
              <Avatar size="4" variant="soft" color="gray" highContrast fallback={<PlusIcon />} aria-hidden />
              <Heading as="h2" size="4">
                Add a tool
              </Heading>
              <Text size="2" color="gray" align="center">
                Any internal app: an entry in <Code highContrast>hub/tools.json</Code> puts it here, and a command in{" "}
                <Code highContrast>hub/scripts/tool.mjs</Code> lets agents use it.
              </Text>
              {repo?.url ? (
                <Button asChild variant="soft" highContrast>
                  <a href={`${repo.url}/blob/${repo.branch}/hub/README.md#adding-a-tool`} target="_blank" rel="noreferrer">
                    How to add a tool <ExternalLinkIcon aria-hidden />
                  </a>
                </Button>
              ) : (
                <Command>hub/tools.json</Command>
              )}
            </Flex>
          </Box>
        </Masonry>
      )}
      {tools.length > 0 && (
        <Flex direction="column" gap="4" pt="6">
          <Heading as="h2" size="5">
            Use them outside the hub
          </Heading>
          <Grid columns={{ initial: "1", md: "2" }} gap="6">
            {tools.map((t) => (
              <ToolUsage key={t.id} tool={t} />
            ))}
          </Grid>
        </Flex>
      )}
    </Flex>
  );
}
