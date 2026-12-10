/* The Characters page's logic (spec, round 3 part 8): faces by tier, the
   element chips, and the Now and Next badges. Client-safe: the server builds
   the groups (lib/characters-props.ts) and the page only filters and dates
   them, so the badges flip at the phase change on a page built days before. */

/** A banner phase's window, numbered as the rerun tracker counts (3.8 Phase 1 is 45). */
export interface PhaseWindow {
  startsAt: string;
  endsAt: string;
  number: number | null;
}

export type BannerState = "now" | "next" | null;

/**
 * "now" when one of the Resonator's runs holds `now`, "next" when one starts
 * with the first phase still to come, else null.
 */
export function bannerState(runs: readonly PhaseWindow[], phases: readonly PhaseWindow[], now: number): BannerState {
  if (runs.some((r) => now >= Date.parse(r.startsAt) && now < Date.parse(r.endsAt))) return "now";
  // The first phase still to start (comingPhase in lib/banners-page.ts, kept
  // here so the page doesn't load the pull plans).
  const coming = phases.find((p) => now < Date.parse(p.startsAt));
  return coming && runs.some((r) => r.startsAt === coming.startsAt) ? "next" : null;
}

export interface RosterFace {
  slug: string;
  /** Short: "Xuanling" for Yangyang Xuanling. */
  name: string;
  element: string;
  color: string;
  rarity: number;
  /** "SS", "S+" and so on; null while unranked. */
  tier: string | null;
  /** The 500px icon, cropped to the face by CSS. */
  face: string;
  /** The live and next version's phases this Resonator is a featured 5★ on. */
  runs: PhaseWindow[];
}

export interface TierGroup {
  /** The heading's anchor: "tier-ss". */
  id: string;
  /** "SS", or "4.0" for the unranked Resonators of that version. */
  tier: string;
  label: string;
  faces: RosterFace[];
}

/** The chips' order, as on the board. */
export const ELEMENTS = ["Spectro", "Aero", "Glacio", "Havoc", "Fusion", "Electro"] as const;

/** "SS" gives "tier-ss", "S+" "tier-s-plus", unranked "tier-new". */
export function tierId(tier: string | null): string {
  return tier ? `tier-${tier.toLowerCase().replace("+", "-plus")}` : "tier-new";
}

/** "Niche / Outclassed" reads "Niche or outclassed". */
export function tierLabel(label: string): string {
  const s = label.replace(/\s*\/\s*/g, " or ");
  return s.charAt(0) + s.slice(1).toLowerCase();
}

/** One element's faces, or every face for "all". Tiers left empty go. */
export function filterGroups(groups: readonly TierGroup[], element: string): TierGroup[] {
  if (element === "all") return [...groups];
  return groups
    .map((g) => ({ ...g, faces: g.faces.filter((f) => f.element === element) }))
    .filter((g) => g.faces.length > 0);
}

/** The header's tint after a chip is picked: the element, null (the site
 * colour) for "All", and whatever it was for "Owned". */
export function tintAfter(current: string | null, key: string): string | null {
  if (key === "all") return null;
  return (ELEMENTS as readonly string[]).includes(key) ? key : current;
}

/** How far a wash from (x, y) must grow to cover a w by h box: its farthest corner. */
export function washRadius(x: number, y: number, w: number, h: number): number {
  return Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
}

export const countLine = (n: number): string => `${n} ${n === 1 ? "Resonator" : "Resonators"}`;

/** What a screen reader hears for a face. */
export function faceLabel(f: RosterFace, state: BannerState): string {
  const tier = f.tier ? `${f.tier} tier` : "not ranked yet";
  return `${f.name}, ${f.element}, ${f.rarity}★, ${tier}${state ? `, on the banner ${state}` : ""}`;
}

const SHORT: Record<string, string> = { "yangyang-xuanling": "Xuanling" };

/** The name a face or a heading shows: "Xuanling" for Yangyang Xuanling. */
export const shortName = (slug: string, name: string): string => SHORT[slug] ?? name;

/** A face's width-described files: the 280px and 400px copies (npm run
 *  thumbs:faces) for phones, then the 500px original for desktop. */
export function faceSrcSet(face: string): string {
  const small = (w: number) => face.replace("/images/chars/", `/images/chars/w${w}/`);
  return `${small(280)} 280w, ${small(400)} 400w, ${face} 500w`;
}

/** The face's shown width, measured off app/characters/roster-select.css:
 *  four columns under 1024px, the right half's six from it. */
export const FACE_SIZES = "(min-width: 1024px) calc((100vw - 227px) / 7.2), calc((100vw - 71px) / 2.4)";
