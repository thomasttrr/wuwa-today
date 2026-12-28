/* Home's quest log: this version's events that pay something, grouped by
   the visitor's clock (not the build's), with ticks kept per version in
   localStorage. Client-safe: lib/data.ts questEvents() feeds it. */

import { formatServerWeekday, formatSpan } from "./dates";

export interface QuestEvent {
  id: string;
  name: string;
  startsAt: string;
  endsAt: string | null;
  /** Total Astrite, or null when there's no fixed total. */
  astrite: number | null;
  reward: string;
  more: string;
  todo: string;
  /** The full reward line, shown when the row opens on Events. */
  rewards: string;
  /** A warning shown when the row opens ("Spend your Encrypted Data…"). */
  note?: string;
  /** The opened row names the running phase's trial cast. */
  trials?: boolean;
  /** Where the dates and times come from (events.json timeNote), often
      "verify in-game": printed under the opened row's dates on Events. */
  timeNote?: string;
  href?: string;
  hrefLabel?: string;
  /** 96px square key-art thumb (public/images/events/thumbs/), drawn in
      the Events row. Derived server-side in questEvents(). */
  thumb?: string;
}

export const questKey = (version: string): string => `wuwa-today-quests-${version}`;

/** Ticked event ids from storage. Anything but an array of strings reads as
 *  nothing ticked; non-string entries are dropped. */
export function parseTicks(raw: string | null): Set<string> {
  if (!raw) return new Set();
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return new Set();
  }
  if (!Array.isArray(v)) return new Set();
  return new Set(v.filter((x): x is string => typeof x === "string"));
}

export function serializeTicks(ticks: ReadonlySet<string>): string {
  return JSON.stringify([...ticks].sort());
}

/** The stored ticks with `id` flipped. Garbage reads as nothing ticked;
 *  ids of events no longer in the data stay (they never count). */
export function toggleTick(raw: string | null, id: string): string {
  const ticks = parseTicks(raw);
  if (!ticks.delete(id)) ticks.add(id);
  return serializeTicks(ticks);
}

const end = (e: QuestEvent) => (e.endsAt ? Date.parse(e.endsAt) : Infinity);

/** Live (soonest end first), upcoming (soonest start first) and ended (most
 *  recently ended first). An event with no end is live once it starts. */
export function questLog(
  events: readonly QuestEvent[],
  now: number,
): { live: QuestEvent[]; upcoming: QuestEvent[]; ended: QuestEvent[] } {
  const live: QuestEvent[] = [];
  const upcoming: QuestEvent[] = [];
  const ended: QuestEvent[] = [];
  for (const e of events) {
    if (now < Date.parse(e.startsAt)) upcoming.push(e);
    else if (now < end(e)) live.push(e);
    else ended.push(e);
  }
  live.sort((a, b) => end(a) - end(b));
  upcoming.sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  ended.sort((a, b) => end(b) - end(a));
  return { live, upcoming, ended };
}

/** Astrite still on the table: live events not ticked off. */
export function stillToClaim(live: readonly QuestEvent[], ticks: ReadonlySet<string>): number {
  return live.reduce((n, e) => (ticks.has(e.id) ? n : n + (e.astrite ?? 0)), 0);
}

/** Astrite the upcoming events add, and when the first of them opens. */
export function unlocking(upcoming: readonly QuestEvent[]): { astrite: number; from: string | null } {
  const paying = upcoming.filter((e) => (e.astrite ?? 0) > 0);
  if (paying.length === 0) return { astrite: 0, from: null };
  const first = paying.reduce((a, b) => (Date.parse(b.startsAt) < Date.parse(a.startsAt) ? b : a));
  return { astrite: paying.reduce((n, e) => n + (e.astrite ?? 0), 0), from: first.startsAt };
}

const SOON_MS = 3 * 86_400_000;

/** A live quest's end: "1d 12h left" inside three days, else "Mon Dec 21". */
export function questWhen(e: QuestEvent, now: number): { text: string; soon: boolean } {
  if (!e.endsAt) return { text: "No end date", soon: false };
  const left = Date.parse(e.endsAt) - now;
  return left < SOON_MS ? { text: `${formatSpan(left)} left`, soon: true } : { text: formatServerWeekday(e.endsAt), soon: false };
}

/** "plus 20 per Ascendant Aces trial" for a quest that pays Astrite per run
 *  (no fixed total, reward "20 Astrite", more "per trial"). */
export function perRunNote(e: QuestEvent): string | null {
  const pay = /^([\d,]+) Astrite$/.exec(e.reward);
  const unit = /^per (\w+)$/.exec(e.more);
  return e.astrite === null && pay && unit ? `plus ${pay[1]} per ${e.name} ${unit[1]}` : null;
}

/** The line in an empty quest list: once the next version is out, where its
 *  events are (they go in when Kuro posts them), else the list's own line. */
export function noQuestsLine(next: { version: string; at: number } | null, now: number, fallback: string): string {
  return next && now >= next.at ? `${next.version}’s events go in once Kuro posts them.` : fallback;
}

/** The box under the live quests: what's left to claim, and what to say
 *  under the total. */
export function claimBox(
  live: readonly QuestEvent[],
  upcoming: readonly QuestEvent[],
  ticks: ReadonlySet<string>,
): { label: string; astrite: number; note: string } {
  const astrite = stillToClaim(live, ticks);
  const perRun = live.filter((e) => !ticks.has(e.id)).map(perRunNote).find((n) => n !== null) ?? null;
  // "Claimed" only when there was Astrite to claim and it's all ticked off.
  const anyToClaim = stillToClaim(live, new Set()) > 0 || live.some((e) => perRunNote(e) !== null);
  const label = astrite > 0 || perRun ? "Still to claim" : anyToClaim ? "All Astrite claimed" : "Nothing to claim right now";
  const note = perRun ?? (upcoming.length ? `More unlocks ${formatServerWeekday(upcoming[0].startsAt)}` : "Nothing left this version");
  return { label, astrite, note };
}
