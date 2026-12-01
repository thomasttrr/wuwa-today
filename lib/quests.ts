/* Home's quest log: this version's events that pay something, grouped by
   the visitor's clock (not the build's), with ticks kept per version in
   localStorage. Client-safe: lib/data.ts questEvents() feeds it. */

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
  href?: string;
  hrefLabel?: string;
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
