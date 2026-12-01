/**
 * lib/tier-rank.ts — tier ordering, pure and client-safe (the only import
 * is the tiny tier-order list, shared with scripts/check-data.mjs).
 *
 * indexOf() returns -1 for a tier the list doesn't know, which used to rank
 * it ABOVE T0 and crash the tier explorer (no row to put it in). Here an
 * unknown tier ranks after every known one and never wins.
 */
import order from "@/data/tier-order.json";

/** Community (Prydwen) tier rows, best first. */
export const PRYDWEN_TIERS: readonly string[] = order.prydwen;

/** Position in `rows` (0 = best); unknown tiers rank last. */
export function tierRank(rows: readonly string[], tier: string): number {
  const i = rows.indexOf(tier);
  return i === -1 ? Number.POSITIVE_INFINITY : i;
}

/** Sort comparator for tier letters, best first, unknown last. */
export const byTier = (rows: readonly string[]) => (a: string, b: string) => {
  const ra = tierRank(rows, a);
  const rb = tierRank(rows, b);
  return ra === rb ? 0 : ra < rb ? -1 : 1;
};

/** The best-placed entry with a known tier, or null when none is known. */
export function bestPlacement<T extends { tier: string }>(ps: readonly T[], rows: readonly string[] = PRYDWEN_TIERS): T | null {
  let best: T | null = null;
  for (const p of ps) {
    if (tierRank(rows, p.tier) === Number.POSITIVE_INFINITY) continue;
    if (!best || tierRank(rows, p.tier) < tierRank(rows, best.tier)) best = p;
  }
  return best;
}
