/**
 * place.mjs — where a rig sits on its still render, and how far its idle loop reaches.
 *
 * The animated art is drawn over the still render it replaces, so the rig must land on the
 * render exactly. Mesh outlines run past the painted pixels, so they can't be matched to the
 * render's outline directly. Instead, a small software rasterizer draws the rig's real
 * coverage (texture alpha) here in Node, and that is matched to the render's alpha:
 * the boxes give the scale and offset, and the overlap of the two shapes (IoU) proves the fit.
 *
 * Uses the vendored Rigby2D runtime to pose the rig and walk its draw order, so the shape
 * measured is the shape the page will draw.
 */
import path from "node:path";
import sharp from "sharp";
import { parseAtlas } from "../../vendor/rigby2d/src/core/atlas.js";
import { atlasLookup, drawSkeletonGeometry } from "../../vendor/rigby2d/src/core/draw.js";
import { Pose } from "../../vendor/rigby2d/src/core/pose.js";

/** Alpha of an image as a Uint8Array, with its size. */
export async function alphaOf(file) {
  const { data, info } = await sharp(file).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  return { a: new Uint8Array(data.buffer, data.byteOffset, data.length), w: info.width, h: info.height };
}

/** An image-name lookup whose textures are the atlas pages' alpha channels. */
export async function alphaLookup(atlasText, dir) {
  const atlas = parseAtlas(atlasText);
  const pages = new Map();
  for (const page of atlas.pages) pages.set(page.name, await alphaOf(path.join(dir, page.name)));
  return { atlas, lookup: atlasLookup(atlas, (page) => pages.get(page.name) ?? null) };
}

/** Bilinear alpha (0..1) of a page at page UVs. */
function sample(tex, u, v) {
  const x = u * tex.w - 0.5;
  const y = v * tex.h - 0.5;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const at = (px, py) => (px < 0 || py < 0 || px >= tex.w || py >= tex.h ? 0 : tex.a[py * tex.w + px]);
  const top = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx;
  const bottom = at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx;
  return (top * (1 - fy) + bottom * fy) / 255;
}

/**
 * The pose's coverage (alpha 0..1, composited "over") in a w x h buffer. `toPx(x, y, out)` maps
 * world units (Y up) to buffer pixels (Y down).
 */
export function rasterize(sk, pose, lookup, w, h, toPx) {
  const cover = new Float32Array(w * h);
  const p = [0, 0];
  drawSkeletonGeometry(sk, pose, lookup, (tex, blend, positions, uvs, triangles, light) => {
    const alpha = light[3];
    if (alpha <= 0) return;
    const n = positions.length / 2;
    const xs = new Float64Array(n);
    const ys = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      toPx(positions[2 * i], positions[2 * i + 1], p);
      xs[i] = p[0];
      ys[i] = p[1];
    }
    for (let t = 0; t < triangles.length; t += 3) {
      const [i0, i1, i2] = [triangles[t], triangles[t + 1], triangles[t + 2]];
      const area = (xs[i1] - xs[i0]) * (ys[i2] - ys[i0]) - (xs[i2] - xs[i0]) * (ys[i1] - ys[i0]);
      if (Math.abs(area) < 1e-12) continue;
      const minX = Math.max(0, Math.floor(Math.min(xs[i0], xs[i1], xs[i2])));
      const maxX = Math.min(w - 1, Math.ceil(Math.max(xs[i0], xs[i1], xs[i2])));
      const minY = Math.max(0, Math.floor(Math.min(ys[i0], ys[i1], ys[i2])));
      const maxY = Math.min(h - 1, Math.ceil(Math.max(ys[i0], ys[i1], ys[i2])));
      for (let py = minY; py <= maxY; py++) {
        const cy = py + 0.5;
        for (let px = minX; px <= maxX; px++) {
          const cx = px + 0.5;
          const w0 = ((xs[i1] - cx) * (ys[i2] - cy) - (xs[i2] - cx) * (ys[i1] - cy)) / area;
          const w1 = ((xs[i2] - cx) * (ys[i0] - cy) - (xs[i0] - cx) * (ys[i2] - cy)) / area;
          const w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const u = w0 * uvs[2 * i0] + w1 * uvs[2 * i1] + w2 * uvs[2 * i2];
          const v = w0 * uvs[2 * i0 + 1] + w1 * uvs[2 * i1 + 1] + w2 * uvs[2 * i2 + 1];
          const a = sample(tex, u, v) * alpha;
          if (a <= 0) continue;
          const k = py * w + px;
          cover[k] += a * (1 - cover[k]);
        }
      }
    }
  });
  return cover;
}

/** The box of pixels whose alpha passes `min` (values 0..1 or 0..255 with `scale`). */
export function boxOf(values, w, h, min, scale = 1) {
  let [x0, y0, x1, y1] = [w, h, -1, -1];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (values[y * w + x] / scale < min) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  return x1 < 0 ? null : { x0, y0, x1: x1 + 1, y1: y1 + 1 };
}

/** World box of the drawn geometry (vertices of visible pieces). */
export function geometryBox(sk, pose, lookup) {
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  drawSkeletonGeometry(sk, pose, lookup, (tex, blend, positions, uvs, triangles, light) => {
    if (light[3] <= 0) return;
    for (let i = 0; i < positions.length; i += 2) {
      box[0] = Math.min(box[0], positions[i]);
      box[1] = Math.min(box[1], positions[i + 1]);
      box[2] = Math.max(box[2], positions[i]);
      box[3] = Math.max(box[3], positions[i + 1]);
    }
  });
  return box;
}

/**
 * Fits the rig's setup pose onto the render. Returns the placement { s, x, y } (render pixel =
 * (x + s * wx, y - s * wy) for world point (wx, wy)), the width agreement, and the overlap.
 */
export function fitToRender(sk, lookup, render) {
  const { pose, place: boxed, widthRatio, centre } = boxFit(sk, lookup, render);
  const { place, iou } = refine(sk, pose, lookup, render, boxed, centre);
  return { place, widthRatio, iou };
}

/**
 * The first step of fitToRender: the placement that lines up the rig's painted box with the
 * render's, and the width agreement. Enough for a caller that only needs the width.
 */
export function boxFit(sk, lookup, render) {
  const pose = new Pose(sk);
  pose.setToSetup(sk);
  const g = geometryBox(sk, pose, lookup);
  // Rasterize at about the render's size, then measure the painted box in world units.
  const r = (render.h * 1.1) / (g[3] - g[1]);
  const pad = 2;
  const w = Math.ceil((g[2] - g[0]) * r) + pad * 2;
  const h = Math.ceil((g[3] - g[1]) * r) + pad * 2;
  const cover = rasterize(sk, pose, lookup, w, h, (x, y, out) => {
    out[0] = (x - g[0]) * r + pad;
    out[1] = (g[3] - y) * r + pad;
  });
  const rb = boxOf(cover, w, h, 0.5);
  const world = {
    left: g[0] + (rb.x0 - pad) / r,
    right: g[0] + (rb.x1 - pad) / r,
    top: g[3] - (rb.y0 - pad) / r,
    bottom: g[3] - (rb.y1 - pad) / r,
  };
  const ib = boxOf(render.a, render.w, render.h, 0.5, 255);
  const s = (ib.y1 - ib.y0) / (world.top - world.bottom);
  const widthRatio = ((world.right - world.left) * s) / (ib.x1 - ib.x0);
  const place = { s, x: ib.x0 - world.left * s, y: ib.y0 + world.top * s };
  return { pose, place, widthRatio, centre: [(ib.x0 + ib.x1) / 2, (ib.y0 + ib.y1) / 2] };
}

/**
 * The box fit lands within a pixel or two, which thin parts (hair strands, a sword) feel most:
 * this tries small scales about the figure's centre and whole-pixel shifts, and keeps the
 * placement whose shape overlaps the render most.
 */
function refine(sk, pose, lookup, render, place, [cx, cy], { shift = 4, scales = [0.99, 0.995, 1, 1.005, 1.01] } = {}) {
  const { w, h } = render;
  // Per row, a running count of the render's inked pixels: ink in [x0, x1) of row y is
  // sums[y * (w + 1) + x1] - sums[y * (w + 1) + x0].
  const sums = new Int32Array((w + 1) * h);
  let inkCount = 0;
  for (let y = 0; y < h; y++) {
    const row = y * (w + 1);
    for (let x = 0; x < w; x++) sums[row + x + 1] = sums[row + x] + (render.a[y * w + x] >= 128 ? 1 : 0);
    inkCount += sums[row + w];
  }
  let best = { place, iou: -1 };
  for (const k of scales) {
    const s = place.s * k;
    // Scale about the centre: the world point at (cx, cy) stays there.
    const wx = (cx - place.x) / place.s;
    const wy = (place.y - cy) / place.s;
    const base = { s, x: cx - wx * s, y: cy + wy * s };
    const cover = rasterize(sk, pose, lookup, w, h, (x, y, out) => {
      out[0] = base.x + x * s;
      out[1] = base.y - y * s;
    });
    // The covered pixels as horizontal runs [y, x0, x1), so a shift counts each run at once.
    const runs = [];
    let covered = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (cover[y * w + x] < 0.5) continue;
        const x0 = x;
        while (x < w && cover[y * w + x] >= 0.5) x++;
        runs.push(y, x0, x);
        covered += x - x0;
      }
    }
    for (let dy = -shift; dy <= shift; dy++) {
      for (let dx = -shift; dx <= shift; dx++) {
        let both = 0;
        for (let j = 0; j < runs.length; j += 3) {
          const y = runs[j] + dy;
          if (y < 0 || y >= h) continue;
          const x0 = Math.max(0, runs[j + 1] + dx);
          const x1 = Math.min(w, runs[j + 2] + dx);
          if (x1 > x0) both += sums[y * (w + 1) + x1] - sums[y * (w + 1) + x0];
        }
        const iou = both / (covered + inkCount - both);
        if (iou > best.iou) best = { place: { s, x: base.x + dx, y: base.y + dy }, iou };
      }
    }
  }
  return best;
}

/** Intersection over union of the posed rig's coverage and the render's alpha, both at 50%. */
export function overlap(sk, pose, lookup, render, place) {
  const cover = rasterize(sk, pose, lookup, render.w, render.h, (x, y, out) => {
    out[0] = place.x + x * place.s;
    out[1] = place.y - y * place.s;
  });
  let both = 0;
  let either = 0;
  for (let i = 0; i < cover.length; i++) {
    const a = cover[i] >= 0.5;
    const b = render.a[i] >= 128;
    if (a && b) both++;
    if (a || b) either++;
  }
  return either ? both / either : 0;
}

/**
 * How far past the render's edges the idle loop draws, as fractions of the render's size:
 * [top, right, bottom, left], each capped at `cap` (an artist may park a hidden piece far
 * off-canvas, as Calcharo's idle does).
 */
export function bleedOf(sk, anim, lookup, render, place, { samples = 30, cap = 0.2 } = {}) {
  const pose = new Pose(sk);
  const reach = [0, 0, 0, 0];
  for (let i = 0; i < samples; i++) {
    pose.reset(sk);
    pose.apply(sk, anim, (anim.duration * i) / samples, 1);
    pose.updateWorld(sk);
    const [x0, y0, x1, y1] = geometryBox(sk, pose, lookup);
    const left = place.x + x0 * place.s;
    const right = place.x + x1 * place.s;
    const top = place.y - y1 * place.s;
    const bottom = place.y - y0 * place.s;
    reach[0] = Math.max(reach[0], -top / render.h);
    reach[1] = Math.max(reach[1], (right - render.w) / render.w);
    reach[2] = Math.max(reach[2], (bottom - render.h) / render.h);
    reach[3] = Math.max(reach[3], -left / render.w);
  }
  return reach.map((v) => Math.round(Math.min(cap, Math.max(0, v)) * 1000) / 1000);
}
