/* The back pill's trail: the pages you came through, kept in sessionStorage
   so Back returns to where you were (and how far down) instead of guessing a
   parent page. A dock tab starts a fresh trail. Client-safe. */
import { DOCK } from "./nav";

export const TRAIL_KEY = "wuwa-today-trail";

export interface TrailEntry {
  href: string;
  label: string;
  scrollY: number;
}

const MAX = 10;
const HOME: TrailEntry = { href: "/", label: "Home", scrollY: 0 };
const DOCK_HREFS = new Set(DOCK.map((d) => d.href));

function isEntry(x: unknown): x is TrailEntry {
  if (!x || typeof x !== "object") return false;
  const e = x as Record<string, unknown>;
  return (
    typeof e.href === "string" &&
    // Same-site paths only: a tampered trail can't send Back off the site.
    e.href.startsWith("/") &&
    !e.href.startsWith("//") &&
    typeof e.label === "string" &&
    typeof e.scrollY === "number" &&
    Number.isFinite(e.scrollY)
  );
}

/** The saved trail; anything unreadable reads as no trail. */
export function parseTrail(raw: string | null): TrailEntry[] {
  if (!raw) return [];
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(v)) return [];
  return v
    .filter(isEntry)
    .map(({ href, label, scrollY }) => ({ href, label, scrollY }))
    .slice(-MAX);
}

/** Leaving `from` for `to`: a dock page starts over, anything else adds a step. */
export function onNavigate(trail: readonly TrailEntry[], from: TrailEntry, to: string): TrailEntry[] {
  if (DOCK_HREFS.has(to)) return [];
  return [...trail, from].slice(-MAX);
}

/** Where Back goes: the last step, or Home when you arrived from outside. */
export function backFor(trail: readonly TrailEntry[]): TrailEntry {
  return trail.at(-1) ?? HOME;
}

export function popTrail(trail: readonly TrailEntry[]): TrailEntry[] {
  return trail.slice(0, -1);
}

/** Arriving at `to` from `from`. Landing on the page Back points at (the
 *  browser's own Back, or a link to it) takes that step off instead of
 *  adding one, so the pill never points forward. */
export function arriveTrail(trail: readonly TrailEntry[], from: TrailEntry, to: string): TrailEntry[] {
  if (trail.length > 0 && backFor(trail).href === to) return popTrail(trail);
  return onNavigate(trail, from, to);
}

/* Home keeps its place: leaving / saves how far down you were, and coming
   back from the dock scrolls there again. */
export const HOME_Y_KEY = "wuwa-today-home-y";

/** A saved Home position, or null when there's nothing usable. */
export function parseHomeY(raw: string | null): number | null {
  if (!raw) return null;
  const y = Number(raw);
  return Number.isFinite(y) && y >= 0 ? Math.round(y) : null;
}
