/* The Events page's logic: the version's week strip, the groups by server
   day with their countdowns, each row's lines, the claim note, and links
   into the page. Pure and client-safe; the page passes the clock. */

import type { GameEvent } from "./data";
import { formatServerClock, formatServerDay, formatServerWeekday, relSpan, serverDaysTo } from "./dates";
import { perRunNote, stillToClaim, unlocking, type QuestEvent } from "./quests";
import type { IndexRow } from "./split-index";
import { joinNames } from "./ticker";

const DAY = 86_400_000;
const WEEK = 7 * DAY;
const UTC8 = 8 * 3_600_000;
/** The server day (UTC+8) a time falls on, as a day number. */
const serverDay = (t: number) => Math.floor((t + UTC8) / DAY);
/** Midnight server time on the day of `t`. */
const serverMidnight = (t: number) => serverDay(t) * DAY - UTC8;
const days = (n: number) => `${n} day${n === 1 ? "" : "s"}`;

/* ---------- the version and its weeks ---------- */

export interface VersionWindow {
  version: string;
  /** The next version, when its launch date is known. */
  next: string | null;
  /** Midnight server time on the version's first day. */
  startsAt: number;
  /** The next version's launch, else midnight after the last phase ends. */
  endsAt: number;
}

export function versionWindow(
  version: string,
  phases: readonly { startsAt: string; endsAt: string }[],
  next: { version: string; launchAt?: string | null } | null,
): VersionWindow {
  const startsAt = serverMidnight(Math.min(...phases.map((p) => Date.parse(p.startsAt))));
  const launch = next?.launchAt ? Date.parse(next.launchAt) : NaN;
  if (next && Number.isFinite(launch)) return { version, next: next.version, startsAt, endsAt: launch };
  return { version, next: null, startsAt, endsAt: serverMidnight(Math.max(...phases.map((p) => Date.parse(p.endsAt)))) + DAY };
}

export interface WeekSegment {
  /** Days in the week, for its share of the strip (the last is shorter). */
  flex: number;
  /** How far through the week we are, 0 to 100. */
  fill: number;
  /** "Nov 12" on the first week and a new month's first week, else "19". */
  label: string;
  current: boolean;
}

/** "Week 3 of 6", "4.0 in 22 days", the strip's spoken label, and its weeks. */
export function weekStrip(w: VersionWindow, now: number): { weekLine: string; leftLine: string; label: string; weeks: WeekSegment[] } {
  const count = Math.max(1, Math.ceil((w.endsAt - w.startsAt) / WEEK));
  const at = Math.min(count - 1, Math.max(0, Math.floor((now - w.startsAt) / WEEK)));
  let month = "";
  const weeks = Array.from({ length: count }, (_, k): WeekSegment => {
    const a = w.startsAt + k * WEEK;
    const b = Math.min(w.endsAt, a + WEEK);
    const [m, d] = formatServerDay(new Date(a).toISOString()).split(" ");
    const label = m === month ? d : `${m} ${d}`;
    month = m;
    return { flex: (b - a) / DAY, fill: Math.min(100, Math.max(0, Math.round((100 * (now - a)) / (b - a)))), label, current: k === at };
  });
  const over = now >= w.endsAt;
  const left = days(serverDaysTo(w.endsAt, now));
  const leftLine = w.next ? (over ? `${w.next} is out` : `${w.next} in ${left}`) : over ? `${w.version} has ended` : `${w.version} ends in ${left}`;
  const tail = w.next ? (over ? `Version ${w.next} is out.` : `Version ${w.next} in ${left}.`) : over ? "It has ended." : `It ends in ${left}.`;
  return { weekLine: `Week ${at + 1} of ${count}`, leftLine, label: `Version ${w.version}, week ${at + 1} of ${count}. ${tail}`, weeks };
}

/* ---------- groups by server day ---------- */

export interface EventGroup {
  kind: "ends" | "unlocks";
  /** "Ends Thu Dec 3", "Unlocks Mon Dec 7", "No end date". */
  label: string;
  /** The group's first end (or unlock); null for "No end date". */
  at: number | null;
  events: QuestEvent[];
}

function byDay(list: readonly QuestEvent[], kind: EventGroup["kind"], when: (e: QuestEvent) => string | null): EventGroup[] {
  const out: EventGroup[] = [];
  let day: number | null = null;
  for (const e of list) {
    const iso = when(e);
    const d = iso ? serverDay(Date.parse(iso)) : null;
    const last = out[out.length - 1];
    if (last && d === day) {
      last.events.push(e);
      continue;
    }
    const label = iso ? `${kind === "ends" ? "Ends" : "Unlocks"} ${formatServerWeekday(iso)}` : "No end date";
    out.push({ kind, label, at: iso ? Date.parse(iso) : null, events: [e] });
    day = d;
  }
  return out;
}

/** Live events by the server day they end, then upcoming ones by the day
 *  they unlock. Inputs come sorted from questLog; ties keep that order. */
export function eventGroups(live: readonly QuestEvent[], upcoming: readonly QuestEvent[]): EventGroup[] {
  return [...byDay(live, "ends", (e) => e.endsAt), ...byDay(upcoming, "unlocks", (e) => e.startsAt)];
}

/** A group's anchor: its kind and server day ("ev-ends-2026-12-03"), or
 *  "ev-ends-none" for the events with no end date. */
export function groupId(g: EventGroup): string {
  const day = g.at === null ? "none" : new Date(g.at + UTC8).toISOString().slice(0, 10);
  return `ev-${g.kind}-${day}`;
}

/** The desktop index: each day group with how many events it holds, then the
 *  no-end-date notes (the <h2 id="ev-perm"> under the list) when there are any. */
export function eventIndex(groups: readonly EventGroup[], perm: { version: string; count: number }): IndexRow[] {
  const rows: IndexRow[] = groups.map((g) => ({ id: groupId(g), label: g.label, count: g.events.length }));
  if (perm.count > 0) rows.push({ id: "ev-perm", label: `New in ${perm.version}, no end date`, count: perm.count });
  return rows;
}

const SOON = 3 * DAY;

/** The countdown on a heading: white ("1d 15h left") under three days to an
 *  end; unlocks stay grey. */
export function groupPill(g: EventGroup, now: number): { text: string; urgent: boolean } {
  if (g.at === null) return { text: "", urgent: false };
  const ms = g.at - now;
  if (ms < SOON) return g.kind === "ends" ? { text: `${relSpan(ms)} left`, urgent: true } : { text: `in ${relSpan(ms)}`, urgent: false };
  return { text: `in ${days(serverDaysTo(g.at, now))}`, urgent: false };
}

/* ---------- a row ---------- */

/** The time of day on the row: when it ends, or when a locked row unlocks. */
export function rowTime(e: QuestEvent, mode: "live" | "locked" | "ended"): string {
  if (mode === "ended") return "";
  const iso = mode === "locked" ? e.startsAt : e.endsAt;
  return iso ? formatServerClock(iso) : "";
}

const stamp = (iso: string) => `${formatServerWeekday(iso)}, ${formatServerClock(iso)}`;

/** "Runs Thu Nov 19, 04:00 to Thu Dec 3, 03:59." */
export function runsLine(e: QuestEvent): string {
  return e.endsAt ? `Runs ${stamp(e.startsAt)} to ${stamp(e.endsAt)}.` : `Runs from ${stamp(e.startsAt)}, with no end date.`;
}

/** One banner phase's characters, for Ascendant Aces' trials. */
export interface TrialCast {
  startsAt: string;
  endsAt: string;
  /** 5★ then 4★, as banners.json lists them. */
  names: string[];
}

/** "Yangyang: Xuanling" is "Xuanling" in a list of trials. */
const trialName = (name: string) => (name.includes(": ") ? name.slice(name.indexOf(": ") + 2) : name);

/** The trial cast for the phase running now (or about to start, or the
 *  last), and when the next cast takes over. */
export function trialsNote(casts: readonly TrialCast[], now: number): string | null {
  if (casts.length === 0) return null;
  let i = casts.findIndex((c) => now >= Date.parse(c.startsAt) && now < Date.parse(c.endsAt));
  if (i < 0) i = casts.findIndex((c) => now < Date.parse(c.startsAt));
  if (i < 0) i = casts.length - 1;
  const line = `This phase’s trials: ${joinNames(casts[i].names.map(trialName))}.`;
  const next = casts[i + 1];
  return next ? `${line} They switch to the Phase ${i + 2} cast on ${formatServerWeekday(next.startsAt)}, with new rewards.` : line;
}

/* ---------- the claim box ---------- */

/** The line under the total: per-trial Astrite, and what unlocks later. */
export function eventsClaimNote(live: readonly QuestEvent[], upcoming: readonly QuestEvent[], ticks: ReadonlySet<string>): string {
  const perRun = live.filter((e) => !ticks.has(e.id)).map(perRunNote).find((n) => n !== null) ?? null;
  const later = unlocking(upcoming);
  const parts: string[] = [];
  if (perRun) parts.push(`${perRun[0].toUpperCase()}${perRun.slice(1)}.`);
  if (later.astrite > 0 && later.from) parts.push(`${later.astrite.toLocaleString("en-US")} more Astrite unlocks from ${formatServerWeekday(later.from)}.`);
  if (parts.length) return parts.join(" ");
  return stillToClaim(live, ticks) > 0 ? "Nothing more unlocks this version." : "Nothing left to claim this version.";
}

/* ---------- the ended fold, links, and notes ---------- */

export const foldLabel = (count: number, open: boolean): string => (open ? "Hide what ended" : `Show ${count} that ended`);

const OLD_PREFIX = "ev-card-";

/** The event a `/events#<id>` link names (or an old `#ev-card-<id>` one). */
export function eventHashTarget(hash: string, events: readonly QuestEvent[]): string | null {
  let id = hash.startsWith("#") ? hash.slice(1) : hash;
  try {
    id = decodeURIComponent(id);
  } catch {
    return null;
  }
  if (id.startsWith(OLD_PREFIX)) id = id.slice(OLD_PREFIX.length);
  return id && events.some((e) => e.id === id) ? id : null;
}

export interface NoEndNote {
  name: string;
  description: string;
  href: string | null;
  hrefLabel: string | null;
}

/** Events this version added that never end (Tactical Hologram: Sparring). */
export function noEndNotes(
  events: readonly Pick<GameEvent, "name" | "description" | "startsAt" | "endsAt" | "href" | "hrefLabel">[],
  w: VersionWindow,
): NoEndNote[] {
  return events
    .filter((e) => !e.endsAt && Date.parse(e.startsAt) >= w.startsAt && Date.parse(e.startsAt) < w.endsAt)
    .map((e) => ({ name: e.name, description: e.description, href: e.href ?? null, hrefLabel: e.hrefLabel ?? null }));
}
