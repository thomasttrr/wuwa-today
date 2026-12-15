/* Home's hero: the current version's 5-star cast, one picked at a time.
   Client-safe (no data imports): lib/hero-data.ts builds the cast on the
   server and the page passes it down. The pick is remembered per phase, so
   a new phase always opens on its own first 5-star. */

import { formatServerWeekday } from "./dates";
import type { LiveRig } from "./live-art";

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
  /** The small copies, for the tile (FullRender.thumbSrcSet). */
  tileSrcSet: string;
  x: number;
  y: number;
  w: number;
  tx: number;
  ty: number;
  tw: number;
  /** Head x position in the full render, 0..1 (for object-position on Banners & Version). */
  fx?: number;
  /** Width over height of the render: Banners & Version crop it to cover, and their animated
   *  art has to crop the same way (coverCanvas). */
  aspect?: number;
  /** The render's animated art (lib/rigs.ts), or null where it stays still. */
  live?: LiveRig | null;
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
  /** Square portrait: "/images/chars/<slug>.webp", or null when there's no file. */
  face: string | null;
}

/** The hero as the Shell (site colour, Menu art) reads it. Every page's HTML
 *  carries it, so it holds only those fields. */
export type ShellArt = Pick<HeroArt, "src" | "srcSet" | "tx" | "ty" | "tw" | "live">;
export interface ShellHero {
  phases: Pick<HeroPhase, "id" | "endsAt">[];
  cast: (Pick<HeroChar, "name" | "phaseId" | "color"> & { art: ShellArt | null })[];
}

export function shellHero(hero: { phases: readonly HeroPhase[]; cast: readonly HeroChar[] }): ShellHero {
  return {
    phases: hero.phases.map(({ id, endsAt }) => ({ id, endsAt })),
    cast: hero.cast.map(({ name, phaseId, color, art }) => ({
      name,
      phaseId,
      color,
      art: art && {
        src: art.src,
        srcSet: art.srcSet,
        tx: art.tx,
        ty: art.ty,
        tw: art.tw,
        ...(art.live !== undefined && { live: art.live }),
      },
    })),
  };
}

/** The phase whose window holds `now`. Before the first, the first; after the
 *  last, the last; in a gap between two phases, the later one. */
export function livePhaseIndex(phases: readonly Pick<HeroPhase, "endsAt">[], now: number): number {
  for (let i = 0; i < phases.length; i++) {
    if (now < Date.parse(phases[i].endsAt)) return i;
  }
  return Math.max(0, phases.length - 1);
}

/** Whether a cast member's render is in the page: the shown one always,
 *  the rest once `warm` (the page has loaded, or someone switched), so they
 *  don't compete with the shown one on a slow connection. */
export function heroArtShown(i: number, pick: number, warm: boolean): boolean {
  return warm || i === pick;
}

/** The live phase's first 5-star (or 0 when the cast has none from it). */
export function defaultPick(
  cast: readonly Pick<HeroChar, "phaseId">[],
  phases: readonly Pick<HeroPhase, "id" | "endsAt">[],
  now: number,
): number {
  const live = phases[livePhaseIndex(phases, now)];
  const i = live ? cast.findIndex((c) => c.phaseId === live.id) : -1;
  return i < 0 ? 0 : i;
}

/** The saved pick if it was made during the live phase and is on that
 *  phase's banner, else the default: the hero never opens on a character
 *  whose banner has ended (or not started), even one tapped earlier. */
export function readPick(
  raw: string | null,
  cast: readonly Pick<HeroChar, "name" | "phaseId">[],
  phases: readonly Pick<HeroPhase, "id" | "endsAt">[],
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
  const i = cast.findIndex((c) => c.name === name && c.phaseId === live.id);
  return i < 0 ? fallback : i;
}

export function serializePick(name: string, phaseId: string): string {
  return JSON.stringify({ name, phase: phaseId });
}

/* ---------- the hero's clock copy ---------- */

const pad2 = (n: number) => String(n).padStart(2, "0");

/** "12d 04h 03m 22s", "04h 03m 02s", or "Now" once it's passed. */
export function longSpan(ms: number): string {
  if (ms <= 0) return "Now";
  const d = Math.floor(ms / 86_400_000);
  const h = Math.floor(ms / 3_600_000) % 24;
  const m = Math.floor(ms / 60_000) % 60;
  const s = Math.floor(ms / 1000) % 60;
  return `${d ? `${d}d ` : ""}${pad2(h)}h ${pad2(m)}m ${pad2(s)}s`;
}

const WHEN = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Shanghai",
});
const part = (parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes) =>
  parts.find((p) => p.type === type)?.value ?? "";

/** "Thu Dec 3, 10:00" in server time. */
export function heroWhen(iso: string): string {
  const p = WHEN.formatToParts(new Date(iso));
  return `${part(p, "weekday")} ${part(p, "month")} ${part(p, "day")}, ${part(p, "hour")}:${part(p, "minute")}`;
}

export interface HeroStatus {
  state: "live" | "next" | "past";
  /** The slanted tag over the name. */
  tag: string;
  timerLabel: string;
  /** The moment the timer counts to, in words. */
  when: string;
  /** What the countdown counts to; null once the phase has ended. */
  target: number | null;
  /** How much of the phase has gone, 0 to 100. */
  pct: number;
  /** Shown in the countdown's place when there's nothing to count to. */
  count?: string;
  /** A button under the card. */
  link?: { href: string; text: string };
}

/** Between versions: once every phase has ended and the next version's
 *  banners aren't in yet, the card counts down to its launch, then says
 *  it's out. Null while a phase runs, or with no next version pending. */
export function versionStatus(
  phases: readonly Pick<HeroPhase, "endsAt">[],
  next: { version: string; launchAt?: string | null } | null,
  now: number,
): HeroStatus | null {
  if (!next?.launchAt || phases.length === 0) return null;
  const lastEnd = Math.max(...phases.map((p) => Date.parse(p.endsAt)));
  if (now < lastEnd) return null;
  const launch = Date.parse(next.launchAt);
  const when = heroWhen(next.launchAt);
  if (now < launch) {
    const pct = Math.round(((now - lastEnd) / Math.max(1, launch - lastEnd)) * 100);
    return { state: "past", tag: "Banner ended", timerLabel: `Version ${next.version} lands in`, when, target: launch, pct };
  }
  return {
    state: "past",
    tag: "Banner ended",
    timerLabel: `Version ${next.version} is out`,
    when,
    target: null,
    pct: 100,
    count: "Banners not listed yet",
    link: { href: "/banners", text: "See the leaked lineup" },
  };
}

export function heroStatus(phase: HeroPhase, now: number): HeroStatus {
  const start = Date.parse(phase.startsAt);
  const end = Date.parse(phase.endsAt);
  if (now < start) {
    const when = heroWhen(phase.startsAt);
    return { state: "next", tag: `Arrives ${when}`, timerLabel: "Arrives in", when, target: start, pct: 0 };
  }
  const when = heroWhen(phase.endsAt);
  if (now >= end) return { state: "past", tag: "Banner ended", timerLabel: "Banner ended", when, target: null, pct: 100 };
  const pct = Math.round(((now - start) / Math.max(1, end - start)) * 100);
  return { state: "live", tag: "On the banner now", timerLabel: "Banner ends in", when, target: end, pct };
}

/** The chip over each group of thumbnails. */
export function stripLabel(phase: HeroPhase, now: number): string {
  if (now < Date.parse(phase.startsAt)) return `From ${formatServerWeekday(phase.startsAt)}`;
  return now < Date.parse(phase.endsAt) ? "On the banner" : "Ended";
}

/* ---------- gestures ---------- */

/** After a drag: 1 for the next character, -1 for the previous, 0 to stay.
 *  A long drag (over 60px) or a quick flick (over 24px at 0.45px/ms). */
export function swipeStep(dx: number, velocity: number): -1 | 0 | 1 {
  const far = Math.abs(dx) > 60;
  const flick = Math.abs(dx) > 24 && Math.abs(velocity) > 0.45;
  if (!far && !flick) return 0;
  return dx < 0 ? 1 : -1;
}

export function wrapIndex(i: number, n: number): number {
  return n > 0 ? ((i % n) + n) % n : 0;
}

const clamp1 = (v: number) => Math.max(-1, Math.min(1, v));

/** Phone tilt (deviceorientation beta and gamma, degrees) as a parallax
 *  offset: upright at 50° is the rest position. */
export function tiltOffset(beta: number, gamma: number): { x: number; y: number } {
  // + 0 turns -0 (gamma 0, beta 50) into 0.
  return { x: clamp1(gamma / 22) + 0, y: clamp1((beta - 50) / 22) + 0 };
}

/** An inline script for the page's HTML: when a phase has ended since the
 *  build, the build's pick is the wrong character, so it marks <html>
 *  data-hero-stale and CSS hides the hero's column until the Hero mounts and
 *  picks for the real clock. Mirrors livePhaseIndex. */
export function staleHeroScript(phases: readonly HeroPhase[], buildNow: number): string {
  const ends = phases.map((p) => Date.parse(p.endsAt));
  const built = livePhaseIndex(phases, buildNow);
  return `(function(){var e=${JSON.stringify(ends)},n=Date.now(),i=0;while(i<e.length-1&&n>=e[i])i++;if(i!==${built})document.documentElement.setAttribute("data-hero-stale","")})()`;
}

/**
 * Banners & Version side art: the render cropped to cover its frame at the head's x and 6% from
 * the top. `fx` is the CSS object-position x in whole percent (--art-fx; the 6% is in the
 * sheets), and `cover` is the same crop for the animated art (LiveArt).
 */
export function sideArtCrop(art: HeroArt): { fx: number; cover?: { aspect: number; x: number; y: number } } {
  const fx = Math.round((art.fx ?? 0.54) * 100);
  return { fx, cover: art.aspect ? { aspect: art.aspect, x: fx / 100, y: 0.06 } : undefined };
}

/** `sizes` for a hero render `w` px wide at the 390px design width; the
 *  hero's column stops growing at 480px. From 1024px the hero is a sticky
 *  half whose 736 design units fill the height under the 64px bar. The
 *  page preloads with the same. */
export function heroArtSizes(w: number): string {
  return `(min-width: 1024px) calc(${w} * (100vh - 64px) / 736), (min-width: 480px) ${Math.round((w * 480) / 390)}px, ${Math.round((w / 390) * 100)}vw`;
}
