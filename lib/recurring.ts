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
  /** Map of item id -> region-independent cycle reset date key ("YYYY-MM-DD"). */
  doneKey: Record<string, string>;
  /** Legacy epoch-ms storage kept read-compatible for saves created prior to cycle keys. */
  doneUntil: Record<string, number>;
  /** Weekly boss claims used in the current weekly window (0..3). */
  bosses: { key?: string; until?: number; used: number } | null;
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

export const EMPTY_RECURRING: RecurringState = { doneKey: {}, doneUntil: {}, bosses: null };

/** Format an epoch instant as YYYY-MM-DD in the given fixed server offset. */
function serverDateKey(epochMs: number, offsetHours: number): string {
  const d = new Date(epochMs + offsetHours * 3_600_000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Parse YYYY-MM-DD at 04:00 in the given fixed server offset (hours from UTC). */
export function parseResetAnchor(dateStr: string, offsetHours: number): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!m) return Number.NaN;
  const [, y, mo, d] = m;
  return Date.UTC(Number(y), Number(mo) - 1, Number(d), 4, 0, 0, 0) - offsetHours * 3_600_000;
}

/**
 * Exact epoch ms and region-independent calendar key ("YYYY-MM-DD") of the
 * current cycle's reset boundary for `id`.
 * Storing `key` instead of raw `until` keeps completed ticks intact if a
 * player switches server region while the same cycle is still active.
 */
export function cycleBoundary(
  id: RecurringId,
  cycles: EndgameCycles,
  now: number,
  offsetHours: number,
): { key: string; until: number; estimated: boolean } {
  if (id === "weekly-bosses" || id === "weekly-activity") {
    const until = nextWeeklyReset(offsetHours, new Date(now)).getTime();
    return { key: serverDateKey(until, offsetHours), until, estimated: false };
  }
  const anchorStr = id === "tower" ? cycles.towerResetEnd : cycles.wastesResetEnd;
  const anchor = parseResetAnchor(anchorStr, offsetHours);
  if (!Number.isFinite(anchor)) {
    const until = nextWeeklyReset(offsetHours, new Date(now)).getTime();
    return { key: serverDateKey(until, offsetHours), until, estimated: true };
  }
  if (now < anchor) return { key: serverDateKey(anchor, offsetHours), until: anchor, estimated: false };
  const steps = Math.floor((now - anchor) / CYCLE_MS) + 1;
  const until = anchor + steps * CYCLE_MS;
  return { key: serverDateKey(until, offsetHours), until, estimated: true };
}

const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function parseRecurring(raw: string | null): RecurringState {
  if (!raw) return EMPTY_RECURRING;
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    if (!v || typeof v !== "object" || Array.isArray(v)) return EMPTY_RECURRING;
    const doneKey: Record<string, string> = {};
    if (v.doneKey && typeof v.doneKey === "object" && !Array.isArray(v.doneKey)) {
      for (const [k, val] of Object.entries(v.doneKey as Record<string, unknown>)) {
        if (UNSAFE_KEYS.has(k)) continue;
        if (typeof val === "string" && val.length > 0) doneKey[k] = val;
      }
    }
    const doneUntil: Record<string, number> = {};
    if (v.doneUntil && typeof v.doneUntil === "object" && !Array.isArray(v.doneUntil)) {
      for (const [k, val] of Object.entries(v.doneUntil as Record<string, unknown>)) {
        if (UNSAFE_KEYS.has(k)) continue;
        if (typeof val === "number" && Number.isFinite(val)) doneUntil[k] = val;
      }
    }
    let bosses: RecurringState["bosses"] = null;
    if (v.bosses && typeof v.bosses === "object") {
      const b = v.bosses as Record<string, unknown>;
      const usedOk = typeof b.used === "number" && Number.isFinite(b.used);
      const key = typeof b.key === "string" && b.key.length > 0 ? b.key : undefined;
      const until = typeof b.until === "number" && Number.isFinite(b.until) ? b.until : undefined;
      if (usedOk && (key || until !== undefined)) {
        bosses = {
          ...(key ? { key } : {}),
          ...(until !== undefined ? { until } : {}),
          used: Math.max(0, Math.min(WEEKLY_BOSS_MAX, Math.floor(b.used as number))),
        };
      }
    }
    return { doneKey, doneUntil, bosses };
  } catch {
    return EMPTY_RECURRING;
  }
}

export function serializeRecurring(state: RecurringState): string {
  return JSON.stringify({
    doneKey: state.doneKey,
    bosses: state.bosses ? { key: state.bosses.key, used: state.bosses.used } : null,
  });
}

export function weeklyBossesUsed(
  state: RecurringState,
  cycles: EndgameCycles,
  now: number,
  offsetHours: number,
): number {
  const { key, until } = cycleBoundary("weekly-bosses", cycles, now, offsetHours);
  if (!state.bosses) return 0;
  if (state.bosses.key) return state.bosses.key === key ? state.bosses.used : 0;
  return state.bosses.until === until ? state.bosses.used : 0;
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
  const { key, until } = cycleBoundary(id, cycles, now, offsetHours);
  return state.doneKey[id] === key || state.doneUntil[id] === until;
}

export function toggleRecurringItem(
  raw: string | null,
  id: Exclude<RecurringId, "weekly-bosses">,
  cycles: EndgameCycles,
  now: number,
  offsetHours: number,
): string {
  const state = parseRecurring(raw);
  const { key, until } = cycleBoundary(id, cycles, now, offsetHours);
  const doneKey = { ...state.doneKey };
  const wasDone = doneKey[id] === key || state.doneUntil[id] === until;
  if (wasDone) delete doneKey[id];
  else doneKey[id] = key;
  return serializeRecurring({ ...state, doneKey, doneUntil: {} });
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
  const { key } = cycleBoundary("weekly-bosses", cycles, now, offsetHours);
  const cur = weeklyBossesUsed(state, cycles, now, offsetHours);
  let next = cur + delta;
  if (wrap) {
    next = ((next % (WEEKLY_BOSS_MAX + 1)) + (WEEKLY_BOSS_MAX + 1)) % (WEEKLY_BOSS_MAX + 1);
  } else {
    next = Math.max(0, Math.min(WEEKLY_BOSS_MAX, next));
  }
  return serializeRecurring({ ...state, bosses: { key, used: next } });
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
