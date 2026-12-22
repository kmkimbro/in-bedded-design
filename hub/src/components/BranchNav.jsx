import { Badge, Box, Flex, Text, VisuallyHidden } from "@radix-ui/themes";
import { HomeIcon, MixIcon, SpeakerLoudIcon } from "@radix-ui/react-icons";
import { PHASES, PHASE_LABEL, href, isWaiting } from "../lib.js";

/**
 * The sidebar, drawn as a branch graph, because that is how the work runs:
 * the CORE is main, every prototype branches off it and moves through the phases,
 * its pull request (Work) merges back into it as Shipped, and what it taught us comes back as CORE updates.
 * New branches start from the Roadmap: problems the roadmap planner found in calls, Slack and Linear.
 * A solid accent dot marks a stop where something waits on you.
 * Overview sits above the graph, and Tools and Marketing below it, since they are not steps in it.
 *
 * Each row has a rail with two lanes: main on the left, the branch on the right.
 * A lane can be empty, a line, a node or a small station on a line, a fork off main, or a merge back into it.
 * Composed from Radix layout, text and Badge; the lanes are drawn with tokens in hub.css.
 */
function Rail({ main, branch, waiting }) {
  return (
    <Box className="hub-rail" aria-hidden>
      {main !== "none" && (
        <span className="hub-lane" data-lane="main" data-start={main === "start" || undefined} data-end={main === "end" || main === "last" || undefined} />
      )}
      {(branch === "line" || branch === "node" || branch === "station" || branch === "end") && (
        <span className="hub-lane" data-lane="branch" data-end={branch === "end" || undefined} />
      )}
      {branch === "fork" && (
        <>
          <span className="hub-fork" />
          <span className="hub-lane" data-lane="branch" data-from-middle />
        </>
      )}
      {branch === "merge" && (
        <>
          <span className="hub-lane" data-lane="branch" data-end />
          <span className="hub-merge" />
        </>
      )}
      {(main === "node" || main === "start" || main === "end") && <span className="hub-node" data-lane="main" />}
      {(main === "station" || main === "last") && <span className="hub-node" data-lane="main" data-small data-waiting={waiting || undefined} />}
      {(branch === "node" || branch === "fork" || branch === "merge") && <span className="hub-node" data-lane="branch" />}
      {(branch === "station" || branch === "end") && <span className="hub-node" data-lane="branch" data-small data-waiting={waiting || undefined} />}
    </Box>
  );
}

function Count({ n, label }) {
  if (!n) return null;
  return (
    <Badge ml="auto" size="1" variant="soft" color="gray" highContrast radius="full" title={`${n} ${label}`}>
      {n}
      <VisuallyHidden> {label}</VisuallyHidden>
    </Badge>
  );
}

/** One row of the graph. Rows with a link are nav items; rows without one are notes on the graph. */
function Row({ to, active, current, main = "line", branch = "none", label, hint, count, countLabel, small, waiting }) {
  const content = (
    <>
      <Rail main={main} branch={branch} waiting={waiting} />
      <Flex align="center" gap="2" flexGrow="1" minWidth="0" py={small ? "1" : "2"} pr="3">
        <Text size={small ? "1" : "2"} weight={small ? (active ? "medium" : "regular") : "bold"} truncate>
          {label}
        </Text>
        {hint && (
          <Text size="1" color="gray" className="hub-rail-hint">
            {hint}
          </Text>
        )}
        {waiting && <VisuallyHidden>, needs you</VisuallyHidden>}
        <Count n={count} label={countLabel} />
      </Flex>
    </>
  );
  if (!to)
    return (
      <Flex align="stretch" className="hub-graph-row" data-note>
        {content}
      </Flex>
    );
  return (
    <Flex asChild align="stretch" className="hub-nav-item hub-graph-row" data-small={small || undefined}>
      <a href={to} aria-current={active ? "page" : undefined} data-active={active || undefined} data-current={current || undefined}>
        {content}
      </a>
    </Flex>
  );
}

function Plain({ to, active, icon: Icon, label, count, countLabel }) {
  return (
    <Flex asChild align="center" gap="3" px="3" py="2" className="hub-nav-item">
      <a href={to} aria-current={active ? "page" : undefined} data-active={active || undefined}>
        <Icon aria-hidden />
        <Text size="2" weight="bold">
          {label}
        </Text>
        <Count n={count} label={countLabel} />
      </a>
    </Flex>
  );
}

export const CORE_SECTIONS = [
  ["design-system", "Design system"],
  ["organisms", "Organisms"],
  ["icons", "Icons"],
  ["heuristics", "Heuristics"],
  ["personas", "Personas"],
  ["journeys", "Journeys"],
  ["research", "Research"],
  ["training", "Training"],
];

export function BranchNav({ route = [], data }) {
  const [section = "", sub, third] = route;
  const projects = data?.projects || [];
  const phases = PHASES.filter((p) => p !== "done");
  const inPhase = (p) => projects.filter((x) => x.phase === p).length;
  const waitingIn = (p) => projects.some((x) => x.phase === p && isWaiting(x));
  const openProposals = projects.flatMap((p) => p.proposals || []).filter((x) => !x.done).length;
  const live = projects.filter((p) => p.phase !== "done").length;
  const core = data?.core;
  const coreCount = (id) => (!core ? 0 : id === "design-system" ? core.designSystem?.components.length : id === "icons" ? 0 : (core[id] || []).length);
  const coreSub = section === "core" ? sub || "design-system" : section === "icons" ? "icons" : null;
  return (
    <Flex direction="column" gap="1">
      <Plain to={href("")} active={section === ""} icon={HomeIcon} label="Overview" />

      <Flex direction="column" mt="3">
        <Row to={href("core")} current={section === "core" || section === "icons"} main="start" label="Roots" hint="main" />
        {CORE_SECTIONS.map(([id, label]) => (
          <Row
            key={id}
            to={href("core", id)}
            active={coreSub === id}
            main="station"
            label={label}
            count={coreCount(id)}
            countLabel={label.toLowerCase()}
            small
          />
        ))}
        <Row
          to={href("roadmap")}
          active={section === "roadmap"}
          main="node"
          label="Roadmap"
          count={data?.roadmap?.items.length}
          countLabel="suggested"
        />
        <Row
          to={href("prototypes")}
          active={section === "prototypes" && !sub}
          current={section === "prototypes" && third !== "done"}
          branch="fork"
          label="Prototypes"
          count={live}
          countLabel="in flight"
        />
        {phases.map((p) => (
          <Row
            key={p}
            to={href("prototypes", "phase", p)}
            active={section === "prototypes" && sub === "phase" && third === p}
            branch="station"
            label={PHASE_LABEL[p]}
            count={inPhase(p)}
            countLabel={`in ${PHASE_LABEL[p]}`}
            waiting={waitingIn(p)}
            small
          />
        ))}
        <Row
          to={href("work")}
          active={section === "work"}
          branch="merge"
          label="Work"
          hint="PRs"
          count={data?.work?.items.length}
          countLabel="open"
        />
        <Row
          to={href("prototypes", "phase", "done")}
          active={section === "prototypes" && sub === "phase" && third === "done"}
          main="station"
          label="Shipped"
          count={inPhase("done")}
          countLabel="shipped"
          small
        />
        <Row
          to={href("core", "updates")}
          active={coreSub === "updates"}
          main="last"
          label="Roots updates"
          count={openProposals}
          countLabel="waiting on you"
          waiting={openProposals > 0}
          small
        />
      </Flex>

      <Flex direction="column" gap="1" mt="3">
        <Plain to={href("tools")} active={section === "tools"} icon={MixIcon} label="Tools" count={data?.tools.length} countLabel="tools" />
        <Plain to={href("marketing")} active={section === "marketing"} icon={SpeakerLoudIcon} label="Marketing" />
      </Flex>
    </Flex>
  );
}
