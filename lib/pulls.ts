/**
 * pulls.ts — the pull calculator's math. Pure: no clock, no storage, no DOM.
 *
 * Plans only on the published ceilings in data/convene-rules.json (hard
 * pity, the 50/50 and the guarantee after a loss). Soft pity is left out on
 * purpose: Kuro doesn't publish it, so the calculator never counts on it.
 * Real pulls usually cost less than the worst case, never more.
 */
import rulesJson from "@/data/convene-rules.json";

export interface BannerRules {
  hardPity: number;
  /** Published consolidated 5-star rate (0.018 = 1.8%), if present in convene-rules.json. */
  consolidatedRate?: number;
  /** Chance the 5-star is the featured one: 0.5 for Resonators, 1 for weapons. */
  featuredChance: number;
  /** Losing the 50/50 makes the next 5-star the featured one. */
  guaranteeAfterLoss: boolean;
}

export interface ConveneRules {
  astritePerPull: number;
  resonator: BannerRules;
  weapon: BannerRules;
}

export const RULES: ConveneRules = rulesJson;

export interface PullInput {
  astrite: number;
  radiant: number;
  forging: number;
  /** Pulls since the last 5-star on the featured Resonator banner. */
  resonatorPity: number;
  /** Lost the last 50/50, so the next 5-star is the featured one. */
  guaranteed: boolean;
  /** Copies of the featured Resonator wanted: 1 = S0, 7 = S6. */
  copies: number;
  weaponPity: number;
  /** Copies of the featured weapon wanted: 1 = R1, 5 = R5. */
  weaponCopies: number;
}

export const MAX_COPIES = 7;
export const MAX_WEAPON_COPIES = 5;
const MAX_ASTRITE = 10_000_000;
const MAX_TIDES = 100_000;

export const DEFAULT_INPUT: PullInput = {
  astrite: 0,
  radiant: 0,
  forging: 0,
  resonatorPity: 0,
  guaranteed: false,
  copies: 1,
  weaponPity: 0,
  weaponCopies: 0,
};

const int = (v: unknown, lo: number, hi: number, fallback: number): number => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.min(hi, Math.max(lo, Math.floor(n)));
};

/** Any value (form state, stored JSON, garbage) to a valid input. Fields that don't parse get their defaults. */
export function normalizeInput(raw: unknown, rules: ConveneRules = RULES): PullInput {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const d = DEFAULT_INPUT;
  return {
    astrite: int(o.astrite, 0, MAX_ASTRITE, d.astrite),
    radiant: int(o.radiant, 0, MAX_TIDES, d.radiant),
    forging: int(o.forging, 0, MAX_TIDES, d.forging),
    resonatorPity: int(o.resonatorPity, 0, rules.resonator.hardPity - 1, d.resonatorPity),
    guaranteed: typeof o.guaranteed === "boolean" ? o.guaranteed : d.guaranteed,
    copies: int(o.copies, 0, MAX_COPIES, d.copies),
    weaponPity: int(o.weaponPity, 0, rules.weapon.hardPity - 1, d.weaponPity),
    weaponCopies: int(o.weaponCopies, 0, MAX_WEAPON_COPIES, d.weaponCopies),
  };
}

export const PULLS_KEY = "wuwa-today:pulls";

/** Stored value to input; anything unreadable gives the defaults. */
export function parsePulls(raw: string | null): PullInput {
  if (!raw) return DEFAULT_INPUT;
  try {
    return normalizeInput(JSON.parse(raw));
  } catch {
    return DEFAULT_INPUT;
  }
}

export const serializePulls = (input: PullInput): string => JSON.stringify(normalizeInput(input));

export interface PullRange {
  /** Pulls that are certain to be enough under the published rules. */
  worst: number;
  /** Pulls if every 50/50 goes your way (equal to worst when there is no 50/50 left). */
  lucky: number;
}

/**
 * Most pulls `copies` featured 5-stars can take, from `pity` pulls in.
 * Infinity when the rules give no ceiling (a 50/50 without a guarantee).
 */
export function pullsFor(copies: number, pity: number, guaranteed: boolean, b: BannerRules): PullRange {
  if (copies <= 0) return { worst: 0, lucky: 0 };
  const first = b.hardPity - Math.min(Math.max(pity, 0), b.hardPity - 1);
  const lucky = first + (copies - 1) * b.hardPity;
  if (b.featuredChance >= 1) return { worst: lucky, lucky };
  if (!b.guaranteeAfterLoss) return { worst: Infinity, lucky };
  // A loss costs one more full pity, then the featured one is certain.
  const worst = first + (guaranteed ? 0 : b.hardPity) + (copies - 1) * 2 * b.hardPity;
  return { worst, lucky };
}

export type Verdict =
  | { kind: "nothing" }
  | { kind: "covered"; sparePulls: number; spareAstrite: number }
  | { kind: "short"; pulls: number; astrite: number };

export interface Scenario {
  resonatorPulls: number;
  weaponPulls: number;
  /** Astrite still needed after Radiant Tides pay for Resonator pulls and Forging Tides for weapon pulls. */
  astriteNeeded: number;
  verdict: Verdict;
}

export interface PullPlan {
  /** Pulls the visitor can make right now: Astrite / 160 plus both Tides. */
  pullsOwned: number;
  worst: Scenario;
  lucky: Scenario;
  /** False when lucky equals worst, so the UI can skip repeating it. */
  luckyDiffers: boolean;
}

function scenario(input: PullInput, resonatorPulls: number, weaponPulls: number, per: number): Scenario {
  if (resonatorPulls === 0 && weaponPulls === 0) {
    return { resonatorPulls, weaponPulls, astriteNeeded: 0, verdict: { kind: "nothing" } };
  }
  // Tides only fund their own banner; Astrite buys either kind and covers the rest.
  const radiantUsed = Math.min(input.radiant, resonatorPulls);
  const forgingUsed = Math.min(input.forging, weaponPulls);
  const astritePulls = resonatorPulls - radiantUsed + (weaponPulls - forgingUsed);
  const astriteNeeded = astritePulls * per;
  if (input.astrite >= astriteNeeded) {
    const spareAstrite = input.astrite - astriteNeeded;
    const spareTides = input.radiant - radiantUsed + (input.forging - forgingUsed);
    return {
      resonatorPulls,
      weaponPulls,
      astriteNeeded,
      verdict: { kind: "covered", sparePulls: Math.floor(spareAstrite / per) + spareTides, spareAstrite },
    };
  }
  const shortAstrite = astriteNeeded - input.astrite;
  return {
    resonatorPulls,
    weaponPulls,
    astriteNeeded,
    verdict: { kind: "short", pulls: Math.ceil(shortAstrite / per), astrite: shortAstrite },
  };
}

export function planPulls(raw: PullInput, rules: ConveneRules = RULES): PullPlan {
  const input = normalizeInput(raw, rules);
  const per = rules.astritePerPull;
  const res = pullsFor(input.copies, input.resonatorPity, input.guaranteed, rules.resonator);
  const wpn = pullsFor(input.weaponCopies, input.weaponPity, false, rules.weapon);
  const worst = scenario(input, res.worst, wpn.worst, per);
  const lucky = scenario(input, res.lucky, wpn.lucky, per);
  return {
    pullsOwned: Math.floor(input.astrite / per) + input.radiant + input.forging,
    worst,
    lucky,
    luckyDiffers: res.lucky !== res.worst || wpn.lucky !== wpn.worst,
  };
}

/** "S0" for 1 copy … "S6" for 7. */
export const sequenceLabel = (copies: number) => `S${copies - 1}`;
/** "R1" for 1 copy … "R5" for 5. */
export const refineLabel = (copies: number) => `R${copies}`;
