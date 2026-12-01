/* The rerun tracker on /banners: how many banner phases each limited 5-star
   has waited since their last run. Pure: the page passes the current phase
   number. data/reruns.json holds each character's last run before 3.8;
   banners.json and the pick-one banners add the runs since. */

import { elementColor } from "./elements";

export interface RerunEntry {
  name: string;
  element: string;
  weapon: string;
  /** Phase number of the last run (1.0 Phase 1 is 1). */
  phase: number;
  /** Set when that run was a pick-one banner: its version. */
  pickOne?: string;
}

export interface RerunData {
  /** Every version since 1.0, in order; two phases each. */
  versions: string[];
  /** Characters that never get a row (collabs). */
  excluded: string[];
  last: RerunEntry[];
}

/** One run since the file was written, from banners.json or a pick-one banner. */
export interface Run {
  name: string;
  phase: number;
  element?: string;
  weapon?: string;
  pickOne?: string;
}

export interface WaitRow {
  name: string;
  element: string;
  weapon: string;
  color: string;
  /** Phases waited. */
  n: number;
  sub: string;
  /** "4.0 Phase 1" when a leak puts them on a 4.0 banner. */
  leak: string | null;
  /** Bar length, 4 to 100. */
  pct: number;
}

/** 3.8 Phase 1 → 45. Null for a version the list doesn't hold. */
export function phaseNumber(version: string, phase: 1 | 2, versions: readonly string[]): number | null {
  const i = versions.indexOf(version);
  return i < 0 ? null : i * 2 + phase;
}

/** 39 → "3.5 Phase 1". */
export function phaseLabel(n: number, versions: readonly string[]): string {
  return `${versions[Math.floor((n - 1) / 2)] ?? "?"} Phase ${((n - 1) % 2) + 1}`;
}

/** Phases between two runs: back in 3.8 Phase 2 (46) after 3.5 Phase 1 (39) is 6. */
export const backAfter = (returnPhase: number, last: number): number => Math.max(0, returnPhase - last - 1);

/** Each character's latest run: the file, overridden by any later run. */
export function lastRuns(data: RerunData, runs: readonly Run[]): Map<string, { phase: number; pickOne?: string }> {
  const m = new Map<string, { phase: number; pickOne?: string }>();
  for (const e of data.last) m.set(e.name, e.pickOne ? { phase: e.phase, pickOne: e.pickOne } : { phase: e.phase });
  for (const r of runs) {
    const had = m.get(r.name);
    if (!had || r.phase >= had.phase) m.set(r.name, r.pickOne ? { phase: r.phase, pickOne: r.pickOne } : { phase: r.phase });
  }
  return m;
}

/** Everyone not on a banner at phase `now`, longest wait first, then by name. */
export function waitingRows(
  data: RerunData,
  runs: readonly Run[],
  now: number,
  leaks: Readonly<Record<string, string>>,
): WaitRow[] {
  const kit = new Map<string, { element: string; weapon: string }>();
  for (const e of data.last) kit.set(e.name, e);
  for (const r of runs) if (r.element && r.weapon && !kit.has(r.name)) kit.set(r.name, { element: r.element, weapon: r.weapon });

  const rows: Omit<WaitRow, "pct">[] = [];
  for (const [name, run] of lastRuns(data, runs)) {
    const k = kit.get(name);
    if (!k || data.excluded.includes(name) || run.phase >= now) continue;
    const where = run.pickOne
      ? `Last on the ${run.pickOne} pick-one banner.`
      : `Last ran in ${phaseLabel(run.phase, data.versions)}.`;
    rows.push({
      name,
      element: k.element,
      weapon: k.weapon,
      color: elementColor(k.element),
      n: now - run.phase,
      sub: `${k.element}, ${k.weapon}. ${where}`,
      leak: leaks[name] ?? null,
    });
  }
  rows.sort((a, b) => b.n - a.n || (a.name < b.name ? -1 : 1));
  const max = rows[0]?.n || 1;
  return rows.map((r) => ({ ...r, pct: Math.max(4, Math.round((100 * r.n) / max)) }));
}
