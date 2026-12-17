/*
 * Click tracker for design tests. Development only: never ship it.
 * Load it in the prototype with a <script> tag or a dev-only import.
 *
 * Records every click with what was clicked, where, and when, and flags:
 *   - rage clicks: 3+ clicks on the same spot within 1 second
 *   - dead clicks: clicks on something that isn't interactive and changes nothing
 * Label elements to make logs readable:
 *   data-concept="a"         on each concept's root
 *   data-track="Export"      on controls the test tasks depend on
 *
 * Export a session: press Shift + Alt + E (downloads JSON), or run
 * window.__clickTracker.export() in the console. Start a new session with
 * window.__clickTracker.reset(). Mark a task with window.__clickTracker.task("1").
 */
(function () {
  if (typeof window === "undefined" || window.__clickTracker) return;

  var KEY = "__clickTracker.v1";
  var INTERACTIVE = "a,button,input,select,textarea,label,summary,[role=button],[role=link],[role=tab],[role=menuitem],[role=checkbox],[role=switch],[role=option],[tabindex]:not([tabindex='-1']),[contenteditable=true]";

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; }
  }
  function fresh() {
    return { version: 1, session: new Date().toISOString(), userAgent: navigator.userAgent, viewport: [innerWidth, innerHeight], task: null, events: [] };
  }
  var state = load() || fresh();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full: keep in memory */ }
  }

  function label(el) {
    if (!el || el.nodeType !== 1) return "";
    var tracked = el.closest("[data-track]");
    if (tracked) return tracked.getAttribute("data-track");
    var interactive = el.closest(INTERACTIVE) || el;
    var text = (interactive.getAttribute("aria-label") || interactive.innerText || interactive.value || interactive.getAttribute("title") || "").trim().replace(/\s+/g, " ");
    return text.slice(0, 60);
  }
  function path(el) {
    var parts = [];
    while (el && el.nodeType === 1 && parts.length < 6) {
      var part = el.tagName.toLowerCase();
      if (el.id) { parts.unshift(part + "#" + el.id); break; }
      var cls = (el.getAttribute("class") || "").trim().split(/\s+/).filter(Boolean).slice(0, 2);
      if (cls.length) part += "." + cls.join(".");
      parts.unshift(part);
      el = el.parentElement;
    }
    return parts.join(" > ");
  }

  var recent = [];
  var mutated = false;
  var observer = new MutationObserver(function () { mutated = true; });
  observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });

  document.addEventListener("click", function (e) {
    var el = e.target;
    var conceptEl = el.closest && el.closest("[data-concept]");
    var interactive = !!(el.closest && el.closest(INTERACTIVE));
    var event = {
      t: Date.now(),
      type: "click",
      url: location.pathname + location.search,
      concept: conceptEl ? conceptEl.getAttribute("data-concept") : null,
      task: state.task,
      label: label(el),
      target: path(el),
      interactive: interactive,
      x: Math.round(e.clientX), y: Math.round(e.clientY),
      rage: false, dead: false
    };
    recent = recent.filter(function (r) { return event.t - r.t < 1000 && Math.abs(r.x - event.x) < 30 && Math.abs(r.y - event.y) < 30; });
    recent.push(event);
    if (recent.length >= 3) recent.forEach(function (r) { r.rage = true; });
    state.events.push(event);
    save();
    if (!interactive) {
      mutated = false;
      var urlBefore = location.href;
      setTimeout(function () {
        if (!mutated && location.href === urlBefore) { event.dead = true; save(); }
      }, 500);
    }
  }, true);

  var lastUrl = location.href;
  setInterval(function () {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      state.events.push({ t: Date.now(), type: "navigate", url: location.pathname + location.search, task: state.task });
      save();
    }
  }, 300);

  function exportSession() {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "clicks-" + state.session.replace(/[:.]/g, "-") + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    return state;
  }

  document.addEventListener("keydown", function (e) {
    if (e.shiftKey && e.altKey && (e.code === "KeyE")) { e.preventDefault(); exportSession(); }
  });

  window.__clickTracker = {
    export: exportSession,
    data: function () { return state; },
    reset: function () { state = fresh(); save(); },
    task: function (id) { state.task = id == null ? null : String(id); state.events.push({ t: Date.now(), type: "task", task: state.task, url: location.pathname }); save(); }
  };
})();
