/*
 * contours.ts — isobaths for the cover art: closed, nested, organic loops
 * seeded by a string (a Resonator's slug), so a character always gets the
 * same chart and two characters never share one. Pure and deterministic:
 * built at build time, tested in node.
 *
 * Each loop is r(θ) = R · (1 + Σ aₖ·sin(kθ + φₖ + drift·f)) around a centre
 * that wanders a little with depth. The harmonics are shared by every loop
 * and change slowly from the inside out, so the lines read as one landform
 * and never cross (tests/contours.test.ts checks every slug).
 */

export interface ContourOptions {
  /** Number of lines, inside out. */
  lines?: number;
  /** viewBox size; the art is drawn in a size × size square. */
  size?: number;
  /** Centre of the innermost line, as fractions of size. */
  cx?: number;
  cy?: number;
  /** Radius of the innermost and outermost line, as fractions of size. */
  rMin?: number;
  rMax?: number;
  /** Points per loop. 64 keeps every edge under a pixel off the true curve at cover sizes. */
  points?: number;
}

export interface Contour {
  /** Closed path in viewBox units. */
  d: string;
  /** Every fifth line, drawn heavier, as on a chart. */
  index: boolean;
  /** The loop's points, for tests and labels. */
  pts: [number, number][];
}

/** FNV-1a, 32-bit. */
export function hashSeed(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: small, fast, good enough for art. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

export function contours(seed: string, opts: ContourOptions = {}): Contour[] {
  const { lines = 12, size = 1000, cx = 0.6, cy = 0.5, rMin = 0.05, rMax = 0.72, points = 64 } = opts;
  const rand = rng(hashSeed(seed));
  // Harmonic budget: amplitudes sum to at most ~0.3, so every loop stays
  // star-shaped (r > 0.7 R) and spacing beats the wobble.
  const harmonics = [2, 3, 4, 5].map((k) => ({
    k,
    a: (0.05 + rand() * 0.06) * (2 / k),
    p: rand() * Math.PI * 2,
    drift: (rand() - 0.5) * 0.5,
  }));
  const dx = (rand() - 0.5) * 0.1;
  const dy = (rand() - 0.5) * 0.08;
  const squash = 0.86 + rand() * 0.1;

  const out: Contour[] = [];
  for (let i = 0; i < lines; i++) {
    const f = lines === 1 ? 1 : i / (lines - 1);
    const R = (rMin + (rMax - rMin) * Math.pow(f, 1.1)) * size;
    // Inner loops are rounder; the shoreline-scale outer loops carry the full wobble.
    const amp = 0.45 + 0.55 * f;
    const ox = (cx + dx * f) * size;
    const oy = (cy + dy * f) * size;
    const pts: [number, number][] = [];
    for (let j = 0; j < points; j++) {
      const th = (j / points) * Math.PI * 2;
      let m = 1;
      for (const h of harmonics) m += h.a * amp * Math.sin(h.k * th + h.p + h.drift * f);
      pts.push([r1(ox + Math.cos(th) * R * m), r1(oy + Math.sin(th) * R * m * squash)]);
    }
    out.push({ d: `M${pts.map(([x, y]) => `${x} ${y}`).join(" ")}Z`, index: (i + 1) % 5 === 0, pts });
  }
  return out;
}

/** Ray-casting point-in-polygon. */
export function inside([x, y]: [number, number], poly: [number, number][]): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
