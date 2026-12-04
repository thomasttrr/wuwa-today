/* The ticker under Home's hero: four short lines from live data, each
   dropped when there's nothing to say. Client-safe; Home recomputes it
   with the visitor's clock. */
import { formatServerWeekday } from "./dates";
import type { HeroChar, HeroPhase } from "./hero";
import { questLog, type QuestEvent } from "./quests";
import { newestLiveCode } from "./status";

export interface TickerInput {
  nextVersion: { version: string; launchAt?: string } | null;
  phases: readonly HeroPhase[];
  cast: readonly Pick<HeroChar, "name" | "phaseId">[];
  codes: readonly { code: string; expiresAt: string | null; addedAt?: string }[];
  quests: readonly QuestEvent[];
}

const HOUR = 3_600_000;
/** Server time is UTC+8 all year, so a fixed shift gives the server day. */
const serverDay = (ms: number) => Math.floor((ms + 8 * HOUR) / (24 * HOUR));
const WEEKDAY = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "Asia/Shanghai" });
const CLOCK = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Shanghai" });

/** "A", "A and B", "A, B and C". */
export function joinNames(names: readonly string[]): string {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function tickerLines(input: TickerInput, now: number): string[] {
  const lines: string[] = [];

  const launch = input.nextVersion?.launchAt;
  if (input.nextVersion && launch) {
    lines.push(
      now < Date.parse(launch)
        ? `Version ${input.nextVersion.version} lands ${formatServerWeekday(launch)}`
        : `Version ${input.nextVersion.version} is out`,
    );
  }

  const namesIn = (p: HeroPhase) => joinNames(input.cast.filter((c) => c.phaseId === p.id).map((c) => c.name));
  const next = input.phases.find((p) => now < Date.parse(p.startsAt));
  const live = input.phases.find((p) => Date.parse(p.startsAt) <= now && now < Date.parse(p.endsAt));
  if (next && namesIn(next)) lines.push(`${next.label} brings ${namesIn(next)} on ${formatServerWeekday(next.startsAt)}`);
  else if (live && namesIn(live)) lines.push(`${namesIn(live)} on the banner until ${formatServerWeekday(live.endsAt)}`);

  const code = newestLiveCode(input.codes, now);
  if (code) lines.push(`Code ${code.code} still works`);

  const closing = questLog(input.quests, now).live.find((e) => e.endsAt && Date.parse(e.endsAt) - now < 3 * 24 * HOUR);
  if (closing?.endsAt) {
    const end = new Date(closing.endsAt);
    const k = serverDay(end.getTime()) - serverDay(now);
    const when = k <= 0 ? "today" : k === 1 ? "tomorrow" : WEEKDAY.format(end);
    lines.push(`${closing.name.split(":")[0].trim()} closes ${when} at ${CLOCK.format(end)}`);
  }

  return lines;
}
