import { useEffect, useRef, useState } from "react";
import { Badge, Box, Button, Flex, Select, Separator, Text } from "@radix-ui/themes";
import { Toast } from "radix-ui";
import { COLUMNS, FILES, ROWS, isUpcoming, plural, sortRows } from "./data.js";
import { AddByHand, Home, Source } from "./start.jsx";
import { Upload } from "./upload.jsx";
import { Match } from "./match.jsx";
import { Review, importable } from "./review.jsx";
import { Importing } from "./importing.jsx";
import { Clients, Job } from "./clients.jsx";
import "./b.css";

/**
 * Concept B: "Drop in your spreadsheet".
 * Bet: import is the problem. If the spreadsheet comes in with no retyping, everything else follows.
 * Flow: empty product → where do your clients live → add file → match columns → check rows → import → clients and next job.
 */

// Prototype timings only: they fake a server. They are not UI motion and are never shown as animation.
const FAKE_READ_MS = 1200;
const FAKE_TICK_MS = 90;

const freshRows = () => sortRows(ROWS).map((r) => ({ ...r, included: true, conflict: false }));
const guessMapping = (key) => Object.fromEntries(COLUMNS[key].map((c) => [c.id, c.guess]));
const ORIGIN = {
  spreadsheet: "Brought in from your spreadsheet. Nothing here was retyped.",
  export: "Brought in from your old app's export. Nothing here was retyped.",
  pasted: "Brought in from the rows you pasted. Nothing here was retyped.",
  fresh: "Added by hand.",
};

export function ConceptB() {
  const [screen, setScreen] = useState("home");
  const [homeStatus, setHomeStatus] = useState("empty");
  const [source, setSource] = useState("spreadsheet");
  const [tool, setTool] = useState("");
  const [uploadStatus, setUploadStatus] = useState("default");
  const [file, setFile] = useState(FILES.spreadsheet);
  const [mapping, setMapping] = useState(() => guessMapping("spreadsheet"));
  const [rows, setRows] = useState(freshRows);
  const [failedIds, setFailedIds] = useState([]);
  const [importStatus, setImportStatus] = useState("running");
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [clients, setClients] = useState([]);
  const [clientsStatus, setClientsStatus] = useState("default");
  const [importInfo, setImportInfo] = useState(null);
  const [job, setJob] = useState(null);
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const columnsKey = file.kind === "export" ? "export" : "spreadsheet";

  useEffect(() => () => clearTimeout(timer.current), []);
  const stopTimers = () => {
    clearTimeout(timer.current);
    clearInterval(timer.current);
  };

  const notify = (message, undo) => setToast({ id: Date.now(), message, undo });

  // Step 1: pretend to read the file.
  const chooseFile = (f = source === "export" ? FILES.export : FILES.spreadsheet) => {
    stopTimers();
    setFile(f);
    setUploadStatus("reading");
    setScreen("upload");
    timer.current = setTimeout(() => {
      setMapping(guessMapping(f.kind === "export" ? "export" : "spreadsheet"));
      setRows(freshRows());
      setUploadStatus("default");
      setScreen("match");
    }, FAKE_READ_MS);
  };

  // Import: fake progress, then the outcome. `outcome` is only set by the prototype state picker.
  const runImport = (ids, outcome = "ok", onDone) => {
    stopTimers();
    setImportStatus("running");
    setProgress({ done: 0, total: ids.length });
    setScreen("importing");
    let done = 0;
    timer.current = setInterval(() => {
      done = Math.min(ids.length, done + 2);
      setProgress({ done, total: ids.length });
      if (outcome === "failed" && done >= Math.floor(ids.length / 2)) {
        clearInterval(timer.current);
        setImportStatus("failed");
        return;
      }
      if (done >= ids.length) {
        clearInterval(timer.current);
        onDone();
      }
    }, FAKE_TICK_MS);
  };

  const finishImport = (newRows, outcome, fileName = file.name) => {
    const toImport = newRows.filter(importable);
    const conflictIds = outcome === "partial" ? toImport.filter((r) => !isUpcoming(r) && r.date).slice(0, 2).map((r) => r.id) : [];
    const imported = toImport.filter((r) => !conflictIds.includes(r.id));
    setClients((cs) => [...cs.filter((c) => !imported.some((i) => i.id === c.id)), ...imported]);
    const info = {
      ids: imported.map((r) => r.id),
      count: imported.length,
      jobs: imported.filter(isUpcoming).length,
      fileName,
      leftOut: newRows.filter((r) => !r.included).length,
    };
    setImportInfo(info);
    setClientsStatus("default");
    if (conflictIds.length) {
      setRows((rs) => rs.map((r) => (conflictIds.includes(r.id) ? { ...r, conflict: true } : r)));
      setFailedIds(conflictIds);
      setScreen("review");
    } else {
      setFailedIds([]);
      setScreen("clients");
    }
  };

  const startImport = (outcome = "ok") => {
    const ids = rows.filter(importable).map((r) => r.id);
    runImport(ids, outcome, () => finishImport(rows, outcome));
  };

  const retryFailed = (ids) => {
    runImport(ids, "ok", () => {
      const stillBad = rows.filter((r) => ids.includes(r.id) && r.conflict).map((r) => r.id);
      const good = rows.filter((r) => ids.includes(r.id) && !r.conflict && importable(r));
      setClients((cs) => [...cs, ...good]);
      setImportInfo((info) => ({
        ...info,
        ids: [...info.ids, ...good.map((r) => r.id)],
        count: info.count + good.length,
        jobs: info.jobs + good.filter(isUpcoming).length,
      }));
      const remaining = failedIds.filter((id) => !good.some((g) => g.id === id));
      setFailedIds(remaining);
      setScreen(remaining.length ? "review" : "clients");
      if (stillBad.length) notify(`${plural(stillBad.length, "row")} still use an email that's taken. Change it with Fix.`);
    });
  };

  const undoImport = () => {
    const before = { clients, importInfo };
    const removed = importInfo.ids;
    const left = clients.filter((c) => !removed.includes(c.id));
    setClients(left);
    setImportInfo(null);
    setHomeStatus("empty");
    setScreen(left.length ? "clients" : "home");
    // H-003 / BULK-ACTION-TABLE-04: confirmed with the count, then Undo.
    notify(`${plural(removed.length, "client")} removed`, () => {
      setClients(before.clients);
      setImportInfo(before.importInfo);
      setScreen("clients");
    });
  };

  // ---- Prototype-only state picker: every key state is one click away. ----
  const STATES = {
    "home-empty": ["3 · Empty product, first use", () => go("home", { home: "empty" })],
    "home-loading": ["3 · Empty product, loading", () => go("home", { home: "loading" })],
    "home-error": ["3 · Empty product, didn't load", () => go("home", { home: "error" })],
    source: ["4 · Where do your clients live?", () => go("source")],
    upload: ["4 · Add your spreadsheet", () => go("upload", { source: "spreadsheet" })],
    reading: ["4 · Reading the file", () => go("upload", { source: "spreadsheet", upload: "reading" })],
    "upload-error": ["4 · File can't be opened", () => go("upload", { source: "spreadsheet", upload: "error" })],
    "upload-empty": ["4 · File has no rows", () => go("upload", { source: "spreadsheet", upload: "empty" })],
    export: ["4 · Export from another app", () => go("upload", { source: "export" })],
    match: ["4 · Match columns", () => go("match")],
    "match-noname": ["4 · Match columns, no name column", () => go("match", { noName: true })],
    review: ["4 · Check rows", () => go("review")],
    importing: ["4 · Importing", () => go("importing")],
    "import-failed": ["4 · Import stopped, connection lost", () => go("importing", { outcome: "failed" })],
    "import-partial": ["4 · Import partly failed", () => go("importing", { outcome: "partial" })],
    clients: ["6 · Clients after import, with Undo", () => go("clients")],
    "clients-loading": ["6 · Clients loading", () => go("clients", { clients: "loading" })],
    "clients-error": ["6 · Clients didn't load", () => go("clients", { clients: "error" })],
    "clients-nojobs": ["6 · No upcoming jobs", () => go("clients", { noJobs: true })],
    job: ["6 · Next job open", () => go("job")],
  };

  function go(target, opts = {}) {
    stopTimers();
    setToast(null);
    const src = opts.source ?? "spreadsheet";
    const f = src === "export" ? FILES.export : FILES.spreadsheet;
    const base = freshRows();
    setSource(src);
    setFile(f);
    setUploadStatus(opts.upload ?? "default");
    setHomeStatus(opts.home ?? "empty");
    setFailedIds([]);
    setRows(base);
    const map = guessMapping(src === "export" ? "export" : "spreadsheet");
    if (opts.noName) map.c1 = "skip";
    setMapping(map);
    setClientsStatus(opts.clients ?? "default");
    if (target === "importing") {
      setClients([]);
      setImportInfo(null);
      const ids = base.filter(importable).map((r) => r.id);
      runImport(ids, opts.outcome ?? "ok", () => finishImport(base, opts.outcome ?? "ok", f.name));
      return;
    }
    if (target === "clients" || target === "job") {
      let imported = base.filter(importable);
      if (opts.noJobs) imported = imported.filter((r) => !isUpcoming(r));
      setClients(imported);
      setImportInfo({
        ids: imported.map((r) => r.id),
        count: imported.length,
        jobs: imported.filter(isUpcoming).length,
        fileName: f.name,
        leftOut: 0,
      });
      if (target === "job") setJob(imported.find(isUpcoming));
    } else {
      setClients([]);
      setImportInfo(null);
    }
    if (target === "upload" && opts.upload === "reading") {
      chooseFile(f);
      return;
    }
    setScreen(target);
  }

  let body;
  switch (screen) {
    case "home":
      body = <Home status={homeStatus} onStart={() => setScreen("source")} onRetry={() => setHomeStatus("empty")} />;
      break;
    case "source":
      body = (
        <Source
          value={source}
          onChange={setSource}
          onBack={() => setScreen(clients.length ? "clients" : "home")}
          onContinue={() => {
            setUploadStatus("default");
            setScreen(source === "fresh" ? "fresh" : "upload");
          }}
        />
      );
      break;
    case "fresh":
      body = (
        <AddByHand
          onBack={() => setScreen("source")}
          onSave={(form) => {
            const c = { id: Date.now(), name: form.name.trim(), email: form.email, phone: "", date: form.date || null, type: form.type, location: "", notes: "", origin: "fresh" };
            setClients((cs) => [...cs, c]);
            setImportInfo(null);
            setClientsStatus("default");
            setScreen("clients");
            notify(`${c.name} added`);
          }}
        />
      );
      break;
    case "upload":
      body = (
        <Upload
          source={source}
          status={uploadStatus}
          fileName={file.name}
          tool={tool}
          onToolChange={setTool}
          onChooseFile={() => chooseFile()}
          onPaste={() => chooseFile(FILES.pasted)}
          onCancel={() => {
            stopTimers();
            setUploadStatus("default");
          }}
          onBack={() => {
            setUploadStatus("default");
            setScreen("source");
          }}
        />
      );
      break;
    case "match":
      body = (
        <Match
          columns={COLUMNS[columnsKey]}
          mapping={mapping}
          onChange={(id, v) => setMapping((m) => ({ ...m, [id]: v }))}
          onContinue={() => setScreen("review")}
          onBack={() => setScreen("upload")}
          fileName={file.name}
          rowCount={rows.length}
        />
      );
      break;
    case "review":
      body = (
        <Review
          key={failedIds.join(",")}
          rows={rows}
          setRows={setRows}
          fileName={file.name}
          failedIds={failedIds}
          notify={notify}
          onImport={() => startImport()}
          onRetryFailed={retryFailed}
          onBack={() => (failedIds.length ? setScreen("clients") : setScreen("match"))}
        />
      );
      break;
    case "importing":
      body = (
        <Importing
          status={importStatus}
          done={progress.done}
          total={progress.total}
          fileName={file.name}
          onRetry={() => startImport()}
          onBack={() => setScreen("review")}
        />
      );
      break;
    case "clients":
      body = (
        <Clients
          clients={clients}
          status={clientsStatus}
          importInfo={importInfo}
          onUndoImport={undoImport}
          onOpenJob={(c) => {
            setJob(c);
            setScreen("job");
          }}
          onAddClient={() => {
            setSource("fresh");
            setScreen("fresh");
          }}
          onRetry={() => setClientsStatus("default")}
        />
      );
      break;
    case "job":
      body = job && <Job client={job} origin={ORIGIN[job.origin ?? file.kind]} onBack={() => setScreen("clients")} />;
      break;
    default:
      body = null;
  }

  return (
    <Toast.Provider swipeDirection="down">
      <Box>
        {/* Prototype only: not product UI. */}
        <Box className="b-proto">
          <Flex align="center" gap="2" px="4" py="2" wrap="wrap">
            <Badge color="gray" variant="soft">
              Prototype only
            </Badge>
            <Text as="label" htmlFor="b-state" size="1" color="gray">
              Show state
            </Text>
            <Select.Root
              value=""
              size="1"
              onValueChange={(v) => STATES[v]?.[1]()}
            >
              <Select.Trigger id="b-state" variant="soft" color="gray" placeholder="Jump to a state" />
              <Select.Content>
                {Object.entries(STATES).map(([k, [label]]) => (
                  <Select.Item key={k} value={k}>
                    {label}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Root>
          </Flex>
          <Separator size="4" />
        </Box>
        {body}
      </Box>

      {toast && (
        <Toast.Root key={toast.id} className="b-toast motion-rise" onOpenChange={(o) => !o && setToast(null)}>
          <Flex align="center" justify="between" gap="3">
            <Toast.Title asChild>
              <Text size="2">{toast.message}</Text>
            </Toast.Title>
            {toast.undo && (
              <Toast.Action asChild altText="Undo">
                <Button
                  size="2"
                  variant="soft"
                  onClick={() => {
                    toast.undo();
                    setToast(null);
                  }}
                >
                  Undo
                </Button>
              </Toast.Action>
            )}
          </Flex>
        </Toast.Root>
      )}
      <Toast.Viewport className="b-toast-viewport" />
    </Toast.Provider>
  );
}
