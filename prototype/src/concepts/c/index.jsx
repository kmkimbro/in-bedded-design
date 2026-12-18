import { forwardRef, useCallback, useState } from "react";
import { Badge, Box, Button, Container, Flex, Select, Text } from "@radix-ui/themes";
import { Toast } from "radix-ui";
import { INBOXES } from "./data.js";
import { Home } from "./Home.jsx";
import { Connect } from "./Connect.jsx";
import { Scan } from "./Scan.jsx";
import { Review } from "./Review.jsx";
import { Clients, JobDetail } from "./Clients.jsx";
import { AddByHand } from "./AddByHand.jsx";
import "./c.css";

/**
 * How long the Undo toast stays on screen (critique C-3). A display time, not a motion duration, so it isn't one of
 * motion.css's --duration-* tokens. TOKEN GAP: the CORE has no token for "how long a message with Undo stays";
 * named here once instead of a raw number, and logged for the CORE to adopt a shared value (B's toast should use it too).
 */
export const UNDO_TOAST_DURATION_MS = 8000;

const freshRows = (inbox = "tidy") => INBOXES[inbox].rows.map((r) => ({ ...r, included: true, checked: false }));

const NO_CONNECTIONS = {
  email: { provider: "gmail", status: "idle" },
  gallery: { provider: "pixieset", status: "idle" },
};
const BOTH_CONNECTED = {
  email: { provider: "gmail", status: "connected" },
  gallery: { provider: "pixieset", status: "connected" },
};

// Prototype-only jumps to every state this concept touches (states.md row numbers in brackets).
const PRESETS = {
  "home-loading": { label: "Home: loading (row 4)" },
  "home-empty": { label: "Home: first use, empty (row 5)" },
  "home-error": { label: "Home: didn't load (row 7)" },
  "connect-default": { label: "Connect: nothing connected (row 36)" },
  "connect-denied": { label: "Connect: access not allowed (row 39)" },
  "connect-unsupported": { label: "Connect: tool not supported (row 41)" },
  "connect-connected": { label: "Connect: both connected (row 38)" },
  "connect-member": { label: "Connect: team member, no permission (row 40)" },
  "scan-run": { label: "Scan: running (row 37 / H-002)" },
  "scan-error": { label: "Scan: stopped with an error" },
  "scan-none": { label: "Scan: found nobody (empty)" },
  "review-default": { label: "Review found clients (row 17)" },
  "review-partial": { label: "Review: adding fails for 2 (row 24)" },
  "manual-empty": { label: "Add without connecting: blank (decline path)" },
  "manual-filled": { label: "Add without connecting: pasted list" },
  "clients-manual": { label: "Clients added by hand (decline path)" },
  "clients-success": { label: "Clients and next job (rows 23, 42)" },
  "clients-loading": { label: "Clients: loading (row 43)" },
  "clients-nojobs": { label: "Clients: no upcoming jobs (row 44)" },
  "clients-error": { label: "Clients: didn't load (row 46)" },
};

export function ConceptC() {
  const [inbox, setInbox] = useState("tidy"); // prototype-only test set: tidy | noisy (critique C-1)
  const [pasted, setPasted] = useState("");
  const [screen, setScreen] = useState("home");
  const [homeState, setHomeState] = useState("empty");
  const [connections, setConnections] = useState(NO_CONNECTIONS);
  const [role, setRole] = useState("owner");
  const [lookback, setLookback] = useState("12");
  const [scanVariant, setScanVariant] = useState("run");
  const [scanKey, setScanKey] = useState(0);
  const [rows, setRows] = useState(() => freshRows("tidy"));
  const [failNext, setFailNext] = useState(false);
  const [clientsState, setClientsState] = useState("ok");
  const [addedIds, setAddedIds] = useState([]);
  const [openJobId, setOpenJobId] = useState(null);
  const [preset, setPreset] = useState("");
  const [toast, setToast] = useState({ open: false, message: "", undo: null, key: 0 });

  const showToast = useCallback((message, undo) => {
    setToast((t) => ({ open: true, message, undo, key: t.key + 1 }));
  }, []);

  const go = (s) => {
    setScreen(s);
    setToast((t) => ({ ...t, open: false })); // an Undo only applies to the screen it came from
    window.scrollTo?.({ top: 0 });
  };

  const applyPreset = (key) => {
    setPreset(key);
    const [s, v] = key.split("-");
    setRole("owner");
    setFailNext(false);
    if (s === "manual") {
      setConnections(NO_CONNECTIONS);
      setPasted(v === "filled" ? "Hannah Lee, hannah.lee@example.com\nAlvarez family <marisol.alvarez@example.com>\nGrace O'Neill\nhello@printlab.example" : "");
      go("manual");
    }
    if (s === "home") {
      setConnections(NO_CONNECTIONS);
      setHomeState(v);
      setAddedIds([]);
      go("home");
    }
    if (s === "connect") {
      setConnections(
        v === "connected"
          ? BOTH_CONNECTED
          : v === "denied"
            ? { ...NO_CONNECTIONS, email: { provider: "gmail", status: "denied" } }
            : v === "unsupported"
              ? { ...NO_CONNECTIONS, gallery: { provider: "other", status: "idle" } }
              : NO_CONNECTIONS,
      );
      if (v === "member") setRole("member");
      go("connect");
    }
    if (s === "scan") {
      setConnections(BOTH_CONNECTED);
      setScanVariant(v);
      setScanKey((k) => k + 1);
      go("scan");
    }
    if (s === "review") {
      setConnections(BOTH_CONNECTED);
      setRows(freshRows(inbox));
      setFailNext(v === "partial");
      go("review");
    }
    if (s === "clients" && v === "manual") {
      setConnections({
        email: { provider: "gmail", status: "denied" },
        gallery: { provider: "pixieset", status: "idle" },
      });
      addManual([
        { name: "Hannah Lee", email: "hannah.lee@example.com" },
        { name: "Alvarez family", email: "marisol.alvarez@example.com" },
        { name: "Grace O'Neill", email: "" },
      ]);
      return;
    }
    if (s === "clients") {
      setConnections(BOTH_CONNECTED);
      const r = freshRows(inbox);
      setRows(r);
      setAddedIds(v === "nojobs" ? r.filter((x) => !x.job).map((x) => x.id) : r.map((x) => x.id));
      setClientsState(v === "success" || v === "nojobs" ? "ok" : v);
      go("clients");
    }
  };

  const startScan = () => {
    setScanVariant("run");
    setScanKey((k) => k + 1);
    setRows(freshRows(inbox));
    go("scan");
  };

  // The decline path (critique C-2): people typed or pasted by hand go straight into the client list.
  const addManual = (people) => {
    const r = people.map((p, i) => ({
      id: `manual-${i}`,
      name: p.name,
      email: p.email,
      source: "manual",
      job: null,
      confidence: "high",
      note: p.email || "Added by you. No email yet",
      evidence: "Added by you",
      included: true,
      checked: true,
    }));
    setRows(r);
    setAddedIds(r.map((x) => x.id));
    setClientsState("ok");
    go("clients");
  };

  const pickInbox = (v) => {
    setInbox(v);
    setRows(freshRows(v));
    if (screen === "review") go("review");
    if (screen === "clients" && rows.every((x) => x.source !== "manual")) setAddedIds(freshRows(v).map((x) => x.id));
  };

  const inboxRows = INBOXES[inbox].rows;

  const added = rows.filter((r) => addedIds.includes(r.id));

  return (
    <Toast.Provider swipeDirection="down" duration={UNDO_TOAST_DURATION_MS}>
      <Box className="concept-c">
        {/* Prototype-only control: jump to any state. Not product UI. */}
        <Flex align="center" gap="2" px="4" py="2" wrap="wrap" className="concept-c-protobar">
          <Badge color="gray" variant="outline" size="1">
            Prototype only
          </Badge>
          <Text as="label" size="1" color="gray" id="c-show-state">
            Show state
          </Text>
          <Select.Root value={preset} onValueChange={applyPreset} size="1">
            <Select.Trigger aria-labelledby="c-show-state" placeholder="Pick a state…" variant="soft" color="gray" />
            <Select.Content>
              {Object.entries(PRESETS).map(([k, p]) => (
                <Select.Item key={k} value={k}>
                  {p.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
          <Text as="label" size="1" color="gray" id="c-test-inbox">
            Test inbox
          </Text>
          <Select.Root value={inbox} onValueChange={pickInbox} size="1">
            <Select.Trigger aria-labelledby="c-test-inbox" variant="soft" color="gray" />
            <Select.Content>
              {Object.entries(INBOXES).map(([k, x]) => (
                <Select.Item key={k} value={k}>
                  {x.label} ({x.rows.length} people)
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </Flex>

        <Container size="2" px="4" py="5">
          {screen === "home" && (
            <Home
              state={homeState}
              onRetry={() => setHomeState("empty")}
              onStart={() => {
                setPreset("");
                go("connect");
              }}
            />
          )}
          {screen === "connect" && (
            <Connect
              connections={connections}
              setConnections={setConnections}
              role={role}
              lookback={lookback}
              setLookback={setLookback}
              onScan={startScan}
              onBack={() => go("home")}
              onManual={() => go("manual")}
              showToast={showToast}
            />
          )}
          {screen === "manual" && (
            <AddByHand text={pasted} setText={setPasted} onAdd={addManual} onBack={() => go("connect")} />
          )}
          {screen === "scan" && (
            <Scan
              key={scanKey}
              variant={scanVariant}
              lookback={lookback}
              connections={connections}
              total={inboxRows.length}
              emailTotal={inboxRows.filter((x) => x.source !== "gallery").length}
              galleryTotal={inboxRows.filter((x) => x.source !== "email").length}
              onReview={(found) => {
                // Stopped early: only the people found so far go to review.
                if (found < inboxRows.length) setRows(freshRows(inbox).slice(0, found));
                go("review");
              }}
              onRetry={() => {
                setScanVariant("run");
                setScanKey((k) => k + 1);
              }}
              onBackToConnect={() => go("connect")}
            />
          )}
          {screen === "review" && (
            <Review
              rows={rows}
              setRows={setRows}
              failNext={failNext}
              setFailNext={setFailNext}
              showToast={showToast}
              onDone={(ids) => {
                setAddedIds(ids);
                setClientsState("ok");
                go("clients");
              }}
              onBack={() => go("connect")}
            />
          )}
          {screen === "clients" && (
            <Clients
              state={clientsState}
              onRetry={() => setClientsState("ok")}
              clients={added}
              connections={connections}
              showToast={showToast}
              onRemoveAll={() => {
                const prev = addedIds;
                setAddedIds([]);
                setHomeState("empty");
                go("home");
                const byHand = rows.some((x) => prev.includes(x.id) && x.source === "manual");
                setTimeout(() => showToast(`Removed ${prev.length} clients${byHand ? " you added" : " added from your email and gallery tool"}.`, () => {
                  setAddedIds(prev);
                  go("clients");
                }));
              }}
              onOpenJob={(id) => {
                setOpenJobId(id);
                go("job");
              }}
              onAddJob={() => showToast("Prototype: adding a job by hand is Concept A's flow.", null)}
            />
          )}
          {screen === "job" && <JobDetail client={rows.find((r) => r.id === openJobId)} onBack={() => go("clients")} />}
        </Container>
      </Box>

      <Toast.Root
        key={toast.key}
        className="concept-c-toast motion-rise"
        open={toast.open}
        onOpenChange={(open) => setToast((t) => ({ ...t, open }))}
      >
        <Flex align="center" justify="between" gap="3">
          <Toast.Description asChild>
            <Text size="2">{toast.message}</Text>
          </Toast.Description>
          {toast.undo && (
            <Toast.Action asChild altText="Undo">
              <UndoButton onClick={() => toast.undo?.()} />
            </Toast.Action>
          )}
        </Flex>
      </Toast.Root>
      <Toast.Viewport className="concept-c-toast-viewport" />
    </Toast.Provider>
  );
}

const UndoButton = forwardRef(function UndoButton(props, ref) {
  return (
    <Button ref={ref} size="2" variant="soft" color="gray" highContrast {...props}>
      Undo
    </Button>
  );
});
