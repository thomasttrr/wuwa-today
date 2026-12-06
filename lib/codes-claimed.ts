import type { RedeemCode } from "./data";
import { codesLiveAt } from "./status";

export const CLAIMED_CODES_KEY = "wuwa-today:codes-claimed";

export type LiveCode = Pick<RedeemCode, "code" | "expiresAt" | "addedAt"> & { rewards?: string };

export function normalizeCode(code: string): string {
  return code.trim().toUpperCase();
}

export function parseClaimedCodes(raw: string | null): ReadonlySet<string> {
  if (!raw) return new Set();
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((x): x is string => typeof x === "string" && x.trim().length > 0).map(normalizeCode));
  } catch {
    return new Set();
  }
}

export function toggleClaimedCode(raw: string | null, code: string): string {
  const key = normalizeCode(code);
  const next = new Set(parseClaimedCodes(raw));
  if (!next.delete(key)) next.add(key);
  return JSON.stringify([...next]);
}

function sortCodes<T extends Pick<RedeemCode, "expiresAt" | "addedAt">>(list: T[]): T[] {
  return [...list].sort((a, b) => {
    const aExp = a.expiresAt ? Date.parse(a.expiresAt) : Infinity;
    const bExp = b.expiresAt ? Date.parse(b.expiresAt) : Infinity;
    if (aExp !== bExp) return aExp - bExp;
    return (b.addedAt ?? "").localeCompare(a.addedAt ?? "");
  });
}

/**
 * Filter out expired codes at `now` and split into unclaimed vs claimed.
 * Timed codes sort soonest-expiry-first so 24-hour livestream drops always
 * sit above standing no-expiry codes like WUTHERINGGIFT.
 */
export function partitionLiveCodes<T extends Pick<RedeemCode, "code" | "expiresAt" | "addedAt">>(
  codes: readonly T[],
  claimed: ReadonlySet<string>,
  now: number,
): { unclaimed: T[]; claimedLive: T[] } {
  const live = codesLiveAt(codes, now);
  const unclaimed: T[] = [];
  const claimedLive: T[] = [];
  for (const c of live) {
    if (claimed.has(normalizeCode(c.code))) claimedLive.push(c);
    else unclaimed.push(c);
  }
  return { unclaimed: sortCodes(unclaimed), claimedLive: sortCodes(claimedLive) };
}
