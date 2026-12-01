/* Home's hero: the current version's 5-star cast, one picked at a time.
   Client-safe (no data imports): lib/hero-data.ts builds the cast on the
   server and the page passes it down. The pick is remembered per phase, so
   a new phase always opens on its own first 5-star. */

export const HERO_KEY = "wuwa-today-hero";
/** Fired by the Home hero on every switch (`detail: { index }`); the Shell
 *  listens so the site colour follows the pick. */
export const HERO_EVENT = "wuwa-today:hero";

export interface HeroPhase {
  id: string;
  label: string;
  startsAt: string;
  endsAt: string;
}

/** Full-body render placed in the hero. Numbers are px at the 390px design
 *  width: x, y, w place the render; tx, ty, tw place it in the small tile. */
export interface HeroArt {
  src: string;
  srcSet: string;
  x: number;
  y: number;
  w: number;
  tx: number;
  ty: number;
  tw: number;
}

export interface HeroChar {
  /** Short display name: "Xuanling". */
  name: string;
  slug: string;
  /** "Yangyang: Xuanling, Havoc, Sword" or "Spectro, Pistols, new 5★ support". */
  meta: string;
  element: string;
  color: string;
  phaseId: string;
  isNew: boolean;
  tier: string | null;
  pullShort: string | null;
  /** Best teammates, at most 2. */
  mates: { slug: string; name: string }[];
  art: HeroArt | null;
  /** Square portrait: "/images/chars/<slug>.webp". */
  face: string;
}

/** The phase whose window holds `now`. Before the first, the first; after the
 *  last, the last; in a gap between two phases, the later one. */
export function livePhaseIndex(phases: readonly HeroPhase[], now: number): number {
  for (let i = 0; i < phases.length; i++) {
    if (now < Date.parse(phases[i].endsAt)) return i;
  }
  return Math.max(0, phases.length - 1);
}

/** The live phase's first 5-star (or 0 when the cast has none from it). */
export function defaultPick(cast: readonly HeroChar[], phases: readonly HeroPhase[], now: number): number {
  const live = phases[livePhaseIndex(phases, now)];
  const i = live ? cast.findIndex((c) => c.phaseId === live.id) : -1;
  return i < 0 ? 0 : i;
}

/** The saved pick if it was made during the live phase, else the default. */
export function readPick(
  raw: string | null,
  cast: readonly HeroChar[],
  phases: readonly HeroPhase[],
  now: number,
): number {
  const fallback = defaultPick(cast, phases, now);
  if (!raw) return fallback;
  let saved: unknown;
  try {
    saved = JSON.parse(raw);
  } catch {
    return fallback;
  }
  if (!saved || typeof saved !== "object") return fallback;
  const { name, phase } = saved as { name?: unknown; phase?: unknown };
  const live = phases[livePhaseIndex(phases, now)];
  if (!live || phase !== live.id) return fallback;
  const i = cast.findIndex((c) => c.name === name);
  return i < 0 ? fallback : i;
}

export function serializePick(name: string, phaseId: string): string {
  return JSON.stringify({ name, phase: phaseId });
}
