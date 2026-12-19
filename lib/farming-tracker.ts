export const FARMING_KEY = "wuwa-today:farming";
export const MAX_PINNED = 3;

export interface FarmingSummaryItem {
  key: string;
  name: string;
  qty: string;
  where: string;
  /** Non-null only for true Weekly boss materials (e.g. 26). */
  weeklyMax: number | null;
}

export interface FarmingSummary {
  slug: string;
  name: string;
  color: string;
  face: string;
  items: FarmingSummaryItem[];
}

export interface FarmingState {
  pinned: string[];
  done: Record<string, string[]>;
  weeklyHave: Record<string, number>;
}

export const EMPTY_FARMING: FarmingState = { pinned: [], done: {}, weeklyHave: {} };

/** Stable key matching both ResonatorPage and /farming-index.json. */
export function farmingItemKey(head: string, name: string): string {
  return `${head}:${name}`;
}

/**
 * Detect weekly boss drops by the "Weekly boss" prefix (handles both
 * "Weekly boss, Hecate" and "Weekly boss Sigillum, ...").
 * Ascension boss rows start with "World boss" and always return null.
 */
export function weeklyBossNeed(where: string, qty: string): number | null {
  if (!/^Weekly boss(?:\b|,)/i.test(where.trim())) return null;
  const n = Number(qty.trim());
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
}

const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function parseFarming(raw: string | null): FarmingState {
  if (!raw) return EMPTY_FARMING;
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    if (!v || typeof v !== "object" || Array.isArray(v)) return EMPTY_FARMING;
    const pinned = Array.isArray(v.pinned)
      ? [...new Set(v.pinned.filter((x): x is string => typeof x === "string" && x.length > 0 && !UNSAFE_KEYS.has(x)))].slice(0, MAX_PINNED)
      : [];
    const done: Record<string, string[]> = {};
    if (v.done && typeof v.done === "object" && !Array.isArray(v.done)) {
      for (const [slug, arr] of Object.entries(v.done as Record<string, unknown>)) {
        if (UNSAFE_KEYS.has(slug)) continue;
        if (Array.isArray(arr)) {
          const clean = [...new Set(arr.filter((x): x is string => typeof x === "string" && x.length > 0))];
          if (clean.length > 0) done[slug] = clean;
        }
      }
    }
    const weeklyHave: Record<string, number> = {};
    if (v.weeklyHave && typeof v.weeklyHave === "object" && !Array.isArray(v.weeklyHave)) {
      for (const [slug, count] of Object.entries(v.weeklyHave as Record<string, unknown>)) {
        if (UNSAFE_KEYS.has(slug)) continue;
        if (typeof count === "number" && Number.isFinite(count) && count >= 0) {
          weeklyHave[slug] = Math.floor(count);
        }
      }
    }
    return { pinned, done, weeklyHave };
  } catch {
    return EMPTY_FARMING;
  }
}

export function serializeFarming(state: FarmingState): string {
  return JSON.stringify(state);
}

export function togglePinned(raw: string | null, slug: string): string {
  const state = parseFarming(raw);
  const exists = state.pinned.includes(slug);
  const pinned = exists
    ? state.pinned.filter((s) => s !== slug)
    : [...state.pinned.slice(-(MAX_PINNED - 1)), slug];
  return serializeFarming({ ...state, pinned });
}

export function toggleFarmItem(raw: string | null, slug: string, key: string): string {
  const state = parseFarming(raw);
  const prev = new Set(state.done[slug] ?? []);
  if (!prev.delete(key)) prev.add(key);
  const done = { ...state.done };
  if (prev.size > 0) done[slug] = [...prev];
  else delete done[slug];
  return serializeFarming({ ...state, done });
}

export function setWeeklyHave(raw: string | null, slug: string, have: number, need: number, key: string): string {
  const state = parseFarming(raw);
  const clamped = Math.max(0, Math.min(need, Math.floor(have)));
  const weeklyHave = { ...state.weeklyHave, [slug]: clamped };
  const prev = new Set(state.done[slug] ?? []);
  if (clamped >= need) prev.add(key);
  else prev.delete(key);
  const done = { ...state.done };
  if (prev.size > 0) done[slug] = [...prev];
  else delete done[slug];
  return serializeFarming({ ...state, done, weeklyHave });
}

/**
 * Estimate remaining weekly boss claims (~3 drops/claim at high SOL3 Phase).
 * Always returned with an explicit "estimated" phrasing.
 */
export function weeklyBossRemaining(
  have: number,
  need: number,
  bossClaimsLeftThisWeek: number,
): { remaining: number; claimsNeeded: number; weeksNeeded: number; label: string } {
  const remaining = Math.max(0, need - Math.max(0, Math.floor(have)));
  if (remaining === 0) {
    return { remaining: 0, claimsNeeded: 0, weeksNeeded: 0, label: "Weekly boss drops done" };
  }
  const claimsNeeded = Math.ceil(remaining / 3);
  const afterThisWeek = Math.max(0, claimsNeeded - Math.max(0, bossClaimsLeftThisWeek));
  const weeksNeeded = afterThisWeek === 0 ? 0 : Math.ceil(afterThisWeek / 3);
  const claimsWord = `${claimsNeeded} claim${claimsNeeded === 1 ? "" : "s"}`;
  const label =
    weeksNeeded === 0
      ? `~${claimsWord} left, finish this week (estimated)`
      : `~${claimsWord}, about ${weeksNeeded} more week${weeksNeeded === 1 ? "" : "s"} (estimated)`;
  return { remaining, claimsNeeded, weeksNeeded, label };
}
