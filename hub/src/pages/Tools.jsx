import { Badge, Box, Button, Callout, Card, Code, Flex, Grid, Heading, Separator, Text } from "@radix-ui/themes";
import { ExternalLinkIcon, GitHubLogoIcon, InfoCircledIcon, MixIcon } from "@radix-ui/react-icons";
import { EmptyState } from "../components/organisms.jsx";
import { Command, ExternalLink, PageHeader, useHub } from "../components/shared.jsx";

function ToolCard({ tool }) {
  const openUrl = tool.url || tool.local_url;
  return (
    <Card size="2">
      <Flex direction="column" gap="3">
        <Flex justify="between" align="start" gap="3" wrap="wrap">
          <Box>
            <Heading as="h3" size="4">
              {tool.name}
            </Heading>
            <Flex gap="1" mt="1" wrap="wrap">
              {(tool.tags || []).map((t) => (
                <Badge key={t} variant="soft" color="gray" highContrast>
                  {t}
                </Badge>
              ))}
            </Flex>
          </Box>
          <Flex gap="2">
            {openUrl && (
              <Button asChild highContrast>
                <a href={openUrl} target="_blank" rel="noreferrer">
                  {tool.url ? "Open" : "Open on this computer"} <ExternalLinkIcon aria-hidden />
                </a>
              </Button>
            )}
            {tool.repo && (
              <Button asChild variant="soft" highContrast color="gray">
                <a href={`https://github.com/${tool.repo}`} target="_blank" rel="noreferrer">
                  <GitHubLogoIcon aria-hidden /> Repo
                </a>
              </Button>
            )}
          </Flex>
        </Flex>

        <Text size="2">{tool.description}</Text>

        {tool.run && (
          <Flex direction="column" gap="1">
            <Text size="1" color="gray">
              Run it{!tool.url && tool.local_url ? `, then open ${tool.local_url}` : ""}
            </Text>
            <Command>{tool.run}</Command>
          </Flex>
        )}

        {tool.agent && (
          <>
            <Separator size="4" />
            <Flex direction="column" gap="2">
              <Text size="2" weight="medium">
                For agents
              </Text>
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
          </>
        )}
      </Flex>
    </Card>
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
              <Text size="2">
                Add an entry to <Code highContrast>hub/tools.json</Code>, as described in <Code highContrast>hub/README.md</Code>.
              </Text>
            )
          }
        />
      ) : (
        <Grid columns={{ initial: "1", md: "2" }} gap="3">
          {tools.map((t) => (
            <ToolCard key={t.id} tool={t} />
          ))}
        </Grid>
      )}
      <Callout.Root color="gray" variant="surface" highContrast>
        <Callout.Icon>
          <InfoCircledIcon />
        </Callout.Icon>
        <Callout.Text>
          Add a tool by adding an entry to <Code highContrast>hub/tools.json</Code>. Agents list every tool with{" "}
          <Code highContrast>node hub/scripts/tool.mjs</Code>.{" "}
          {repo?.url && (
            <ExternalLink href={`${repo.url}/blob/${repo.branch}/hub/README.md#adding-a-tool`} underline="always" highContrast>
              How to add a tool
            </ExternalLink>
          )}
        </Callout.Text>
      </Callout.Root>
    </Flex>
  );
}
