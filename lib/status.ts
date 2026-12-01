/**
 * lib/status.ts — date-driven status rules, pure (no JSON imports) so they
 * can be tested with fixtures. lib/data.ts applies them to the real data at
 * the build instant.
 */

export type Status = "upcoming" | "active" | "ended";

/**
 * The build instant. WUWA_BUILD_NOW (any ISO time) previews the site on
 * another day; unset, it is the real build time. A value that doesn't parse
 * throws instead of becoming NaN, which used to read every banner and event
 * as ended and still build.
 */
export function parseBuildNow(raw: string | undefined, fallback: number): number {
  if (raw === undefined || raw.trim() === "") return fallback;
  const t = Date.parse(raw);
  if (Number.isNaN(t)) {
    throw new Error(`[wuwa-today] WUWA_BUILD_NOW is not a date: "${raw}". Use an ISO time such as 2026-12-22T12:00:00Z, or unset it.`);
  }
  return t;
}

/**
 * Status from the dates at `now`, not the stored `status` field: the stored
 * field only changes when someone edits the JSON. The stored value is the
 * fallback only when the start date is unusable.
 */
export function statusAt<T extends { startsAt: string; endsAt: string | null; status: string }>(x: T, now: number): string {
  const s = Date.parse(x.startsAt);
  const e = x.endsAt ? Date.parse(x.endsAt) : null;
  if (Number.isNaN(s)) return x.status;
  if (now < s) return "upcoming";
  if (e === null || Number.isNaN(e)) return "active";
  return now < e ? "active" : "ended";
}

/**
 * Live items, the most recently started first. Estimated phase times can
 * overlap for a few hours (check-data warns); during the overlap the newer
 * phase is the one the site should lead with.
 */
export function liveNewestFirst<T extends { startsAt: string; endsAt: string | null; status: string }>(xs: readonly T[], now: number): T[] {
  return xs.filter((x) => statusAt(x, now) === "active").sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));
}

/** Codes still redeemable at `now`. No expiry, or one that doesn't parse, keeps the code. */
export function codesLiveAt<T extends { expiresAt: string | null }>(codes: readonly T[], now: number): T[] {
  return codes.filter((c) => !c.expiresAt || Number.isNaN(Date.parse(c.expiresAt)) || Date.parse(c.expiresAt) > now);
}

/** The most recently added code still working at `now` (file order breaks
 *  ties, and codes with no added date come after dated ones), or null. */
export function newestLiveCode<T extends { expiresAt: string | null; addedAt?: string }>(codes: readonly T[], now: number): T | null {
  const added = (c: T) => (c.addedAt ? Date.parse(c.addedAt) : -Infinity);
  return codesLiveAt(codes, now).reduce<T | null>((best, c) => (best === null || added(c) > added(best) ? c : best), null);
}
