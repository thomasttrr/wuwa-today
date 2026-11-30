import type { Banner, NextVersion } from "./data";

/*
 * version-scale.ts — the graduated band at the top of every page: the live
 * version from its first banner to its last, one segment per server day
 * (midnight UTC+8), with phase starts and Monday weekly resets marked. Pure,
 * so the tests can check it without a clock; the today mark is placed in the
 * browser (components/VersionScale.tsx).
 */

const D = 86_400_000;
const SERVER_OFFSET = 8 * 3_600_000;

export interface ScalePhase {
  id: string;
  label: string;
  start: string;
  end: string;
}

export interface ScaleSegment {
  /** Fraction of the version (0..1) where this day segment starts and ends. */
  from: number;
  to: number;
  /** Alternate segments are filled, like the latitude scale on a chart. */
  filled: boolean;
  /** The segment starts on a Monday, server time (weekly reset day). */
  monday: boolean;
}

export interface VersionScale {
  version: string;
  title: string | null;
  start: string;
  end: string;
  /** Whole server days the version spans (rounded). */
  days: number;
  segments: ScaleSegment[];
  phases: (ScalePhase & { at: number })[];
  next: { version: string; launchAt: string | null; launchLabel: string | null } | null;
}

/** Server-time midnights strictly between two instants. */
export function serverMidnights(startMs: number, endMs: number): number[] {
  const out: number[] = [];
  let d = Math.floor((startMs + SERVER_OFFSET) / D) * D + D - SERVER_OFFSET;
  for (; d < endMs; d += D) if (d > startMs) out.push(d);
  return out;
}

const serverWeekday = (ms: number) => new Date(ms + SERVER_OFFSET).getUTCDay();

/**
 * The scale for one version, or null when it has no banners. `next` is kept
 * only when it names a different version.
 */
export function buildVersionScale(all: Banner[], version: string, title: string | null, next: NextVersion | null): VersionScale | null {
  const list = all.filter((b) => b.version === version).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  if (list.length === 0) return null;
  const start = list[0].startsAt;
  const end = list.reduce((a, b) => (Date.parse(b.endsAt) > Date.parse(a.endsAt) ? b : a)).endsAt;
  const s = Date.parse(start);
  const e = Date.parse(end);
  if (!(e > s)) return null;
  const at = (ms: number) => Math.max(0, Math.min(1, (ms - s) / (e - s)));

  const cuts = [s, ...serverMidnights(s, e), e];
  const segments: ScaleSegment[] = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    // Parity from the day number itself, so a segment keeps its fill
    // whatever the version's start hour.
    const day = Math.floor((cuts[i] + SERVER_OFFSET) / D);
    segments.push({ from: at(cuts[i]), to: at(cuts[i + 1]), filled: day % 2 === 0, monday: i > 0 && serverWeekday(cuts[i]) === 1 });
  }

  // One entry per phase label: weapon and character banners of a phase share it.
  const seen = new Set<string>();
  const phases = list
    .filter((b) => (seen.has(b.phase) ? false : (seen.add(b.phase), true)))
    .map((b) => ({ id: b.id, label: b.phase, start: b.startsAt, end: b.endsAt, at: at(Date.parse(b.startsAt)) }));

  return {
    version,
    title,
    start,
    end,
    days: Math.round((e - s) / D),
    segments,
    phases,
    next: next && next.version !== version ? { version: next.version, launchAt: next.launchAt ?? null, launchLabel: next.launchLabel ?? null } : null,
  };
}
