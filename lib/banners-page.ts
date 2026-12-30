/* The Banners page's logic: the phase rail, which phase opens, the header
   colour, the calculator's saved inputs and its answer, and Who to pull.
   Pure and client-safe; the page passes the clock. */

import plansJson from "@/data/pull-plans.json";
import { formatServerDay, formatServerWeekday, relSpan } from "./dates";
import { livePhaseIndex, type HeroChar, type HeroPhase } from "./hero";
import { DEFAULT_INPUT, normalizeInput, pullsFor, RULES, type PullInput } from "./pulls";
import { questLog, stillToClaim, unlocking, type QuestEvent } from "./quests";
import { waitingRows, type RerunData, type Run, type WaitRow } from "./reruns";
import type { IndexRow } from "./split-index";

/* ---------- the phase rail ---------- */

export interface BannerTab {
  id: string;
  name: string;
  state: "live" | "soon" | "past";
  /** Line over the name: "Live now", "Ended", "From Dec 3". */
  top: string;
  /** Line under it: "12d 21h left", "Dec 3", "in 32 days". */
  left: string;
  /** The progress bar over the tab, 0 to 100. */
  fill: number;
}


/** The phase running at `now` (start <= now < end), or null in a gap
 *  between phases and after the last. */
export function runningPhase(phases: readonly HeroPhase[], now: number): number | null {
  const i = phases.findIndex((p) => now >= Date.parse(p.startsAt) && now < Date.parse(p.endsAt));
  return i < 0 ? null : i;
}

/** The first phase still to start, or null. */
export function comingPhase(phases: readonly HeroPhase[], now: number): number | null {
  const i = phases.findIndex((p) => now < Date.parse(p.startsAt));
  return i < 0 ? null : i;
}

/** What to say when no banner is running and none is scheduled. */
export function idleLine(next: { version: string; launchAt: string } | null, now: number): string {
  if (!next) return "No banner is running right now.";
  return now < Date.parse(next.launchAt)
    ? `Version ${next.version} launches ${formatServerWeekday(next.launchAt)}. Kuro hasn’t announced its banners yet.`
    : `Version ${next.version} is out. Its banners go up here once Kuro’s notice is checked.`;
}

/** One tab per phase. */
export function bannerTabs(phases: readonly HeroPhase[], now: number): BannerTab[] {
  return phases.map((p) => {
    const start = Date.parse(p.startsAt);
    const end = Date.parse(p.endsAt);
    const base = { id: p.id, name: p.label };
    if (now < start) return { ...base, state: "soon" as const, top: `From ${formatServerDay(p.startsAt)}`, left: `in ${relSpan(start - now)}`, fill: 0 };
    if (now >= end) return { ...base, state: "past" as const, top: "Ended", left: formatServerDay(p.endsAt), fill: 100 };
    const fill = Math.min(100, Math.max(0, Math.round((100 * (now - start)) / Math.max(1, end - start))));
    return { ...base, state: "live" as const, top: "Live now", left: `${relSpan(end - now)} left`, fill };
  });
}

/** The Home pick's phase, but never one that has ended while a later one runs. */
export function openingPhase(pickPhase: number | null, phases: readonly HeroPhase[], now: number): number {
  return Math.max(pickPhase ?? 0, livePhaseIndex(phases, now));
}

/** The tab a "#phase-N" link opens: the first phase N that hasn't ended,
 *  or null for any other hash and once every phase N has ended. */
export function phaseForHash(hash: string, tabs: readonly BannerTab[]): number | null {
  const m = /^phase-(\d+)$/.exec(hash);
  if (!m) return null;
  const i = tabs.findIndex((t) => t.id.endsWith(`-phase-${m[1]}`) && t.state !== "past");
  return i < 0 ? null : i;
}

/** The Resonator a phase tab features (its colour, and its art on desktop):
 *  the Home pick on their own phase, else the phase's first 5-star. */
export function featuredChar(tab: number, tabs: readonly BannerTab[], cast: readonly HeroChar[], pick: HeroChar | null): HeroChar | null {
  const t = tabs[tab];
  if (!t) return null;
  if (pick && pick.phaseId === t.id) return pick;
  return cast.find((c) => c.phaseId === t.id) ?? null;
}

/** The header's colour: the featured Resonator's, else the fallback. */
export function headerColor(
  tab: number,
  tabs: readonly BannerTab[],
  cast: readonly HeroChar[],
  pick: HeroChar | null,
  fallback: string,
): string {
  return featuredChar(tab, tabs, cast, pick)?.color ?? fallback;
}

/**
 * After a phase pick, whether to bring the panel into view: yes once its top
 * has gone under the bar (a pick from the desktop left half, made deep in the
 * page, would otherwise change only an off-screen panel).
 */
export function phasePickScroll({ panelTop, barH }: { panelTop: number; barH: number }): boolean {
  return panelTop < barH;
}

/** The phase panel's title: "Version 4.0, Phase 2". */
export function panelTitle(tab: BannerTab, rowsTitle: string | null): string {
  return rowsTitle ?? tab.name;
}

/** Waiting for a rerun: every limited 5-star by phases since their last
 *  banner, counted from the live phase (in a gap, the one about to start). */
export function waitingAll(
  phases: readonly HeroPhase[],
  rows: readonly { number: number | null }[],
  reruns: { data: RerunData; runs: Run[] },
  now: number,
): WaitRow[] {
  const current = rows[livePhaseIndex(phases, now)];
  return current?.number ? waitingRows(reruns.data, reruns.runs, current.number) : [];
}

/** The desktop index: the phase panel (with its 5-star count), Who to pull,
 *  the calculator, and the reruns while anyone is waiting (RerunList renders
 *  nothing otherwise). */
export function bannerIndex({ title, fives, waiting }: { title: string; fives: number | null; waiting: number }): IndexRow[] {
  const rows: IndexRow[] = [
    { id: "bn-panel", label: title, ...(fives === null ? {} : { count: fives }) },
    { id: "who", label: "Who to pull" },
    { id: "afford", label: "Can you afford it?" },
  ];
  if (waiting > 0) rows.push({ id: "reruns", label: "Waiting for a rerun", count: waiting });
  return rows;
}

/* ---------- Can you afford it ---------- */

/** The old Pull planner's key, so numbers saved there carry over. */
export const AFFORD_KEY = "wuwa-today:pulls";
export const MAX_AFFORD_COPIES = 3;

export interface Afford {
  input: PullInput;
  /** Add the Astrite still to claim from events. */
  addEvents: boolean;
}

function fitAfford(raw: unknown): Afford {
  const input = normalizeInput(raw);
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    input: {
      ...input,
      copies: Math.min(MAX_AFFORD_COPIES, Math.max(1, input.copies)),
      // One weapon, from no pity: its worst case is a flat 80.
      weaponCopies: input.weaponCopies > 0 ? 1 : 0,
      weaponPity: 0,
    },
    addEvents: o.addEvents === true,
  };
}

/** Saved value to calculator state; anything unreadable gives an empty calculator. */
export function parseAfford(raw: string | null): Afford {
  if (!raw) return fitAfford(DEFAULT_INPUT);
  try {
    return fitAfford(JSON.parse(raw));
  } catch {
    return fitAfford(DEFAULT_INPUT);
  }
}

export function serializeAfford(a: Afford): string {
  const f = fitAfford({ ...a.input, addEvents: a.addEvents });
  return JSON.stringify({ ...f.input, addEvents: f.addEvents });
}

const num = (n: number) => n.toLocaleString("en-US");
const pulls = (n: number) => `${num(n)} pull${n === 1 ? "" : "s"}`;

/** The worst case under the published rules, in words. */
export function affordText(a: Afford, eventAstrite: number): { title: string; sub: string | null; note: string } {
  const i = a.input;
  const per = RULES.astritePerPull;
  const weapon = i.weaponCopies > 0;
  const astrite = i.astrite + (a.addEvents ? eventAstrite : 0);
  const res = pullsFor(i.copies, i.resonatorPity, i.guaranteed, RULES.resonator).worst;
  const wpn = weapon ? pullsFor(1, 0, false, RULES.weapon).worst : 0;
  // Radiant Tides pay for character pulls, Forging Tides for weapon pulls, Astrite for the rest.
  const need = (Math.max(0, res - i.radiant) + Math.max(0, wpn - i.forging)) * per;
  const have = Math.floor(astrite / per) + i.radiant + (weapon ? i.forging : 0);
  const note = `Worst case for ${i.copies === 1 ? "one copy" : `${i.copies} copies`}${weapon ? " and the signature weapon" : ""}: ${pulls(res + wpn)}. You have ${num(have)}.`;
  if (astrite >= need) {
    const spare = Math.floor((astrite - need) / per) + Math.max(0, i.radiant - res);
    return { title: spare ? `Covered, with ${pulls(spare)} to spare` : "Covered, exactly", sub: null, note };
  }
  const short = need - astrite;
  return { title: `Short by ${pulls(Math.ceil(short / per))}`, sub: `${num(short)} Astrite`, note };
}

/** Astrite still to claim from live events not ticked off, plus events still to come. */
export function eventAstrite(events: readonly QuestEvent[], ticks: ReadonlySet<string>, now: number): number {
  const { live, upcoming } = questLog(events, now);
  return stillToClaim(live, ticks) + unlocking(upcoming).astrite;
}

/* ---------- Who to pull ---------- */

export type AccountId = "new" | "f2p" | "low" | "vet";

export interface AccountPlan {
  id: AccountId;
  label: string;
  /** Character slugs; the first is the headline pick. */
  picks: string[];
  pick: string;
  who: string;
  why: string;
  alt: string;
}

/** The labelled save-for-next-version note under Who to pull, when the
 *  plans carry one. It retires with the plans it was written for. */
export interface SaveForNext {
  label: string;
  text: string;
  linkLabel: string;
  href: string;
}

export const PULL_PLANS = plansJson as { version: string; accounts: AccountPlan[]; saveForNext?: SaveForNext; phase2Guide?: SaveForNext };
export const DEFAULT_ACCOUNT: AccountId = "f2p";

/** The chip under a pick: "Phase 1, ends Thu Dec 3". */
export function planWhen(phase: HeroPhase, now: number): string {
  if (now < Date.parse(phase.startsAt)) return `${phase.label}, from ${formatServerWeekday(phase.startsAt)}`;
  if (now < Date.parse(phase.endsAt)) return `${phase.label}, ends ${formatServerWeekday(phase.endsAt)}`;
  return `${phase.label} has ended`;
}
