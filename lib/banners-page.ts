/* The Banners page's logic: the phase rail, which phase opens, the header
   colour, the calculator's saved inputs and its answer, and Who to pull.
   Pure and client-safe; the page passes the clock. */

import plansJson from "@/data/pull-plans.json";
import { formatServerDay, formatServerWeekday, relSpan } from "./dates";
import { livePhaseIndex, type HeroChar, type HeroPhase } from "./hero";
import { DEFAULT_INPUT, normalizeInput, pullsFor, RULES, type PullInput } from "./pulls";
import { questLog, stillToClaim, unlocking, type QuestEvent } from "./quests";

/* ---------- the phase rail ---------- */

export interface BannerTab {
  /** The phase id, or "leak" for the next version's leak tab. */
  id: string;
  name: string;
  state: "live" | "soon" | "past";
  leak: boolean;
  /** Line over the name: "Live now", "Ended", "From Dec 3". */
  top: string;
  /** Line under it: "12d 21h left", "Dec 3", "in 32 days". */
  left: string;
  /** The progress bar over the tab, 0 to 100. */
  fill: number;
}

const DAY = 86_400_000;
const UTC8 = 8 * 3_600_000;
/** Whole server days (UTC+8) from `from` to `to`. */
export const serverDaysTo = (to: number, from: number): number =>
  Math.max(0, Math.floor((to + UTC8) / DAY) - Math.floor((from + UTC8) / DAY));

/** One tab per phase, then the next version's leak tab while it has no phases here. */
export function bannerTabs(
  phases: readonly HeroPhase[],
  next: { version: string; launchAt: string } | null,
  now: number,
): BannerTab[] {
  const tabs: BannerTab[] = phases.map((p) => {
    const start = Date.parse(p.startsAt);
    const end = Date.parse(p.endsAt);
    const base = { id: p.id, name: p.label, leak: false };
    if (now < start) return { ...base, state: "soon", top: `From ${formatServerDay(p.startsAt)}`, left: `in ${relSpan(start - now)}`, fill: 0 };
    if (now >= end) return { ...base, state: "past", top: "Ended", left: formatServerDay(p.endsAt), fill: 100 };
    const fill = Math.min(100, Math.max(0, Math.round((100 * (now - start)) / Math.max(1, end - start))));
    return { ...base, state: "live", top: "Live now", left: `${relSpan(end - now)} left`, fill };
  });
  if (next && !phases.some((p) => p.id.startsWith(`${next.version}-`))) {
    const days = serverDaysTo(Date.parse(next.launchAt), now);
    tabs.push({
      id: "leak",
      name: next.version,
      state: "soon",
      leak: true,
      top: `From ${formatServerDay(next.launchAt)}`,
      left: `in ${days} day${days === 1 ? "" : "s"}`,
      fill: 0,
    });
  }
  return tabs;
}

/** The Home pick's phase, but never one that has ended while a later one runs. */
export function openingPhase(pickPhase: number | null, phases: readonly HeroPhase[], now: number): number {
  return Math.max(pickPhase ?? 0, livePhaseIndex(phases, now));
}

/** The header's colour: the Home pick on their own phase, else the phase's
 *  first 5-star; the leak tab is Fusion. */
export function headerColor(
  tab: number,
  tabs: readonly BannerTab[],
  cast: readonly HeroChar[],
  pick: HeroChar | null,
  fusion: string,
): string {
  const t = tabs[tab];
  if (!t || t.leak) return fusion;
  if (pick && pick.phaseId === t.id) return pick.color;
  return cast.find((c) => c.phaseId === t.id)?.color ?? fusion;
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

export const PULL_PLANS = plansJson as { version: string; accounts: AccountPlan[] };
export const DEFAULT_ACCOUNT: AccountId = "f2p";

/** The chip under a pick: "Phase 1, ends Thu Dec 3". */
export function planWhen(phase: HeroPhase, now: number): string {
  if (now < Date.parse(phase.startsAt)) return `${phase.label}, from ${formatServerWeekday(phase.startsAt)}`;
  if (now < Date.parse(phase.endsAt)) return `${phase.label}, ends ${formatServerWeekday(phase.endsAt)}`;
  return `${phase.label} has ended`;
}
