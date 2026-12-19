import { useEffect, useState } from "react";
import { Avatar, Box, Callout, Code, Container, Dialog, Flex, IconButton, Spinner, Text, Theme, Tooltip, VisuallyHidden } from "@radix-ui/themes";
import {
  CheckboxIcon,
  ComponentInstanceIcon,
  HamburgerMenuIcon,
  MoonIcon,
  SunIcon,
  ExclamationTriangleIcon,
  HomeIcon,
  LayersIcon,
  MixIcon,
  ReaderIcon,
  ReloadIcon,
} from "@radix-ui/react-icons";
import { HubData } from "./components/shared.jsx";
import { BranchNav } from "./components/BranchNav.jsx";
import { href, timeAgo, useAppearance, useRoute } from "./lib.js";
import { Overview } from "./pages/Overview.jsx";
import { Prototypes, PrototypeDetail } from "./pages/Prototypes.jsx";
import { Concept } from "./pages/Concept.jsx";
import { Work } from "./pages/Work.jsx";
import { Roadmap } from "./pages/Roadmap.jsx";
import { Marketing } from "./pages/Marketing.jsx";
import { Tools } from "./pages/Tools.jsx";
import { Core } from "./pages/Core.jsx";
import { CoverScreen } from "./covers/SampleScreens.jsx";

const SECTIONS = [
  { id: "", label: "Overview", icon: HomeIcon },
  { id: "roadmap", label: "Roadmap", icon: MixIcon },
  { id: "prototypes", label: "Prototypes", icon: LayersIcon, countLabel: "in flight", count: (d) => d.projects.filter((p) => p.phase !== "done").length },
  { id: "work", label: "Work", icon: CheckboxIcon, countLabel: "open", count: (d) => d.work.items.length },
  { id: "marketing", label: "Marketing", icon: MixIcon },
  { id: "tools", label: "Tools", icon: MixIcon, countLabel: "tools", count: (d) => d.tools.length },
  { id: "core", label: "Roots", icon: ReaderIcon },
];

function Brand({ title }) {
  return (
    <Flex align="center" gap="3" asChild>
      <a href={href("")} className="hub-brand">
        <Avatar size="3" variant="solid" fallback={<ComponentInstanceIcon />} aria-hidden />
        <Box>
          <Text as="div" size="3" weight="bold">
            {title || "Canopy"}
          </Text>
          <Text as="div" size="1" color="gray">
            in:bedded design
          </Text>
        </Box>
      </a>
    </Flex>
  );
}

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
  const full = !!SECTIONS.find((s) => s.id === section)?.full;
  // Remount (and fade in) only when the section changes, so picking something inside a page keeps focus and state.
  const pageKey = section === "prototypes" && route[1] ? route.slice(0, 4).join("/") : section;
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
    const coreSection = section === "core" ? (route[1] || "design-system").replace("-", " ") : null;
    const detail =
      section === "prototypes" && route[1]
        ? data?.projects.find((p) => p.slug === route[1])?.name
        : coreItem || (coreSection && coreSection[0].toUpperCase() + coreSection.slice(1));
    document.title = [detail, label, data?.title || "Canopy"].filter(Boolean).join(" · ");
  }, [route, section, data]);

  let page = null;
  if (data) {
    if (section === "prototypes" && route[1] === "phase") page = <Prototypes key={route[2]} phase={route[2]} />;
    else if (section === "prototypes" && route[1] && route[2] === "concept") page = <Concept key={route[3]} slug={route[1]} concept={route[3]} />;
    else if (section === "prototypes" && route[1]) page = <PrototypeDetail slug={route[1]} />;
    else if (section === "prototypes") page = <Prototypes />;
    else if (section === "work") page = <Work />;
    else if (section === "roadmap") page = <Roadmap />;
    else if (section === "marketing") page = <Marketing />;
    else if (section === "tools") page = <Tools />;
    else if (section === "core") page = <Core section={route[1]} slug={route[2]} />;
    else if (section === "icons") page = <Core section="icons" />; // Icons live in the CORE; old links still work.
    else page = <Overview />;
  }

  // Phones get the branch tree in a menu; it closes when you pick a page.
  const [menuOpen, setMenuOpen] = useState(false);
  const routeKey = route.join("/");
  useEffect(() => setMenuOpen(false), [routeKey]);

  const updated = data ? timeAgo(data.generatedAt) : "";
  const [appearance, setAppearance] = useAppearance();
  const next = appearance === "dark" ? "light" : "dark";
  const themeToggle = (
    <Tooltip content={`Switch to ${next} mode`}>
      <IconButton variant="ghost" color="gray" highContrast aria-label={`Switch to ${next} mode`} onClick={() => setAppearance(next)}>
        {appearance === "dark" ? <SunIcon /> : <MoonIcon />}
      </IconButton>
    </Tooltip>
  );
  const refresh = (
    <Tooltip content={updated ? `Updated ${updated}. Refresh` : "Refresh"}>
      <IconButton
        variant="ghost"
        color="gray"
        highContrast
        onClick={reload}
        loading={status === "loading" && Boolean(data)}
        aria-label="Refresh the hub's data"
      >
        <ReloadIcon />
      </IconButton>
    </Tooltip>
  );

  // Cover screens for capture-covers.mjs: one screen, no shell, always light.
  if (section === "cover") {
    return (
      <Theme {...THEME} appearance="light">
        <CoverScreen slug={route[1]} />
      </Theme>
    );
  }

  return (
    <Theme {...THEME}>
      <HubData.Provider value={data}>
        <Flex minHeight="100vh" className="hub-app">
          {/* Sidebar, from md up */}
          <Box asChild display={{ initial: "none", md: "block" }} flexShrink="0" width="248px" className="hub-sidebar">
            <aside>
              <Flex direction="column" gap="5" p="4" height="100%">
                <Brand title={data?.title} />
                <nav aria-label="Sections">
                  <BranchNav route={route} data={data} />
                </nav>
                <Flex mt="auto" align="center" justify="between" gap="2">
                  <Text size="1" color="gray">
                    {updated ? `Updated ${updated}` : ""}
                  </Text>
                  <Flex gap="3" align="center">
                    {themeToggle}
                    {refresh}
                  </Flex>
                </Flex>
              </Flex>
            </aside>
          </Box>

          <Box flexGrow="1" minWidth="0">
            {/* Top bar, below md */}
            <Box display={{ initial: "block", md: "none" }} px="4" pt="4">
              <Flex align="center" justify="between">
                <Brand title={data?.title} />
                <Flex gap="3" align="center">
                  {themeToggle}
                  {refresh}
                  <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
                    <Dialog.Trigger>
                      <IconButton variant="soft" color="gray" highContrast aria-label="Open the menu">
                        <HamburgerMenuIcon />
                      </IconButton>
                    </Dialog.Trigger>
                    <Dialog.Content align="start" maxWidth="85vw" className="hub-drawer" aria-describedby={undefined}>
                      <VisuallyHidden>
                        <Dialog.Title>Menu</Dialog.Title>
                      </VisuallyHidden>
                      <Flex direction="column" gap="5">
                        <Brand title={data?.title} />
                        <nav aria-label="Sections">
                          <BranchNav route={route} data={data} />
                        </nav>
                      </Flex>
                    </Dialog.Content>
                  </Dialog.Root>
                </Flex>
              </Flex>

            </Box>

            <Box asChild px={full ? "0" : { initial: "4", md: "7" }} py={full ? "0" : { initial: "5", md: "7" }}>
              <main>
                <Container size="4" className={full ? "hub-full" : undefined}>
                  {status === "error" && (
                    <Callout.Root mb="4" role="alert" highContrast>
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
                </Container>
              </main>
            </Box>
          </Box>
        </Flex>
      </HubData.Provider>
    </Theme>
  );
}
