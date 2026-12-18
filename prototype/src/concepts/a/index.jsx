import { useCallback, useEffect, useRef, useState } from "react";
import { AlertDialog, Badge, Box, Button, Flex, Select, Separator, Text } from "@radix-ui/themes";
import { CalendarIcon } from "@radix-ui/react-icons";
import { IMPORTED_CLIENT_COUNT, SAMPLE_DRAFT, SAMPLE_JOBS, byDate, formatDate, typeLabel } from "./data.js";
import { AppHeader, EmptyState, Home, JobDetail, LoadError, LoadingHome } from "./Home.jsx";
import { JobForm } from "./JobForm.jsx";
import { HistoryDialog } from "./HistoryDialog.jsx";
import { setupSteps } from "./SetupProgress.jsx";

/**
 * Concept A: "Next job first".
 * Bet: setup is the problem, so skip it. The only question at the start is the next job (who, when, what kind).
 * Value shows straight away (the job, its prep steps and a reminder), and history comes later through a light,
 * optional setup checklist (NOT IN SYSTEM, candidate organism). Journey stages 3, 6 and 7.
 */

// Prototype-only "Show state" options. Each maps to states.md rows.
const STATES = [
  { group: "First look (stage 3)", items: [
    ["first-loading", "Loading the new account (row 4)"],
    ["first-empty", "Empty: new account (row 5)"],
    ["first-error", "Account didn't load (row 7)"],
  ] },
  { group: "Next job form (stage 3 → 6)", items: [
    ["form-default", "Form: default"],
    ["form-errors", "Form: missing name and date"],
    ["form-saving", "Form: saving"],
    ["form-offline", "Form: couldn't save, offline (row 57)"],
    ["form-another-saved", "Form: one saved, adding the next"],
  ] },
  { group: "First real job (stage 6)", items: [
    ["home-first", "First job saved (success)"],
    ["home-several", "Several upcoming jobs (row 42)"],
    ["home-loading", "Jobs loading (row 43)"],
    ["home-nojobs", "Clients but no upcoming jobs (row 44)"],
    ["home-error", "Jobs didn't load (row 46)"],
  ] },
  { group: "Rest of week one (stage 7)", items: [
    ["week-partial", "Setup half done (row 47)"],
    ["week-draft", "Back after leaving a job unsaved (row 48)"],
    ["week-setup-loading", "Setup progress loading (row 52)"],
    ["week-gallery-error", "Gallery tool didn't connect (row 39)"],
    ["week-import-preview", "Past clients imported: what came in (H-013)"],
    ["week-import-error", "Past-clients file can't be read (row 12)"],
    ["week-hidden", "Setup progress hidden (row 51)"],
    ["week-complete", "Setup complete (row 50)"],
  ] },
];

const fresh = () => ({
  screen: "home", // loading | error | home | form | job
  formMode: "first",
  formInitial: null,
  formPreset: null,
  jobs: [],
  importedCount: 0,
  history: "none", // none | imported | asyougo
  gallery: "idle", // idle | connecting | connected | error
  listState: "ok",
  setupLoading: false,
  setupHidden: false,
  setupFinished: false,
  flash: null,
  draft: null,
  openJobId: null,
  tab: "jobs",
  lastSaved: null, // the job just saved with "Save and add another", shown on the next blank form
});

let nextId = 10;

export function ConceptA() {
  const [s, setS] = useState(() => ({ ...fresh(), screen: "loading" }));
  const [picked, setPicked] = useState("first-empty");
  const [formKey, setFormKey] = useState(0);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyStart, setHistoryStart] = useState(null);
  const [confirmUndoImport, setConfirmUndoImport] = useState(false);
  const fail = useRef({ save: false, gallery: false, import: false });
  const draftRef = useRef(null);
  const patch = useCallback((p) => setS((cur) => ({ ...cur, ...(typeof p === "function" ? p(cur) : p) })), []);

  // First load: a short skeleton (H-002), then the empty account.
  useEffect(() => {
    const t = setTimeout(() => patch((c) => (c.screen === "loading" ? { screen: "home" } : {})), 900);
    return () => clearTimeout(t);
  }, [patch]);

  const steps = setupSteps({ jobCount: s.jobs.length, history: s.history, gallery: s.gallery });
  const isNewAccount = s.jobs.length === 0 && s.importedCount === 0 && s.history === "none" && !s.draft;

  /* ---------- actions ---------- */
  const startForm = (mode, initial = null, preset = null) => {
    draftRef.current = null;
    setFormKey((k) => k + 1);
    patch({ screen: "form", formMode: mode, formInitial: initial, formPreset: preset, flash: null, lastSaved: null });
  };

  const addJob = () => startForm(s.jobs.length === 0 ? "first" : "another");

  const onSaved = (job, addAnother) => {
    draftRef.current = null;
    const wasFirst = s.jobs.length === 0;
    const saved = { ...job, id: `j${nextId++}`, done: [] };
    patch((c) => ({
      jobs: [...c.jobs, saved].sort(byDate),
      draft: null,
      screen: addAnother ? "form" : "home",
      formMode: addAnother ? "another" : c.formMode,
      lastSaved: addAnother ? saved : null,
      tab: "jobs",
      flash: addAnother
        ? null
        : {
            text: wasFirst
              ? `Your first job is in. ${saved.client}'s ${typeLabel(saved.type).toLowerCase()} shoot is on ${formatDate(saved.date)}, with the steps before it below. Got more booked? Add them now while you're here.`
              : `Saved ${saved.client}, ${formatDate(saved.date)}. ${c.jobs.length + 1} upcoming jobs so far.`,
            addAnother: true, // critique A-1: offer the next job inline, straight after a save
          },
    }));
  };

  const leaveForm = (discarded) => {
    // Leaving without saving keeps the typed job as a draft (H-012), unless the person chose to discard it.
    const d = discarded ? null : draftRef.current;
    patch({ screen: "home", draft: d });
  };

  const onStep = (id) => {
    if (id === "next" || id === "upcoming") return addJob();
    if (id === "history") {
      setHistoryStart(null);
      return setHistoryOpen(true);
    }
    if (id === "gallery") {
      patch({ gallery: "connecting" });
      setTimeout(() => {
        const failed = fail.current.gallery;
        fail.current.gallery = false;
        patch(
          failed
            ? { gallery: "error" }
            : { gallery: "connected", flash: { text: "Gallery tool connected. New clients will be added there, so you don't type them twice." } },
        );
      }, 1400);
    }
  };

  // The dialog stays open on its "what came in" preview (critique A-2, H-013); the home message repeats the count and Undo.
  const onImported = () => {
    patch({
      history: "imported",
      importedCount: IMPORTED_CLIENT_COUNT,
      flash: { text: `${IMPORTED_CLIENT_COUNT} past clients added from your file. See them under Clients.`, undo: "Undo import" },
      tab: "jobs",
    });
  };

  const onAsYouGo = () => {
    setHistoryOpen(false);
    patch({ history: "asyougo", flash: { text: "Got it. Past clients join your list when they book again." } });
  };

  const toggle = (id, done) => patch((c) => ({ jobs: c.jobs.map((j) => (j.id === id ? { ...j, done } : j)) }));

  /* ---------- prototype-only state picker ---------- */
  const show = (key) => {
    setPicked(key);
    setHistoryOpen(false);
    fail.current = { save: false, gallery: false, import: false };
    const base = fresh();
    const withJobs = { ...base, jobs: SAMPLE_JOBS.map((j) => ({ ...j, done: [...j.done] })) };
    const map = {
      "first-loading": { ...base, screen: "loading" },
      "first-empty": base,
      "first-error": { ...base, screen: "error" },
      "form-default": { ...base, screen: "form" },
      "form-errors": { ...base, screen: "form", formPreset: "errors" },
      "form-saving": { ...base, screen: "form", formPreset: "saving", formInitial: { client: "Hannah & Luis Moreno", date: "2027-01-10", type: "family" } },
      "form-offline": { ...base, screen: "form", formPreset: "offline", formInitial: { client: "Hannah & Luis Moreno", date: "2027-01-10", type: "family" } },
      "home-first": { ...base, jobs: [withJobs.jobs[0]], flash: { text: "Your first job is in. Hannah & Luis Moreno's family shoot is on Sun 10 Jan 2027, with the steps before it below. Got more booked? Add them now while you're here.", addAnother: true } },
      "form-another-saved": { ...base, screen: "form", formMode: "another", jobs: [withJobs.jobs[0], withJobs.jobs[1]], lastSaved: withJobs.jobs[1] },
      "home-several": withJobs,
      "home-loading": { ...withJobs, listState: "loading" },
      "home-nojobs": { ...base, history: "imported", importedCount: IMPORTED_CLIENT_COUNT },
      "home-error": { ...withJobs, listState: "error" },
      "week-partial": { ...withJobs, history: "asyougo" },
      "week-draft": { ...withJobs, draft: SAMPLE_DRAFT },
      "week-setup-loading": { ...withJobs, setupLoading: true },
      "week-gallery-error": { ...withJobs, history: "imported", importedCount: IMPORTED_CLIENT_COUNT, gallery: "error" },
      "week-import-error": withJobs,
      "week-import-preview": { ...withJobs, history: "imported", importedCount: IMPORTED_CLIENT_COUNT, flash: { text: `${IMPORTED_CLIENT_COUNT} past clients added from your file. See them under Clients.`, undo: "Undo import" } },
      "week-hidden": { ...withJobs, setupHidden: true },
      "week-complete": { ...withJobs, history: "imported", importedCount: IMPORTED_CLIENT_COUNT, gallery: "connected" },
    };
    if (key === "form-offline") fail.current.save = false; // the preset shows the error; the retry then works
    setFormKey((k) => k + 1);
    setS(map[key]);
    if (key === "week-import-error") {
      fail.current.import = true;
      setHistoryStart({ source: "sheet", phase: "error" });
      setHistoryOpen(true);
    }
    if (key === "week-import-preview") {
      setHistoryStart({ source: "sheet", phase: "done" });
      setHistoryOpen(true);
    }
    if (key === "week-setup-loading") setTimeout(() => patch({ setupLoading: false }), 1500);
  };

  /* ---------- screens ---------- */
  let body;
  if (s.screen === "loading") body = <LoadingHome />;
  else if (s.screen === "error")
    body = (
      <>
        <AppHeader title="Your jobs" />
        <LoadError what="Your account" onRetry={() => { patch({ screen: "loading" }); setTimeout(() => patch({ screen: "home" }), 900); }} />
      </>
    );
  else if (s.screen === "form")
    body = (
      <JobForm
        key={formKey}
        mode={s.formMode}
        initial={s.formInitial}
        lastSaved={s.lastSaved}
        onDone={() => patch({ screen: "home", lastSaved: null, flash: { text: `${s.jobs.length} upcoming jobs saved.`, addAnother: true } })}
        preset={s.formPreset}
        failSave={() => {
          const f = fail.current.save;
          fail.current.save = false;
          return f;
        }}
        onSaved={onSaved}
        onCancel={leaveForm}
        onDraftChange={(d) => {
          draftRef.current = d;
        }}
      />
    );
  else if (s.screen === "job") {
    const job = s.jobs.find((j) => j.id === s.openJobId);
    body = <JobDetail job={job} onBack={() => patch({ screen: "home" })} onToggle={toggle} />;
  } else if (isNewAccount)
    // Row 5: first use. One next step only (EMPTY-STATE-02): the next job. No import, no checklist yet.
    body = (
      <>
        <AppHeader title="Your jobs" />
        <EmptyState
          icon={CalendarIcon}
          title="No jobs yet"
          why="Your account is new, so there's nothing here. Start with your next shoot: three questions, about a minute. Past clients can come later, whenever suits you."
          action="Add your next job"
          onAction={() => startForm("first")}
        />
      </>
    );
  else
    body = (
      <Home
        jobs={s.jobs}
        importedCount={s.importedCount}
        listState={s.listState}
        flash={s.flash}
        onUndoFlash={() => setConfirmUndoImport(true)}
        draft={s.draft}
        onResumeDraft={() => startForm(s.jobs.length ? "another" : "first", s.draft)}
        onDiscardDraft={() => patch({ draft: null })}
        steps={steps}
        setupLoading={s.setupLoading}
        setupHidden={s.setupHidden}
        setupFinished={s.setupFinished}
        gallery={s.gallery}
        onStep={onStep}
        onHideSetup={() => patch((c) => (steps.every((x) => x.done) ? { setupFinished: true } : { setupHidden: true }))}
        onShowSetup={() => patch({ setupHidden: false })}
        onAddJob={addJob}
        onOpenJob={(id) => patch({ screen: "job", openJobId: id, flash: null })}
        onToggle={toggle}
        onRetry={() => { patch({ listState: "loading" }); setTimeout(() => patch({ listState: "ok" }), 900); }}
        onHistory={() => { setHistoryStart(null); setHistoryOpen(true); }}
        tab={s.tab}
        onTab={(tab) => patch({ tab })}
      />
    );

  return (
    <Flex direction="column">
      {/* Prototype scaffolding, not product UI. */}
      <Box px="4" py="3">
        <Flex direction="column" gap="2">
          <Flex gap="2" align="center">
            <Badge variant="soft" color="gray" highContrast>
              Prototype only
            </Badge>
            <Text as="label" htmlFor="a-state" size="2" weight="medium">
              Show state
            </Text>
          </Flex>
          <Select.Root value={picked} onValueChange={show}>
            <Select.Trigger id="a-state" variant="surface" />
            <Select.Content position="popper">
              {STATES.map((g) => (
                <Select.Group key={g.group}>
                  <Select.Label>{g.group}</Select.Label>
                  {g.items.map(([k, label]) => (
                    <Select.Item key={k} value={k}>
                      {label}
                    </Select.Item>
                  ))}
                </Select.Group>
              ))}
            </Select.Content>
          </Select.Root>
        </Flex>
      </Box>
      <Separator size="4" />

      <Box asChild>
        <main aria-label="Concept A: Next job first">{body}</main>
      </Box>

      <HistoryDialog
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        start={historyStart}
        failImport={() => {
          const f = fail.current.import;
          fail.current.import = false;
          return f;
        }}
        onImported={onImported}
        importedCount={s.importedCount}
        onSeeAll={() => { setHistoryOpen(false); patch({ screen: "home", tab: "clients", flash: null }); }}
        onUndo={() => setConfirmUndoImport(true)}
        onAsYouGo={onAsYouGo}
      />

      <AlertDialog.Root open={confirmUndoImport} onOpenChange={setConfirmUndoImport}>
        <AlertDialog.Content>
          <AlertDialog.Title>Remove {s.importedCount} imported clients?</AlertDialog.Title>
          <AlertDialog.Description size="2">
            The {s.importedCount} clients from your file will be removed. Jobs you added yourself stay.
          </AlertDialog.Description>
          <Flex gap="3" mt="4" justify="end" wrap="wrap">
            <AlertDialog.Cancel>
              <Button variant="soft" color="gray">
                Keep them
              </Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action>
              <Button
                color="red"
                onClick={() => {
                  setHistoryOpen(false);
                  patch((c) => ({
                    history: "none",
                    flash: { text: `Removed ${c.importedCount} imported clients.` },
                    importedCount: 0,
                  }));
                }}
              >
                Remove {s.importedCount} clients
              </Button>
            </AlertDialog.Action>
          </Flex>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </Flex>
  );
}
