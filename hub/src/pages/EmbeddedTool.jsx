import { Button, Flex, Heading, Text } from "@radix-ui/themes";
import { GitHubLogoIcon } from "@radix-ui/react-icons";
import { EmptyState } from "../components/organisms.jsx";
import { useHub } from "../components/shared.jsx";
import { applyAppearance } from "../lib.js";

/**
 * An internal tool running inside the hub (tools.json "embed"), full width beside the sidebar.
 * The tool is served from the hub's own files (public/tools/<id>/, copied by scripts/sync-tools.mjs),
 * so it shares the hub's origin: whatever it saves in the browser stays with the hub.
 */
export function EmbeddedTool({ route, inline = false }) {
  const { tools } = useHub();
  const tool = tools.find((t) => t.embed?.route === route);
  if (!tool) {
    return (
      <Flex p="7">
        <EmptyState level="h1" title="This tool isn't set up to run in the hub" why={`No tool in hub/tools.json has embed.route "${route}".`} />
      </Flex>
    );
  }
  const frame = <iframe title={tool.name} src={`./tools/${tool.id}/index.html`} className="hub-embed" onLoad={applyAppearance} />;
  if (inline) {
    return (
      <Flex direction="column" gap="3">
        <Flex align="baseline" justify="between" gap="4">
          <Text size="2" color="gray">
            Every Radix icon in the design system. Copy one, edit it, and save it back as a new icon in the library.
          </Text>
          {tool.repo && (
            <Button asChild size="1" variant="ghost" color="gray" highContrast>
              <a href={`https://github.com/${tool.repo}`} target="_blank" rel="noreferrer">
                <GitHubLogoIcon aria-hidden /> Source
              </a>
            </Button>
          )}
        </Flex>
        <Flex direction="column" className="hub-embed-inline">
          {frame}
        </Flex>
      </Flex>
    );
  }
  return (
    <Flex direction="column" height="100vh">
      <Flex align="center" justify="between" gap="4" px={{ initial: "4", md: "5" }} py="3" className="hub-embed-bar">
        <Flex align="baseline" gap="3" minWidth="0">
          <Heading as="h1" size="4">
            {tool.embed.label || tool.name}
          </Heading>
          <Text size="2" color="gray" truncate>
            {tool.name}: copy an icon, edit it, save it back to the library
          </Text>
        </Flex>
        {tool.repo && (
          <Button asChild size="1" variant="ghost" color="gray" highContrast>
            <a href={`https://github.com/${tool.repo}`} target="_blank" rel="noreferrer">
              <GitHubLogoIcon aria-hidden /> Source
            </a>
          </Button>
        )}
      </Flex>
      {frame}
    </Flex>
  );
}
