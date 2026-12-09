/**
 * Animated character art: the maths that places a rig's canvas over its still picture.
 * Pure, so it is unit-tested; components/art/ does the drawing.
 *
 * A rig's placement comes from scripts/make-rigs.mjs, normalised to its still render:
 * a world point (x, y) (rig units, Y up) lands at u = a*x + b across the picture and
 * v = c - d*y down it, both 0..1. Bleed is how far the idle loop draws past the picture's
 * edges, as fractions of its size: [top, right, bottom, left].
 */

import type { SoftSpec } from "@/components/art/soft-motion";

type Quad = [number, number, number, number];

/** One rigged figure in a picture. */
export interface LiveFigure {
  /** Skeleton JSON, atlas text and atlas page images. */
  json: string;
  atlas: string;
  pages: string[];
  /** The looping animation to play. */
  anim: string;
  /** [a, b, c, d]: u = a*x + b, v = c - d*y. */
  place: Quad;
  /** The chest area's soft secondary motion (data/soft-motion.json); absent = none. */
  soft?: SoftSpec;
}

/**
 * What a page needs to play a character's animated art (lib/rigs.ts makes it): its figures,
 * drawn in one canvas (one for most characters; Rover's picture is a pair).
 */
export interface LiveRig {
  figures: LiveFigure[];
  /** [top, right, bottom, left], fractions of the picture's size, for all the figures. */
  bleed: Quad;
}

/** The canvas box around the picture's box, in % of the picture's size (CSS left/top/width/height). */
export function canvasBox(bleed: LiveRig["bleed"]) {
  const [t, r, b, l] = bleed;
  const pct = (v: number) => `${Math.round(v * 100_000) / 1000}%`;
  return { left: pct(-l), top: pct(-t), width: pct(1 + l + r), height: pct(1 + t + b) };
}

/**
 * World-to-clip-space matrix for the canvas (column-major 3x3, as WebGL takes it). The canvas
 * spans the picture plus its bleed, so the rig lands on the picture whatever the canvas's size.
 */
export function projection(place: LiveFigure["place"], bleed: LiveRig["bleed"]): number[] {
  const [a, b, c, d] = place;
  const [t, r, bo, l] = bleed;
  const sw = 1 + l + r;
  const sh = 1 + t + bo;
  // X = 2 * (u + l) / sw - 1 and Y = 1 - 2 * (v + t) / sh, with u and v as above.
  return [(2 * a) / sw, 0, 0, 0, (2 * d) / sh, 0, (2 * (b + l)) / sw - 1, 1 - (2 * (c + t)) / sh, 1];
}

/**
 * Where the canvas goes in a frame that crops the picture with `object-fit: cover` and
 * `object-position: x y` (fractions, as CSS percentages), in px from the frame's top left: the
 * picture's box as the browser draws it, plus the bleed. The frame's overflow clips the rest.
 */
export function coverCanvas(
  frameW: number,
  frameH: number,
  aspect: number,
  x: number,
  y: number,
  bleed: LiveRig["bleed"],
): { left: number; top: number; width: number; height: number } {
  const [t, r, b, l] = bleed;
  const w = Math.max(frameW, frameH * aspect);
  const h = w / aspect;
  const left = (frameW - w) * x;
  const top = (frameH - h) * y;
  return { left: left - l * w, top: top - t * h, width: w * (1 + l + r), height: h * (1 + t + b) };
}

/** Where a world point lands in the picture (u, v in 0..1); for tests and the check overlay. */
export function toPicture(place: LiveFigure["place"], x: number, y: number): [number, number] {
  const [a, b, c, d] = place;
  return [a * x + b, c - d * y];
}

/**
 * The canvas's drawing buffer for a CSS size: device pixels capped at `maxDpr`, and at
 * `maxPixels` in all (a phone's GPU memory is shared with everything else on screen).
 */
export function bufferSize(cssWidth: number, cssHeight: number, dpr: number, maxDpr = 2, maxPixels = 4_000_000) {
  let scale = Math.min(Math.max(dpr, 1), maxDpr);
  const area = cssWidth * cssHeight * scale * scale;
  if (area > maxPixels) scale *= Math.sqrt(maxPixels / area);
  return { width: Math.max(1, Math.round(cssWidth * scale)), height: Math.max(1, Math.round(cssHeight * scale)) };
}

/** Whether this visit should get still art only: Reduce Motion, Save-Data or a 2G connection. */
export function prefersStill(env: { reducedMotion: boolean; saveData?: boolean; effectiveType?: string }): boolean {
  return env.reducedMotion || env.saveData === true || env.effectiveType === "slow-2g" || env.effectiveType === "2g";
}

/**
 * Turns for animated art: one character moves at a time. Every art that may play holds a claim
 * with its rank, and only the highest rank plays (the Menu, 1, over the page's art, 0). A claim
 * or a release asks every holder to check again; the others hold their last frame.
 */
export function artTurns() {
  const claims = new Map<symbol, { rank: number; recheck: () => void }>();
  const recheckAll = () => {
    for (const c of claims.values()) c.recheck();
  };
  return {
    /** Holds a turn at `rank` until the returned release is called (twice is harmless). */
    claim(rank: number, recheck: () => void): () => void {
      const id = Symbol("art turn");
      claims.set(id, { rank, recheck });
      recheckAll();
      return () => {
        if (claims.delete(id)) recheckAll();
      };
    },
    /** Whether an art at `rank` may play now. */
    mayPlay(rank: number): boolean {
      for (const c of claims.values()) if (c.rank > rank) return false;
      return true;
    },
  };
}
