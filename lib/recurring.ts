import { nextWeeklyReset } from "./dates";

export const RECURRING_KEY = "wuwa-today:recurring";
export const CYCLE_MS = 28 * 86_400_000;
export const WEEKLY_BOSS_MAX = 3;

export type RecurringId = "weekly-bosses" | "weekly-activity" | "tower" | "wastes";

export interface EndgameCycles {
  /** YYYY-MM-DD from data/teams.json tower.resetEnd (e.g. "2026-12-07"). */
  towerResetEnd: string;
  /** YYYY-MM-DD from data/teams.json wastes.resetEnd (e.g. "2026-12-21"). */
  wastesResetEnd: string;
}

export interface RecurringState {
  /** Map of item id -> exact epoch ms of the reset boundary it was completed for. */
  doneUntil: Record<string, number>;
  /** Weekly boss claims used in the current weekly window (0..3). */
  bosses: { until: number; used: number } | null;
}

export interface RecurringMeta {
  id: RecurringId;
  label: string;
  astrite: number;
  sub: string;
  guideHref?: string;
}

export const RECURRING_ITEMS: readonly RecurringMeta[] = [
  {
    id: "weekly-bosses",
    label: "Weekly bosses",
    astrite: 0,
    sub: "3 half-price claims (30 Waveplates each)",
  },
  {
    id: "weekly-activity",
    label: "Weekly Activity",
    astrite: 160,
    sub: "5,000 pts across Thousand Gateways or Phantasma Dreamland",
  },
  {
    id: "tower",
    label: "Tower of Adversity",
    astrite: 800,
    sub: "Hazard Zone full clear",
    guideHref: "/tower-of-adversity",
  },
  {
    id: "wastes",
    label: "Whimpering Wastes",
    astrite: 800,
    sub: "625 Chasm, 175 Torrents",
    guideHref: "/whimpering-wastes",
  },
];

export const EMPTY_RECURRING: RecurringState = { doneUntil: {}, bosses: null };

/** Parse YYYY-MM-DD at 04:00 in the given fixed server offset (hours from UTC). */
export function parseResetAnchor(dateStr: string, offsetHours: number): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!m) return Number.NaN;
  const [, y, mo, d] = m;
  return Date.UTC(Number(y), Number(mo) - 1, Number(d), 4, 0, 0, 0) - offsetHours * 3_600_000;
}

/**
 * Exact epoch ms of the current cycle's reset boundary for `id`.
 * Weekly resets are exact Monday 04:00 server time.
 * Tower / Wastes use confirmed dates from data/teams.json while `now < anchor`;
 * stepped-forward 28-day cycles past the anchor are flagged `estimated: true`
 * because Kuro has adjusted cycle lengths across major version boundaries.
 */
export function cycleBoundary(
  id: RecurringId,
  cycles: EndgameCycles,
  now: number,
  offsetHours: number,
): { until: number; estimated: boolean } {
  if (id === "weekly-bosses" || id === "weekly-activity") {
    return { until: nextWeeklyReset(offsetHours, new Date(now)).getTime(), estimated: false };
  }
  const anchorStr = id === "tower" ? cycles.towerResetEnd : cycles.wastesResetEnd;
  const anchor = parseResetAnchor(anchorStr, offsetHours);
  if (!Number.isFinite(anchor)) {
    return { until: nextWeeklyReset(offsetHours, new Date(now)).getTime(), estimated: true };
  }
  if (now < anchor) return { until: anchor, estimated: false };
  const steps = Math.floor((now - anchor) / CYCLE_MS) + 1;
  return { until: anchor + steps * CYCLE_MS, estimated: true };
}

export function parseRecurring(raw: string | null): RecurringState {
  if (!raw) return EMPTY_RECURRING;
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    if (!v || typeof v !== "object") return EMPTY_RECURRING;
    const doneUntil: Record<string, number> = {};
    if (v.doneUntil && typeof v.doneUntil === "object") {
      for (const [k, val] of Object.entries(v.doneUntil as Record<string, unknown>)) {
        if (typeof val === "number" && Number.isFinite(val)) doneUntil[k] = val;
      }
    }
    let bosses: RecurringState["bosses"] = null;
    if (v.bosses && typeof v.bosses === "object") {
      const b = v.bosses as Record<string, unknown>;
      if (typeof b.until === "number" && Number.isFinite(b.until) && typeof b.used === "number" && Number.isFinite(b.used)) {
        bosses = { until: b.until, used: Math.max(0, Math.min(WEEKLY_BOSS_MAX, Math.floor(b.used))) };
      }
    }
    return { doneUntil, bosses };
  } catch {
    return EMPTY_RECURRING;
  }
}

export function serializeRecurring(state: RecurringState): string {
  return JSON.stringify(state);
}

export function weeklyBossesUsed(
  state: RecurringState,
  cycles: EndgameCycles,
  now: number,
  offsetHours: number,
): number {
  const { until } = cycleBoundary("weekly-bosses", cycles, now, offsetHours);
  if (!state.bosses || state.bosses.until !== until) return 0;
  return state.bosses.used;
}

export function isRecurringDone(
  state: RecurringState,
  id: RecurringId,
  cycles: EndgameCycles,
  now: number,
  offsetHours: number,
): boolean {
  if (id === "weekly-bosses") {
    return weeklyBossesUsed(state, cycles, now, offsetHours) >= WEEKLY_BOSS_MAX;
  }
  const { until } = cycleBoundary(id, cycles, now, offsetHours);
  return state.doneUntil[id] === until;
}

export function toggleRecurringItem(
  raw: string | null,
  id: Exclude<RecurringId, "weekly-bosses">,
  cycles: EndgameCycles,
  now: number,
  offsetHours: number,
): string {
  const state = parseRecurring(raw);
  const { until } = cycleBoundary(id, cycles, now, offsetHours);
  const doneUntil = { ...state.doneUntil };
  if (doneUntil[id] === until) delete doneUntil[id];
  else doneUntil[id] = until;
  return serializeRecurring({ ...state, doneUntil });
}

/** Advance weekly boss claims: if `wrap` is true (single-button tap), 3 wraps back to 0. */
export function stepWeeklyBosses(
  raw: string | null,
  delta: number,
  cycles: EndgameCycles,
  now: number,
  offsetHours: number,
  wrap = true,
): string {
  const state = parseRecurring(raw);
  const { until } = cycleBoundary("weekly-bosses", cycles, now, offsetHours);
  const cur = state.bosses && state.bosses.until === until ? state.bosses.used : 0;
  let next = cur + delta;
  if (wrap) {
    next = ((next % (WEEKLY_BOSS_MAX + 1)) + (WEEKLY_BOSS_MAX + 1)) % (WEEKLY_BOSS_MAX + 1);
  } else {
    next = Math.max(0, Math.min(WEEKLY_BOSS_MAX, next));
  }
  return serializeRecurring({ ...state, bosses: { until, used: next } });
}

/** Unchecked Astrite remaining in the current weekly + endgame windows. */
export function recurringAstriteLeft(
  state: RecurringState,
  cycles: EndgameCycles,
  now: number,
  offsetHours: number,
): number {
  let total = 0;
  for (const item of RECURRING_ITEMS) {
    if (item.astrite > 0 && !isRecurringDone(state, item.id, cycles, now, offsetHours)) {
      total += item.astrite;
    }
  }
  return total;
}
