import { useEffect, useState } from "react";
import { Box, Button, Callout, Code, Container, Flex, Heading, Section, Spinner, TabNav, Text, Theme } from "@radix-ui/themes";
import { ExclamationTriangleIcon, ReloadIcon } from "@radix-ui/react-icons";
import { HubData } from "./components/shared.jsx";
import { href, timeAgo, useRoute } from "./lib.js";
import { Overview } from "./pages/Overview.jsx";
import { Prototypes, PrototypeDetail } from "./pages/Prototypes.jsx";
import { Work } from "./pages/Work.jsx";
import { Tools } from "./pages/Tools.jsx";
import { Core } from "./pages/Core.jsx";

const SECTIONS = [
  { id: "", label: "Overview" },
  { id: "prototypes", label: "Prototypes" },
  { id: "work", label: "Work" },
  { id: "tools", label: "Tools" },
  { id: "core", label: "CORE" },
];

// The <Theme> props come from design_system.theme in design-system.config.yaml.
// They are set once here and never overridden per screen.
const THEME = { accentColor: "tomato", grayColor: "olive", radius: "medium", scaling: "90%", panelBackground: "translucent", appearance: "inherit" };

function useHubData() {
  const [state, setState] = useState({ status: "loading", data: null, error: null });
  const load = () => {
    setState((s) => ({ ...s, status: "loading" }));
    fetch("./hub-data.json", { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error(`The hub's data file didn't load (the server answered ${r.status}).`);
        return r.json();
      })
      .catch((e) => {
        if (e instanceof TypeError) throw new Error("The hub couldn't reach its data file.");
        if (e instanceof SyntaxError) throw new Error("The hub's data file isn't valid: the server sent something else, such as a web page.");
        throw e;
      })
      .then((data) => setState({ status: "ready", data, error: null }))
      .catch((error) => setState((s) => ({ status: "error", data: s.data, error })));
  };
  useEffect(load, []);
  return { ...state, reload: load };
}

export function App() {
  const route = useRoute();
  const { status, data, error, reload } = useHubData();
  const section = route[0] || "";
  // Remount (and fade in) only when the section changes, so picking something inside a page keeps focus and state.
  const pageKey = section === "prototypes" && route[1] ? `prototypes/${route[1]}` : section;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pageKey]);
  useEffect(() => {
    const label = SECTIONS.find((s) => s.id === section)?.label || "Overview";
    const coreItem =
      section === "core" && route[2]
        ? Object.values(data?.core || {})
            .flat()
            .find((i) => i?.slug === route[2])?.title
        : null;
    const coreSection = section === "core" ? (route[1] || "heuristics").replace("-", " ") : null;
    const detail =
      section === "prototypes" && route[1]
        ? data?.projects.find((p) => p.slug === route[1])?.name
        : coreItem || (coreSection && coreSection[0].toUpperCase() + coreSection.slice(1));
    document.title = [detail, label, data?.title || "Design hub"].filter(Boolean).join(" · ");
  }, [route, section, data]);

  let page = null;
  if (data) {
    if (section === "prototypes" && route[1]) page = <PrototypeDetail slug={route[1]} />;
    else if (section === "prototypes") page = <Prototypes />;
    else if (section === "work") page = <Work />;
    else if (section === "tools") page = <Tools />;
    else if (section === "core") page = <Core section={route[1]} slug={route[2]} />;
    else page = <Overview />;
  }

  return (
    <Theme {...THEME}>
      <HubData.Provider value={data}>
        <Box minHeight="100vh">
          <Box asChild px="5" pt="4">
            <header>
              <Container size="4">
                <Flex align="center" justify="between" gap="4" wrap="wrap">
                  <Flex align="baseline" gap="3">
                    <Heading as="h1" size="5">
                      {data?.title || "Design hub"}
                    </Heading>
                    {data && (
                      <Text size="1" color="gray">
                        Updated {timeAgo(data.generatedAt)}
                      </Text>
                    )}
                  </Flex>
                  <Button
                    variant="ghost"
                    highContrast
                    color="gray"
                    onClick={reload}
                    loading={status === "loading" && Boolean(data)}
                    aria-label="Refresh the hub's data"
                  >
                    <ReloadIcon aria-hidden /> Refresh
                  </Button>
                </Flex>
                <TabNav.Root mt="3" aria-label="Sections">
                  {SECTIONS.map((s) => (
                    <TabNav.Link key={s.id} href={href(s.id)} active={section === s.id}>
                      {s.label}
                    </TabNav.Link>
                  ))}
                </TabNav.Root>
              </Container>
            </header>
          </Box>

          <Box asChild px="5">
            <main>
              <Container size="4">
                <Section size="1">
                  {status === "error" && (
                    <Callout.Root color="red" mb="4" role="alert" highContrast>
                      <Callout.Icon>
                        <ExclamationTriangleIcon />
                      </Callout.Icon>
                      <Callout.Text>
                        {error?.message} Check that the hub's server is still running (<Code highContrast>npm run dev</Code>), or rebuild it with{" "}
                        <Code highContrast>npm run build</Code> if it's hosted, then press Refresh.
                      </Callout.Text>
                    </Callout.Root>
                  )}
                  {!data && status === "loading" && (
                    <Flex align="center" justify="center" gap="2" py="9">
                      <Spinner />
                      <Text color="gray">Loading the hub…</Text>
                    </Flex>
                  )}
                  {page && (
                    <Box key={pageKey} className="hub-page">
                      {page}
                    </Box>
                  )}
                </Section>
              </Container>
            </main>
          </Box>
        </Box>
      </HubData.Provider>
    </Theme>
  );
}
