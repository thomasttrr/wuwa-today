/* Target-date pull projection and published-rate breakdown for /banners#afford.
   Pure and client-safe; uses only official published rules (convene-rules.json),
   never invented soft-pity curves. */

import { formatServerDay, nextDailyReset, nextWeeklyReset } from "./dates";
import type { HeroPhase } from "./hero";
import { AFFORD_KEY, parseAfford, type Afford } from "./banners-page";
import { planPulls, RULES } from "./pulls";
import { questLog, stillToClaim, type QuestEvent } from "./quests";
import {
  CYCLE_MS,
  cycleBoundary,
  isRecurringDone,
  type EndgameCycles,
  type RecurringState,
} from "./recurring";

const DAY_MS = 86_400_000;
const WEEK_MS = 7 * DAY_MS;
const DAILY_ASTRITE = 60;
const LUNITE_DAILY_ASTRITE = 90;
const WEEKLY_ACTIVITY_ASTRITE = 160;
const ENDGAME_ASTRITE = 800;

export const PULL_PLAN_KEY = AFFORD_KEY;

export interface AffordPlan extends Afford {
  /** "now", an un-ended phase id (e.g. "3.8-phase-2"), or "next-launch". */
  targetId: string;
  /** Include Guidebook dailies (60/d), Weekly Activity (160/wk), and endgame resets up to target. */
  addRecurring: boolean;
  /** Active Lunite Subscription (+90 Astrite per daily reset; excludes upfront 300 Lunite). */
  lunite: boolean;
}

export interface TargetHorizon {
  id: string;
  label: string;
  shortDate: string | null;
  atMs: number;
  estimated: boolean;
}

export interface IncomeBreakdown {
  total: number;
  dailyResets: number;
  dailies: number;
  lunite: number;
  weeklyActivity: number;
  tower: number;
  wastes: number;
  events: number;
  parts: string[];
}

export interface AffordOutcome {
  title: string;
  sub: string | null;
  note: string;
  luckyLine: string | null;
  averageLine: string;
}

export function parseAffordPlan(raw: string | null): AffordPlan {
  const base = parseAfford(raw);
  let targetId = "now";
  let addRecurring = true;
  let lunite = false;
  if (raw) {
    try {
      const o = JSON.parse(raw) as Record<string, unknown>;
      if (o && typeof o === "object") {
        if (typeof o.targetId === "string" && o.targetId.length > 0) targetId = o.targetId;
        if (typeof o.addRecurring === "boolean") addRecurring = o.addRecurring;
        if (typeof o.lunite === "boolean") lunite = o.lunite;
      }
    } catch {
      // ignore malformed JSON; base already fell back cleanly
    }
  }
  return { ...base, targetId, addRecurring, lunite };
}

export function serializeAffordPlan(plan: AffordPlan): string {
  const clean = parseAfford(JSON.stringify({ ...plan.input, addEvents: plan.addEvents }));
  return JSON.stringify({
    ...clean.input,
    addEvents: clean.addEvents,
    targetId: plan.targetId || "now",
    addRecurring: plan.addRecurring,
    lunite: plan.lunite,
  });
}

/** Verified target horizons available at `now`: Right now, un-ended phases, and announced next launch. */
export function affordTargets(
  phases: readonly HeroPhase[],
  next: { version: string; launchAt: string } | null,
  now: number,
): TargetHorizon[] {
  const out: TargetHorizon[] = [{ id: "now", label: "Right now", shortDate: null, atMs: now, estimated: false }];
  for (const p of phases) {
    const end = Date.parse(p.endsAt);
    if (Number.isFinite(end) && end > now) {
      const day = formatServerDay(p.endsAt);
      out.push({ id: p.id, label: `End of ${p.id.split("-")[0]} ${p.label} (${day})`, shortDate: day, atMs: end, estimated: true });
    }
  }
  if (next?.launchAt && !phases.some((p) => p.id.startsWith(`${next.version}-`))) {
    const launch = Date.parse(next.launchAt);
    if (Number.isFinite(launch) && launch > now) {
      const day = formatServerDay(next.launchAt);
      out.push({ id: "next-launch", label: `${next.version} launch (${day})`, shortDate: day, atMs: launch, estimated: false });
    }
  }
  return out;
}

const fmt = (n: number) => n.toLocaleString("en-US");
const pullsWord = (n: number) => `${fmt(n)} pull${n === 1 ? "" : "s"}`;

/** Count Astrite earnable from `now` until `target.atMs` in the player's server offset. */
export function projectedIncome({
  plan,
  target,
  quests,
  questTicks,
  recurring,
  cycles,
  offsetHours,
  now,
}: {
  plan: AffordPlan;
  target: TargetHorizon;
  quests: readonly QuestEvent[];
  questTicks: ReadonlySet<string>;
  recurring: RecurringState;
  cycles: EndgameCycles;
  offsetHours: number;
  now: number;
}): IncomeBreakdown {
  const { live, upcoming } = questLog(quests, now);
  const eventsLive = stillToClaim(live, questTicks);

  if (target.id === "now" || target.atMs <= now) {
    const upcomingTotal = upcoming.reduce((s, e) => s + (e.astrite ?? 0), 0);
    const events = plan.addEvents ? eventsLive + upcomingTotal : 0;
    return {
      total: events,
      dailyResets: 0,
      dailies: 0,
      lunite: 0,
      weeklyActivity: 0,
      tower: 0,
      wastes: 0,
      events,
      parts: events > 0 ? [`${fmt(events)} events`] : [],
    };
  }

  const firstDaily = nextDailyReset(offsetHours, new Date(now)).getTime();
  const dailyResets = firstDaily > target.atMs ? 0 : Math.floor((target.atMs - firstDaily) / DAY_MS) + 1;
  const dailies = plan.addRecurring ? dailyResets * DAILY_ASTRITE : 0;
  const lunite = plan.lunite ? dailyResets * LUNITE_DAILY_ASTRITE : 0;

  let weeklyActivity = 0;
  let tower = 0;
  let wastes = 0;

  if (plan.addRecurring) {
    const firstWeekly = nextWeeklyReset(offsetHours, new Date(now)).getTime();
    const futureWeeks = firstWeekly > target.atMs ? 0 : Math.floor((target.atMs - firstWeekly) / WEEK_MS) + 1;
    const currentWeekUndone = isRecurringDone(recurring, "weekly-activity", cycles, now, offsetHours) ? 0 : 1;
    weeklyActivity = (currentWeekUndone + futureWeeks) * WEEKLY_ACTIVITY_ASTRITE;

    for (const id of ["tower", "wastes"] as const) {
      const b = cycleBoundary(id, cycles, now, offsetHours);
      const currentUndone = isRecurringDone(recurring, id, cycles, now, offsetHours) ? 0 : 1;
      const futureCycles = b.until > target.atMs ? 0 : Math.floor((target.atMs - b.until) / CYCLE_MS) + 1;
      const amount = (currentUndone + futureCycles) * ENDGAME_ASTRITE;
      if (id === "tower") tower = amount;
      else wastes = amount;
    }
  }

  const upcomingBeforeTarget = upcoming
    .filter((e) => Date.parse(e.startsAt) < target.atMs)
    .reduce((s, e) => s + (e.astrite ?? 0), 0);
  const events = plan.addEvents ? eventsLive + upcomingBeforeTarget : 0;

  const parts: string[] = [];
  if (dailies > 0) parts.push(`${fmt(dailies)} dailies`);
  if (lunite > 0) parts.push(`${fmt(lunite)} Lunite`);
  if (weeklyActivity > 0) parts.push(`${fmt(weeklyActivity)} Weekly Activity`);
  if (tower > 0) parts.push(`${fmt(tower)} Tower`);
  if (wastes > 0) parts.push(`${fmt(wastes)} Wastes`);
  if (events > 0) parts.push(`${fmt(events)} events`);

  const total = dailies + lunite + weeklyActivity + tower + wastes + events;
  return { total, dailyResets, dailies, lunite, weeklyActivity, tower, wastes, events, parts };
}

/**
 * Derive an estimated Resonator pull average strictly from Kuro's published
 * 1.8% consolidated 5-star rate (55.6 pulls/5-star, ~84 pulls/featured 5-star
 * with 50/50). Weapons are excluded because data/convene-rules.json publishes
 * no weapon consolidated rate; zero numbers are invented.
 */
export function estimatedAveragePulls(plan: AffordPlan): number {
  const i = plan.input;
  const resAvg = 1 / (RULES.resonator.consolidatedRate ?? 0.018); // ~55.56
  const firstFive = Math.max(1, Math.min(RULES.resonator.hardPity - i.resonatorPity, resAvg - i.resonatorPity));
  // First copy: guaranteed takes 1 five-star; 50/50 averages 1.5 five-stars.
  const firstCopy = i.guaranteed ? firstFive : firstFive + 0.5 * resAvg;
  const extraCopies = Math.max(0, i.copies - 1) * (1.5 * resAvg);
  return Math.ceil(firstCopy + extraCopies);
}

/** Three-line outcome: guaranteed ceiling, 50/50 win ceiling, and 1.8% published average. */
export function affordOutcome(plan: AffordPlan, extraAstrite: number, isProjected: boolean): AffordOutcome {
  const i = plan.input;
  const per = RULES.astritePerPull;
  const weapon = i.weaponCopies > 0;
  const totalAstrite = i.astrite + extraAstrite;
  const adjustedInput = { ...i, astrite: totalAstrite };
  const result = planPulls(adjustedInput, RULES);
  const worstTotal = result.worst.resonatorPulls + result.worst.weaponPulls;
  const luckyTotal = result.lucky.resonatorPulls + result.lucky.weaponPulls;
  const have = Math.floor(totalAstrite / per) + i.radiant + (weapon ? i.forging : 0);
  const estSuffix = isProjected ? " (estimated)" : "";

  const note = `Worst case for ${i.copies === 1 ? "one copy" : `${i.copies} copies`}${weapon ? " and the signature weapon" : ""}: ${pullsWord(worstTotal)}. You ${isProjected ? "project" : "have"} ${pullsWord(have)}.`;

  let title: string;
  let sub: string | null = null;
  if (result.worst.verdict.kind === "covered") {
    // Only count Forging Tides toward spare pulls when weapon is requested (matching affordText).
    const spareRes = Math.max(0, i.radiant - result.worst.resonatorPulls);
    const spareWpn = weapon ? Math.max(0, i.forging - result.worst.weaponPulls) : 0;
    const spare = Math.floor(result.worst.verdict.spareAstrite / per) + spareRes + spareWpn;
    title = spare ? `Covered, with ${pullsWord(spare)} to spare${estSuffix}` : `Covered, exactly${estSuffix}`;
  } else if (result.worst.verdict.kind === "short") {
    title = `Short by ${pullsWord(result.worst.verdict.pulls)}${estSuffix}`;
    sub = `${fmt(result.worst.verdict.astrite)} Astrite`;
  } else {
    title = "Covered, exactly";
  }

  let luckyLine: string | null = null;
  if (result.luckyDiffers) {
    if (result.lucky.verdict.kind === "covered") {
      const spareRes = Math.max(0, i.radiant - result.lucky.resonatorPulls);
      const spareWpn = weapon ? Math.max(0, i.forging - result.lucky.weaponPulls) : 0;
      const spare = Math.floor(result.lucky.verdict.spareAstrite / per) + spareRes + spareWpn;
      luckyLine = `Win every 50/50: ${pullsWord(luckyTotal)} at most (${spare ? `covered, ${pullsWord(spare)} to spare` : "covered"})`;
    } else if (result.lucky.verdict.kind === "short") {
      luckyLine = `Win every 50/50: ${pullsWord(luckyTotal)} at most (short by ${pullsWord(result.lucky.verdict.pulls)})`;
    }
  }

  const avg = estimatedAveragePulls(plan);
  const weaponCap = i.weaponCopies * RULES.weapon.hardPity;
  const averageLine = weapon
    ? `Estimated Resonator average from Kuro’s 1.8% rate: about ${pullsWord(avg)} (signature weapon up to ${pullsWord(weaponCap)} more, no published average)`
    : `Estimated average from Kuro’s 1.8% consolidated rate: about ${pullsWord(avg)}`;

  return { title, sub, note, luckyLine, averageLine };
}
