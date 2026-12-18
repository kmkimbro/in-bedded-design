import { useEffect, useState, useCallback } from "react";

// Hash routes: #/prototypes/<slug>, #/core/heuristics/h-002 ...
export function useRoute() {
  const parse = () => (window.location.hash.replace(/^#\/?/, "") || "").split("/").filter(Boolean).map(decodeURIComponent);
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => {
      setRoute(parse());
      window.scrollTo(0, 0);
    };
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
// Status colors come from named Radix scales through the color prop (tokens.md).
export const PHASE_COLOR = {
  discovery: "gray",
  exploration: "blue",
  test: "amber",
  refinement: "violet",
  delivery: "grass",
  done: "gray",
};
export const SEVERITY_COLOR = { blocking: "red", major: "orange", minor: "gray" };

export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export function matches(query, ...fields) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) => String(f || "").toLowerCase().includes(q));
}

// "Waiting on" counts as nothing when it's empty or says nothing.
export const isWaiting = (p) => p.waitingOn && !/^nothing\b/i.test(p.waitingOn.trim()) && p.phase !== "done";
