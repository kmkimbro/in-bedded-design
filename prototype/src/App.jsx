import { useEffect, useState } from "react";
import { Badge, Box, Container, Flex, Heading, Link, SegmentedControl, Text, Theme } from "@radix-ui/themes";
import { ConceptA } from "./concepts/a/index.jsx";
import { ConceptB } from "./concepts/b/index.jsx";
import { ConceptC } from "./concepts/c/index.jsx";

// The <Theme> props come from design_system.theme in design-system.config.yaml. Never overridden per concept.
const THEME = { accentColor: "tomato", grayColor: "olive", radius: "medium", scaling: "90%", panelBackground: "translucent", appearance: "light" };

const CONCEPTS = {
  a: { name: "Next job first", Component: ConceptA },
  b: { name: "Drop in your spreadsheet", Component: ConceptB },
  c: { name: "Set up from your inbox", Component: ConceptC },
};

const useHash = () => {
  const read = () => window.location.hash.replace(/^#\/?/, "");
  const [h, setH] = useState(read);
  useEffect(() => {
    const on = () => setH(read());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return h;
};

/** Shell for comparing concepts: pick a concept, view it at phone or desktop width. Prototype scaffolding, not product UI. */
export function App() {
  const hash = useHash();
  const [id] = hash.split("/");
  const [width, setWidth] = useState("phone");
  const concept = CONCEPTS[id];
  // Inside Canopy (or ?embed), the hub names the concept and switches between them, so the shell shows only the width.
  const embedded = window.self !== window.top || new URLSearchParams(window.location.search).has("embed");
  return (
    <Theme {...THEME}>
      <Box py="5" px="5" className="proto-shell">
        <Flex align="center" justify={embedded ? "end" : "between"} gap="4" wrap="wrap" mb="5">
          <Flex align="baseline" gap="3" display={embedded ? "none" : "flex"}>
            <Heading size="4">First-week setup</Heading>
            <Badge variant="soft" color="gray" highContrast>
              Exploration
            </Badge>
          </Flex>
          <Flex gap="4" align="center" wrap="wrap">
            {!embedded && Object.entries(CONCEPTS).map(([k, c]) => (
              <Link key={k} href={`#/${k}`} weight={k === id ? "bold" : "regular"} highContrast={k === id}>
                {k.toUpperCase()} · {c.name}
              </Link>
            ))}
            <SegmentedControl.Root value={width} onValueChange={setWidth} size="1" aria-label="Width">
              <SegmentedControl.Item value="phone">Phone</SegmentedControl.Item>
              <SegmentedControl.Item value="desktop">Desktop</SegmentedControl.Item>
            </SegmentedControl.Root>
          </Flex>
        </Flex>
        {concept ? (
          <Box className="proto-frame" data-width={width}>
            <concept.Component />
          </Box>
        ) : (
          <Container size="2">
            <Text>Pick a concept above.</Text>
          </Container>
        )}
      </Box>
    </Theme>
  );
}
