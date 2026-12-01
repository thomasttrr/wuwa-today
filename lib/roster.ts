/**
 * lib/roster.ts — the visitor's owned-Resonator list, stored on the device
 * and shared by /teams and /tier-list. Pure helpers; the React side is
 * components/useRoster.ts.
 */

export const ROSTER_KEY = "wuwa-today:roster";

/**
 * Stored JSON → set of slugs. Anything that isn't a JSON array of strings
 * (hand-edited, another app's value, a truncated write) reads as an empty
 * roster instead of throwing or turning a string into a set of letters.
 */
export function parseRoster(raw: string | null): Set<string> {
  if (!raw) return new Set();
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? new Set(v.filter((x): x is string => typeof x === "string" && x.length > 0)) : new Set();
  } catch {
    return new Set();
  }
}

/** Set of slugs → stored JSON, sorted so the same roster always writes the same string. */
export function serializeRoster(owned: ReadonlySet<string>): string {
  return JSON.stringify([...owned].sort());
}

/** A copy of `owned` with `slug` added or removed. */
export function toggled(owned: ReadonlySet<string>, slug: string): Set<string> {
  const next = new Set(owned);
  if (next.has(slug)) next.delete(slug);
  else next.add(slug);
  return next;
}
