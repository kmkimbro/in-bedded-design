import { forwardRef, useCallback, useState } from "react";
import { Badge, Box, Button, Container, Flex, Select, Text } from "@radix-ui/themes";
import { Toast } from "radix-ui";
import { FOUND } from "./data.js";
import { Home } from "./Home.jsx";
import { Connect } from "./Connect.jsx";
import { Scan } from "./Scan.jsx";
import { Review } from "./Review.jsx";
import { Clients, JobDetail } from "./Clients.jsx";
import "./c.css";


const freshRows = () => FOUND.map((r) => ({ ...r, included: true, checked: false }));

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
  "clients-success": { label: "Clients and next job (rows 23, 42)" },
  "clients-loading": { label: "Clients: loading (row 43)" },
  "clients-nojobs": { label: "Clients: no upcoming jobs (row 44)" },
  "clients-error": { label: "Clients: didn't load (row 46)" },
};

// Toast display time (8000 below) is how long Undo stays reachable, not an animation duration.
export function ConceptC() {
  const [screen, setScreen] = useState("home");
  const [homeState, setHomeState] = useState("empty");
  const [connections, setConnections] = useState(NO_CONNECTIONS);
  const [role, setRole] = useState("owner");
  const [lookback, setLookback] = useState("12");
  const [scanVariant, setScanVariant] = useState("run");
  const [scanKey, setScanKey] = useState(0);
  const [rows, setRows] = useState(freshRows);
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
      setRows(freshRows());
      setFailNext(v === "partial");
      go("review");
    }
    if (s === "clients") {
      setConnections(BOTH_CONNECTED);
      const r = freshRows();
      setRows(r);
      setAddedIds(v === "nojobs" ? r.filter((x) => !x.job).map((x) => x.id) : r.map((x) => x.id));
      setClientsState(v === "success" || v === "nojobs" ? "ok" : v);
      go("clients");
    }
  };

  const startScan = () => {
    setScanVariant("run");
    setScanKey((k) => k + 1);
    setRows(freshRows());
    go("scan");
  };

  const added = rows.filter((r) => addedIds.includes(r.id));

  return (
    <Toast.Provider swipeDirection="down" duration={8000}>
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
              showToast={showToast}
            />
          )}
          {screen === "scan" && (
            <Scan
              key={scanKey}
              variant={scanVariant}
              lookback={lookback}
              connections={connections}
              onReview={(found) => {
                // Stopped early: only the people found so far go to review.
                if (found < FOUND.length) setRows(freshRows().slice(0, found));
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
                setTimeout(() => showToast(`Removed ${prev.length} clients added from your email and gallery tool.`, () => {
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
