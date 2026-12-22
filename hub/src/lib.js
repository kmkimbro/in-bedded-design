import { useEffect, useState, useCallback } from "react";

// Hash routes: #/prototypes/<slug>, #/core/heuristics/h-002 ...
export function useRoute() {
  const parse = () => (window.location.hash.replace(/^#\/?/, "") || "").split("/").filter(Boolean).map(decodeURIComponent);
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}

export const href = (...parts) => "#/" + parts.filter(Boolean).map(encodeURIComponent).join("/");

// Filters are remembered for the session (FILTER-BAR: Do).
export function useSessionState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = sessionStorage.getItem(key);
      return saved ? JSON.parse(saved) : initial;
    } catch {
      return initial;
    }
  });
  const set = useCallback(
    (next) =>
      setValue((prev) => {
        const v = typeof next === "function" ? next(prev) : next;
        try {
          sessionStorage.setItem(key, JSON.stringify(v));
        } catch {}
        return v;
      }),
    [key],
  );
  return [value, set];
}

export function timeAgo(iso) {
  if (!iso) return "";
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (Number.isNaN(s)) return "";
  if (s < 60) return "just now";
  const units = [
    [60 * 60 * 24 * 30, "mo"],
    [60 * 60 * 24 * 7, "w"],
    [60 * 60 * 24, "d"],
    [60 * 60, "h"],
    [60, "m"],
  ];
  for (const [size, label] of units) if (s >= size) return `${Math.floor(s / size)}${label} ago`;
  return "just now";
}

export const PHASES = ["discovery", "exploration", "test", "refinement", "delivery", "done"];
export const PHASE_LABEL = {
  discovery: "Discovery",
  exploration: "Exploration",
  test: "Test",
  refinement: "Refinement",
  delivery: "Delivery",
  done: "Done",
};
// One accent plus one gray, like Radix Themes itself. Gray for every status; the accent
// (color undefined) only for what needs attention: blocking findings, failed audits, waiting work.
export const SEVERITY_COLOR = { blocking: undefined, major: "gray", minor: "gray" };

export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export function matches(query, ...fields) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) =>
    String(f || "")
      .toLowerCase()
      .includes(q),
  );
}

// "Waiting on" counts as nothing when it's empty or says nothing.
export const isWaiting = (p) => p.waitingOn && !/^nothing\b/i.test(p.waitingOn.trim()) && p.phase !== "done";

// ---------- Light or dark ----------
// The root <Theme> uses appearance="inherit": the "light" or "dark" class on <html> decides.
// The person's choice is kept in this browser; with no choice, the system setting wins.
const APPEARANCE_KEY = "hub-appearance";
const media = window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set();
const stored = () => {
  try {
    const v = localStorage.getItem(APPEARANCE_KEY);
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
};
export const currentAppearance = () => stored() || (media.matches ? "dark" : "light");

export function applyAppearance() {
  const mode = currentAppearance();
  document.documentElement.classList.toggle("dark", mode === "dark");
  document.documentElement.classList.toggle("light", mode === "light");
  // Tools running in the hub (same origin) follow along.
  for (const frame of document.querySelectorAll("iframe")) frame.contentWindow?.postMessage({ type: "hub-appearance", appearance: mode }, location.origin);
  listeners.forEach((fn) => fn(mode));
}
media.addEventListener("change", applyAppearance);

export function setAppearance(mode) {
  try {
    localStorage.setItem(APPEARANCE_KEY, mode);
  } catch {
    /* private mode: the switch still works until reload */
  }
  applyAppearance();
}

export function useAppearance() {
  const [mode, setMode] = useState(currentAppearance);
  useEffect(() => {
    listeners.add(setMode);
    return () => listeners.delete(setMode);
  }, []);
  return [mode, setAppearance];
}
