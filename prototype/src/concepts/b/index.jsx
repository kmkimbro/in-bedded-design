import { useEffect, useRef, useState } from "react";
import { Badge, Box, Button, Flex, Select, Separator, Text } from "@radix-ui/themes";
import { Toast } from "radix-ui";
import { COLUMNS, FILES, FIXTURES, ROWS, isUpcoming, plural, sortRows } from "./data.js";
import { DRAFT_KEY, UNDO_TOAST_MS } from "./timing.js";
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

// Which column set and rows a file uses. Pasted rows use the tidy rows.
const columnsKeyFor = (f) => (f.kind === "export" ? "export" : f.fixture === "messy" ? "messy" : "spreadsheet");
const sourceRows = (f, tab) => (f.fixture === "messy" ? FIXTURES.messy.rows(tab) : ROWS);
const freshRows = (f = FILES.spreadsheet, tab = "Bookings") =>
  sortRows(sourceRows(f, tab)).map((r) => ({ mergeInto: null, ...r, included: true, conflict: false }));

// Draft import (states.md row 48, H-012): kept in localStorage so leaving, closing the tab or a reload doesn't lose it.
const readDraft = () => {
  try {
    return JSON.parse(localStorage.getItem(DRAFT_KEY)) ?? null;
  } catch {
    return null;
  }
};
const writeDraft = (d) => {
  try {
    d ? localStorage.setItem(DRAFT_KEY, JSON.stringify(d)) : localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* storage blocked: the draft stays in memory only */
  }
};
/** What a draft holds, in words, so discarding it can name what's lost (H-003). */
export const draftSummary = (d) => {
  const cols = COLUMNS[columnsKeyFor(d.file)];
  const original = Object.fromEntries(sourceRows(d.file, d.tab).map((r) => [r.id, r]));
  return {
    changedColumns: cols.filter((c) => d.mapping[c.id] !== c.guess).length,
    matchedColumns: cols.filter((c) => d.mapping[c.id] !== "skip").length,
    totalColumns: cols.length,
    fixed: d.rows.filter((r) => original[r.id]?.problem && !r.problem && r.included).length,
    leftOut: d.rows.filter((r) => !r.included).length,
    rows: d.rows.length,
  };
};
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
  const [fixture, setFixture] = useState("tidy");
  const fixtureRef = useRef("tidy");
  const lastState = useRef("home-empty");
  const [tab, setTab] = useState("Bookings");
  const [file, setFile] = useState(FILES.spreadsheet);
  const [mapping, setMapping] = useState(() => guessMapping("spreadsheet"));
  const [rows, setRows] = useState(() => freshRows());
  const [draft, setDraft] = useState(readDraft);
  const [failedIds, setFailedIds] = useState([]);
  const [importStatus, setImportStatus] = useState("running");
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [clients, setClients] = useState([]);
  const [clientsStatus, setClientsStatus] = useState("default");
  const [importInfo, setImportInfo] = useState(null);
  const [job, setJob] = useState(null);
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const columnsKey = columnsKeyFor(file);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Save the draft import on every change while matching or checking rows (H-012). Not after a partial failure:
  // by then the rest is imported, and the failed rows stay on the review screen.
  useEffect(() => {
    if ((screen === "match" || screen === "review") && failedIds.length === 0) {
      const d = { file, tab, mapping, rows, step: screen, savedAt: new Date().toISOString() };
      setDraft(d);
      writeDraft(d);
    }
  }, [screen, file, tab, mapping, rows, failedIds]);
  const clearDraft = () => {
    setDraft(null);
    writeDraft(null);
  };
  const resumeDraft = () => {
    stopTimers();
    const fx = draft.file.fixture === "messy" ? "messy" : "tidy";
    fixtureRef.current = fx;
    setFixture(fx);
    setFile(draft.file);
    setSource(draft.file.kind === "export" ? "export" : "spreadsheet");
    setTab(draft.tab);
    setMapping(draft.mapping);
    setRows(draft.rows);
    setFailedIds([]);
    setScreen(draft.step);
  };
  const discardDraft = () => {
    const name = draft.file.name;
    clearDraft();
    setHomeStatus("empty");
    notify(`Import of ${name} discarded. Your file isn't changed.`);
  };
  const stopTimers = () => {
    clearTimeout(timer.current);
    clearInterval(timer.current);
  };

  const notify = (message, undo) => setToast({ id: Date.now(), message, undo });

  // Step 1: pretend to read the file.
  const chooseFile = (f = source === "export" ? FILES.export : FIXTURES[fixtureRef.current].file) => {
    stopTimers();
    setFile(f);
    setUploadStatus("reading");
    setScreen("upload");
    timer.current = setTimeout(() => {
      setMapping(guessMapping(columnsKeyFor(f)));
      setTab("Bookings");
      setRows(freshRows(f, "Bookings"));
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
    clearDraft();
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
    "match-messy": ["4 · Match columns, messy sheet", () => go("match", { fixture: "messy" })],
    review: ["4 · Check rows", () => go("review")],
    "review-messy": ["4 · Check rows, messy sheet", () => go("review", { fixture: "messy" })],
    importing: ["4 · Importing", () => go("importing")],
    "import-failed": ["4 · Import stopped, connection lost", () => go("importing", { outcome: "failed" })],
    "import-partial": ["4 · Import partly failed", () => go("importing", { outcome: "partial" })],
    clients: ["6 · Clients after import, with Undo", () => go("clients")],
    "clients-loading": ["6 · Clients loading", () => go("clients", { clients: "loading" })],
    "clients-error": ["6 · Clients didn't load", () => go("clients", { clients: "error" })],
    "clients-nojobs": ["6 · No upcoming jobs", () => go("clients", { noJobs: true })],
    job: ["6 · Next job open", () => go("job")],
    "resume-match": ["7 · Come back mid-import (was matching)", () => go("home", { draft: "match" })],
    "resume-review": ["7 · Come back mid-import (was checking rows)", () => go("home", { draft: "review" })],
  };

  function go(target, opts = {}) {
    stopTimers();
    setToast(null);
    if (opts.fixture) {
      fixtureRef.current = opts.fixture;
      setFixture(opts.fixture);
    }
    const src = opts.source ?? "spreadsheet";
    const f = src === "export" ? FILES.export : FIXTURES[fixtureRef.current].file;
    const base = freshRows(f, "Bookings");
    setTab("Bookings");
    setSource(src);
    setFile(f);
    setUploadStatus(opts.upload ?? "default");
    setHomeStatus(opts.home ?? "empty");
    setFailedIds([]);
    setRows(base);
    const map = guessMapping(columnsKeyFor(f));
    if (opts.noName) COLUMNS[columnsKeyFor(f)].forEach((c) => ["name", "first", "last"].includes(c.guess) && (map[c.id] = "skip"));
    setMapping(map);
    if (opts.draft) {
      // Prototype: an import someone left part way. On "review" they'd fixed one row and left two out.
      let draftRows = base;
      if (opts.draft === "review") {
        const firstDate = base.find((r) => r.problem?.kind === "date");
        const outIds = base.filter((r) => !r.problem && !isUpcoming(r)).slice(-2).map((r) => r.id);
        draftRows = base.map((r) =>
          r.id === firstDate?.id ? { ...r, problem: null } : outIds.includes(r.id) ? { ...r, included: false } : r,
        );
      }
      const savedAt = new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString();
      const d = { file: f, tab: "Bookings", mapping: map, rows: draftRows, step: opts.draft, savedAt };
      setDraft(d);
      writeDraft(d);
    } else {
      clearDraft();
    }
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
      body = (
        <Home
          status={homeStatus}
          draft={draft}
          draftSummary={draft && draftSummary(draft)}
          onResume={resumeDraft}
          onDiscard={discardDraft}
          onStart={() => setScreen("source")}
          onRetry={() => setHomeStatus("empty")}
        />
      );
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
          rows={rows}
          tabs={file.fixture === "messy" ? FIXTURES.messy.tabs : null}
          tab={tab}
          tabCounts={file.fixture === "messy" ? { Bookings: FIXTURES.messy.rows("Bookings").length, "Old clients": FIXTURES.messy.rows("Old clients").length, both: FIXTURES.messy.rows("both").length } : null}
          onTabChange={(t) => {
            setTab(t);
            setRows(freshRows(file, t));
          }}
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
    <Toast.Provider swipeDirection="down" duration={UNDO_TOAST_MS}>
      <Box className="b-root">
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
              onValueChange={(v) => {
                lastState.current = v;
                STATES[v]?.[1]();
              }}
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
            <Text as="label" htmlFor="b-fixture" size="1" color="gray">
              Test file
            </Text>
            <Select.Root
              value={fixture}
              size="1"
              onValueChange={(v) => {
                fixtureRef.current = v;
                setFixture(v);
                // Show the same state again with the other file.
                STATES[lastState.current]?.[1]();
              }}
            >
              <Select.Trigger id="b-fixture" variant="soft" color="gray" />
              <Select.Content>
                {Object.entries(FIXTURES).map(([k, fx]) => (
                  <Select.Item key={k} value={k}>
                    {fx.label}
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
