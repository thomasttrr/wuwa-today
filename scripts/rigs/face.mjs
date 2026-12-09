/**
 * face.mjs — carries a picture's framing over to a new picture of the same art, by its face.
 *
 * renders.json frames each picture by its face: focusX/focusY (the head, 0..1), zoom (the tiles'
 * crop) and, for some, a home-hero frame. When a character's picture is replaced by one drawn from
 * its rig (still.mjs), the face is found again in the new picture: the old picture's face area is
 * matched against the new one over position and scale (normalised cross-correlation on grey, the
 * clear parts flattened to mid grey in both). The face is the same drawing in both pictures even
 * where the figure differs (a companion gone, an arm moved), so this measures the face itself, not
 * the whole figure. A weak match is reported for framing by eye.
 */
import sharp from "sharp";

/** lib/renders.ts uses this head height when an entry has no focusY. */
export const DEFAULT_FY = 0.18;
/** The face area: a square this fraction of the picture's height. */
const FACE = 0.12;
/** Below this score the match is weak: frame by eye. */
export const WEAK = 0.7;

/** A picture as grey 0..255 at `scale`, clear parts flattened to mid grey. */
async function grey(input, scale) {
  const meta = input.file ? await sharp(input.file).metadata() : { width: input.w, height: input.h };
  const w = Math.max(1, Math.round(meta.width * scale));
  const h = Math.max(1, Math.round(meta.height * scale));
  const img = input.file ? sharp(input.file) : sharp(input.data, { raw: { width: input.w, height: input.h, channels: 4 } });
  const { data, info } = await img
    .flatten({ background: "#808080" })
    .resize(w, h, { kernel: "lanczos3" })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.channels !== 1) throw new Error(`expected 1 grey channel, got ${info.channels}`);
  return { d: Float64Array.from(data), w, h };
}

/**
 * The best match of template `t` (T x T, values minus their mean in `t.z`) in `img`, over top-left
 * positions x0..x1, y0..y1. Returns { x, y, score } with score in -1..1, or null.
 */
function search(img, t, x0, x1, y0, y1) {
  const { d, w } = img;
  const T = t.size;
  const n = T * T;
  // Summed-area tables give each window's mean and spread in constant time.
  const W1 = w + 1;
  const sum = new Float64Array(W1 * (img.h + 1));
  const sq = new Float64Array(W1 * (img.h + 1));
  for (let y = 0; y < img.h; y++) {
    let rs = 0;
    let rq = 0;
    for (let x = 0; x < w; x++) {
      const v = d[y * w + x];
      rs += v;
      rq += v * v;
      sum[(y + 1) * W1 + x + 1] = sum[y * W1 + x + 1] + rs;
      sq[(y + 1) * W1 + x + 1] = sq[y * W1 + x + 1] + rq;
    }
  }
  const box = (a, x, y) => a[(y + T) * W1 + x + T] - a[y * W1 + x + T] - a[(y + T) * W1 + x] + a[y * W1 + x];
  let best = null;
  for (let y = Math.max(0, y0); y <= Math.min(img.h - T, y1); y++) {
    for (let x = Math.max(0, x0); x <= Math.min(w - T, x1); x++) {
      const s = box(sum, x, y);
      const spread = box(sq, x, y) - (s * s) / n;
      if (spread <= 1e-6) continue;
      let cross = 0;
      for (let j = 0; j < T; j++) {
        const row = (y + j) * w + x;
        const tr = j * T;
        for (let i = 0; i < T; i++) cross += d[row + i] * t.z[tr + i];
      }
      const score = cross / Math.sqrt(spread * t.spread);
      if (!best || score > best.score) best = { x, y, score };
    }
  }
  return best;
}

/** The face area of the old picture at `scale`: a T x T template and where its centre sits (old px). */
function template(old, size, cx, cy, scale) {
  const left = Math.min(old.w - size, Math.max(0, Math.round(cx * scale - size / 2)));
  const top = Math.min(old.h - size, Math.max(0, Math.round(cy * scale - size / 2)));
  const v = new Float64Array(size * size);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) v[j * size + i] = old.d[(top + j) * old.w + left + i];
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  const z = v.map((x) => x - mean);
  return { size, z, spread: z.reduce((a, b) => a + b * b, 0), centre: [(left + size / 2) / scale, (top + size / 2) / scale] };
}

/**
 * Where the old picture's face point lands in the new picture, and the art's scale between them.
 * `oldFile`: the old picture; `face`: its face point in old px; `next`: { data (RGBA), w, h }; `size`:
 * the face area's side as a fraction of the old picture's height (smaller where the figure is small
 * in its picture, beside a companion). Returns { x, y (new px), scale (new px per old px), score }.
 */
export async function findFace(oldFile, face, next, size = FACE) {
  const meta = await sharp(oldFile).metadata();
  const H = meta.height;
  const T = size * H; // the face area's side, old px
  const scale0 = next.h / H; // both pictures are trimmed full-body art: a first guess
  // Coarse: a 32 px template, every scale from 0.63x to 1.59x the guess, the picture's top 60%.
  const c = 32 / T;
  const old = await grey({ file: oldFile }, c);
  const t = template(old, 32, face[0], face[1], c);
  let best = null;
  for (let k = -8; k <= 8; k++) {
    const f = scale0 * 2 ** (k / 12);
    const img = await grey(next, c / f);
    const m = search(img, t, 0, img.w, 0, Math.round(img.h * 0.6));
    if (m && (!best || m.score > best.score)) best = { ...m, f };
  }
  if (!best) return null;
  // Fine: a 64 px template, scales within 6% of the coarse one, near its position.
  const c2 = 64 / T;
  const old2 = await grey({ file: oldFile }, c2);
  const t2 = template(old2, 64, face[0], face[1], c2);
  const centre = [((best.x + 16) * best.f) / c, ((best.y + 16) * best.f) / c]; // template centre, new px
  let fine = null;
  for (let j = -4; j <= 4; j++) {
    const f = best.f * 2 ** (j / 48);
    const img = await grey(next, c2 / f);
    const px = Math.round((centre[0] * c2) / f - 32);
    const py = Math.round((centre[1] * c2) / f - 32);
    const m = search(img, t2, px - 10, px + 10, py - 10, py + 10);
    if (m && (!fine || m.score > fine.score)) fine = { ...m, f };
  }
  const m = fine ?? { ...best, f: best.f };
  const k = fine ? c2 : c;
  const half = fine ? 32 : 16;
  const tc = fine ? t2.centre : t.centre;
  // The template's centre in the new picture, then the face point's offset from it, scaled.
  return {
    x: ((m.x + half) * m.f) / k + (face[0] - tc[0]) * m.f,
    y: ((m.y + half) * m.f) / k + (face[1] - tc[1]) * m.f,
    scale: m.f,
    score: m.score,
  };
}

const r3 = (v) => Math.round(v * 1000) / 1000;

/**
 * The entry's framing carried over to a new picture (w x h) by a face match: focusX, focusY (kept
 * only where the default would be off), zoom and the home-hero frame keep the face where it sits
 * today and at today's size. `size`: as findFace's.
 */
export async function carryFraming(oldFile, entry, next, size = FACE) {
  const meta = await sharp(oldFile).metadata();
  const fy = entry.focusY ?? DEFAULT_FY;
  const face = [(entry.focusX ?? 0.5) * meta.width, fy * meta.height];
  const m = await findFace(oldFile, face, next, size);
  if (!m) return null;
  const framing = { focusX: r3(m.x / next.w), zoom: Math.round(((entry.zoom ?? 138) * next.w) / (meta.width * m.scale)) };
  const newFy = r3(m.y / next.h);
  if (entry.focusY !== undefined || Math.abs(newFy - DEFAULT_FY) > 0.02) framing.focusY = newFy;
  if (entry.hero) {
    // The hero places the picture's box (x, y, w in design px); keep the face's design point and size.
    const move = (x, y, w) => {
      const fx = x + (face[0] * w) / meta.width;
      const fyPx = y + (face[1] * w) / meta.width;
      const nw = (w * next.w) / (meta.width * m.scale);
      return [Math.round(fx - (m.x * nw) / next.w), Math.round(fyPx - (m.y * nw) / next.w), Math.round(nw)];
    };
    const [x, y, w] = move(entry.hero.x, entry.hero.y, entry.hero.w);
    const [tx, ty, tw] = move(entry.hero.tx, entry.hero.ty, entry.hero.tw);
    framing.hero = { x, y, w, tx, ty, tw };
  }
  return { framing, score: m.score, scale: m.scale };
}
