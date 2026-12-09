/**
 * paint.mjs — a rig's pose drawn in full colour, the way the site's animation draws it.
 *
 * Some characters' still pictures are drawn from their own rigs (make-rigs.mjs, entries with
 * `from: "rig"` in data/renders.json), so the picture and the animation are one drawing. The
 * picture only stays invisible when the animation fades in over it if both draw alike, so this
 * copies the page's WebGL pipeline step by step:
 *   - textures: colour premultiplied by alpha as each page loads (rig-engine.ts uploadPage sets
 *     UNPACK_PREMULTIPLY_ALPHA_WEBGL), then sampled bilinearly with clamped edges (LINEAR,
 *     CLAMP_TO_EDGE). Sampling premultiplied colour is what keeps part edges free of dark fringes;
 *   - the fragment shader of vendor/rigby2d/src/webgl/renderer.js for a premultiplied page: divide
 *     by alpha, tint (light), dark tint, premultiplied output;
 *   - that renderer's blend functions (normal, additive, multiply, screen), clamped to 0..1 like
 *     an 8-bit framebuffer;
 *   - the same parts walk (drawSkeletonGeometry, clipping masks included) and pixel centres as
 *     place.mjs's coverage rasterizer.
 * It works in floats from end to end, where the page's framebuffer rounds to 8 bits per draw.
 */
import path from "node:path";
import sharp from "sharp";
import { parseAtlas } from "../../vendor/rigby2d/src/core/atlas.js";
import { atlasLookup, drawSkeletonGeometry } from "../../vendor/rigby2d/src/core/draw.js";
import { Pose } from "../../vendor/rigby2d/src/core/pose.js";
import { geometryBox } from "./place.mjs";

/** A page as the player holds it: 8-bit colour premultiplied by alpha (rounded), as 0..1 floats. */
export function premultipliedPage(rgba, w, h) {
  const d = new Float32Array(w * h * 4);
  for (let i = 0; i < d.length; i += 4) {
    const a = rgba[i + 3];
    d[i] = Math.round((rgba[i] * a) / 255) / 255;
    d[i + 1] = Math.round((rgba[i + 1] * a) / 255) / 255;
    d[i + 2] = Math.round((rgba[i + 2] * a) / 255) / 255;
    d[i + 3] = a / 255;
  }
  return { d, w, h };
}

/** An image-name lookup whose textures are the atlas pages, premultiplied as the player loads them. */
export async function colorLookup(atlasText, dir) {
  const atlas = parseAtlas(atlasText);
  const pages = new Map();
  for (const page of atlas.pages) {
    const { data, info } = await sharp(path.join(dir, page.name)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    if (info.channels !== 4) throw new Error(`${page.name}: expected RGBA, got ${info.channels} channels`);
    pages.set(page.name, premultipliedPage(data, info.width, info.height));
  }
  return { atlas, lookup: atlasLookup(atlas, (page) => pages.get(page.name) ?? null) };
}

const clampIndex = (i, n) => (i < 0 ? 0 : i >= n ? n - 1 : i);

/** Bilinear sample (premultiplied RGBA, 0..1) of a page at page UVs, edges clamped. */
export function sample(tex, u, v, out) {
  const { d, w, h } = tex;
  const x = u * w - 0.5;
  const y = v * h - 0.5;
  const xf = Math.floor(x);
  const yf = Math.floor(y);
  const fx = x - xf;
  const fy = y - yf;
  const x0 = clampIndex(xf, w);
  const x1 = clampIndex(xf + 1, w);
  const y0 = clampIndex(yf, h);
  const y1 = clampIndex(yf + 1, h);
  const i00 = (y0 * w + x0) * 4;
  const i10 = (y0 * w + x1) * 4;
  const i01 = (y1 * w + x0) * 4;
  const i11 = (y1 * w + x1) * 4;
  for (let c = 0; c < 4; c++) {
    const top = d[i00 + c] + (d[i10 + c] - d[i00 + c]) * fx;
    const bottom = d[i01 + c] + (d[i11 + c] - d[i01 + c]) * fx;
    out[c] = top + (bottom - top) * fy;
  }
  return out;
}

/**
 * The player's fragment shader for a premultiplied page: the sample's colour, tinted by `light`
 * and by `dark` (two-colour tint; null for none), out premultiplied.
 */
export function shade(t, light, dark, out) {
  const a = t[3] * light[3];
  const inv = t[3] > 0 ? 1 / t[3] : 0;
  for (let c = 0; c < 3; c++) {
    const col = t[c] * inv;
    out[c] = (col * light[c] + (dark ? (1 - col) * dark[c] : 0)) * a;
  }
  out[3] = a;
  return out;
}

/** Blends premultiplied `s` into `buf` at index k with the player's blend function for `mode`. */
export function blend(buf, k, s, mode) {
  const sa = s[3];
  for (let c = 0; c < 4; c++) {
    const dst = buf[k + c];
    let v;
    if (mode === "additive") v = s[c] + dst; // ONE, ONE
    else if (mode === "multiply") v = s[c] * dst + dst * (1 - sa); // DST_COLOR, ONE_MINUS_SRC_ALPHA
    else if (mode === "screen") v = s[c] + dst * (1 - s[c]); // ONE, ONE_MINUS_SRC_COLOR
    else v = s[c] + dst * (1 - sa); // normal: ONE, ONE_MINUS_SRC_ALPHA
    buf[k + c] = v < 0 ? 0 : v > 1 ? 1 : v;
  }
}

/**
 * The pose in colour: a w x h buffer of premultiplied RGBA (0..1). `toPx(x, y, out)` maps world
 * units (Y up) to buffer pixels (Y down), as for place.mjs's rasterize.
 */
export function paint(sk, pose, lookup, w, h, toPx) {
  const buf = new Float32Array(w * h * 4);
  const p = [0, 0];
  const t = [0, 0, 0, 0];
  const s = [0, 0, 0, 0];
  drawSkeletonGeometry(sk, pose, lookup, (tex, mode, positions, uvs, triangles, light, dark) => {
    if (light[3] <= 0) return;
    const n = positions.length / 2;
    const xs = new Float64Array(n);
    const ys = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      toPx(positions[2 * i], positions[2 * i + 1], p);
      xs[i] = p[0];
      ys[i] = p[1];
    }
    for (let k = 0; k < triangles.length; k += 3) {
      const [i0, i1, i2] = [triangles[k], triangles[k + 1], triangles[k + 2]];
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
          sample(tex, u, v, t);
          // A clear texel leaves every blend mode's result unchanged.
          if (t[3] <= 0) continue;
          blend(buf, (py * w + px) * 4, shade(t, light, dark, s), mode);
        }
      }
    }
  });
  return buf;
}

/** Straight-alpha 8-bit RGBA (what an image file stores) from a premultiplied float buffer. */
export function toStraight8(buf) {
  const out = new Uint8Array(buf.length);
  for (let i = 0; i < buf.length; i += 4) {
    const a = buf[i + 3];
    if (a <= 0) continue;
    for (let c = 0; c < 3; c++) out[i + c] = Math.min(255, Math.round((buf[i + c] / a) * 255));
    out[i + 3] = Math.round(a * 255);
  }
  return out;
}

/** The box of pixels whose alpha is above `min` (0..1) in an RGBA float buffer. */
function alphaBox(buf, w, h, min) {
  let [x0, y0, x1, y1] = [w, h, -1, -1];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (buf[(y * w + x) * 4 + 3] <= min) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  return x1 < 0 ? null : { x0, y0, x1: x1 + 1, y1: y1 + 1 };
}

// A pixel counts as painted once its alpha would survive 8-bit rounding.
const VISIBLE = 0.5 / 255;

/**
 * Shrinks a premultiplied float buffer by `f` (any factor of 1 or more) by area: each output pixel
 * is the mean of the area it covers, so output pixel edges sit exactly at input coordinate / f.
 * (sharp's resampling moved pictures by up to half a pixel, enough to misalign the animation.)
 */
export function shrinkArea(buf, w, h, f) {
  const ow = Math.ceil(w / f - 1e-9);
  const oh = Math.ceil(h / f - 1e-9);
  // One axis at a time: the input span [i f, (i + 1) f) of output pixel i, with partial pixels weighted.
  const pass = (src, sw, sh, along, n) => {
    const out = new Float32Array((along === "x" ? n * sh : sw * n) * 4);
    for (let i = 0; i < n; i++) {
      const a = i * f;
      const b = Math.min((i + 1) * f, along === "x" ? sw : sh);
      for (let p = Math.floor(a); p < b; p++) {
        const wt = (Math.min(p + 1, b) - Math.max(p, a)) / f;
        if (along === "x") for (let y = 0; y < sh; y++) for (let c = 0; c < 4; c++) out[(y * n + i) * 4 + c] += src[(y * sw + p) * 4 + c] * wt;
        else for (let x = 0; x < sw; x++) for (let c = 0; c < 4; c++) out[(i * sw + x) * 4 + c] += src[(p * sw + x) * 4 + c] * wt;
      }
    }
    return out;
  };
  return { buf: pass(pass(buf, w, h, "x", ow), ow, h, "y", oh), w: ow, h: oh };
}

/**
 * The rig's setup pose (what the animation shows first: the player holds it, then eases into the
 * loop) as a still picture `height` px tall, framed around the painted area. It is drawn
 * `supersample` times larger, for clean edges, into a frame exactly `height * supersample` tall, and
 * shrunk by area (shrinkArea), so the picture's place is exact. `also` lists smaller heights to make
 * from the same drawing. Each picture is straight 8-bit RGBA with the placement of the rig on it
 * ({ s, x, y }: picture pixel = (x + s * wx, y - s * wy) for world point (wx, wy), as place.mjs's
 * fitToRender gives). Returns the `height` picture, with the others in `also`.
 *
 * @param {{ height?: number, supersample?: number, also?: number[] }} [options]
 */
export function drawStill(sk, lookup, { height = 1400, supersample = 2, also = /** @type {number[]} */ ([]) } = {}) {
  const pose = new Pose(sk);
  pose.setToSetup(sk);
  // Find the painted area cheaply first (the parts' outlines run past their painted pixels).
  const g = geometryBox(sk, pose, lookup);
  const r = 700 / (g[3] - g[1]);
  const lw = Math.ceil((g[2] - g[0]) * r) + 2;
  const lh = Math.ceil((g[3] - g[1]) * r) + 2;
  const low = paint(sk, pose, lookup, lw, lh, (x, y, out) => {
    out[0] = (x - g[0]) * r + 1;
    out[1] = (g[3] - y) * r + 1;
  });
  const lb = alphaBox(low, lw, lh, VISIBLE);
  if (!lb) throw new Error("the setup pose paints nothing");
  // The frame is exactly MH tall. The scale aims the painted height a few pixels under it (the
  // low-res estimate is within a pixel or two); the margin catches a strand thinner than a low-res
  // pixel, which can fall between its samples.
  const MH = height * supersample;
  let S = ((MH - 4) * r) / (lb.y1 - lb.y0);
  const margin = 6 / r;
  const world = {
    left: g[0] + (lb.x0 - 1) / r - margin,
    right: g[0] + (lb.x1 - 1) / r + margin,
    top: g[3] - (lb.y0 - 1) / r + margin,
    bottom: g[3] - (lb.y1 - 1) / r - margin,
  };
  let big, b, mw, mh;
  for (let tries = 0; ; tries++) {
    if (tries === 4) throw new Error("could not frame the painted area");
    mw = Math.ceil((world.right - world.left) * S);
    mh = Math.ceil((world.top - world.bottom) * S);
    big = paint(sk, pose, lookup, mw, mh, (x, y, out) => {
      out[0] = (x - world.left) * S;
      out[1] = (world.top - y) * S;
    });
    b = alphaBox(big, mw, mh, VISIBLE);
    if (b.x0 > 0 && b.y0 > 0 && b.x1 < mw && b.y1 < mh) {
      if (b.y1 - b.y0 <= MH) break;
      S *= (MH - 4) / (b.y1 - b.y0); // painted taller than the frame: draw a little smaller
      continue;
    }
    // Paint reached the drawing's edge: widen it and draw again.
    const gx = (world.right - world.left) * 0.25;
    const gy = (world.top - world.bottom) * 0.25;
    Object.assign(world, { left: world.left - gx, right: world.right + gx, top: world.top + gy, bottom: world.bottom - gy });
  }
  // The frame: MH tall, a whole number of picture pixels wide, the painted area centred in it.
  const MW = Math.ceil((b.x1 - b.x0) / supersample) * supersample;
  const fx = b.x0 - Math.floor((MW - (b.x1 - b.x0)) / 2);
  const fy = b.y0 - Math.floor((MH - (b.y1 - b.y0)) / 2);
  const frame = new Float32Array(MW * MH * 4);
  for (let y = 0; y < MH; y++) {
    const sy = fy + y;
    if (sy < 0 || sy >= mh) continue;
    const x0 = Math.max(0, fx);
    const x1 = Math.min(mw, fx + MW);
    frame.set(big.subarray((sy * mw + x0) * 4, (sy * mw + x1) * 4), (y * MW + x0 - fx) * 4);
  }
  const picture = (hOut) => {
    const k = MH / hOut;
    const s = shrinkArea(frame, MW, MH, k);
    return { rgba: toStraight8(s.buf), w: s.w, h: s.h, place: { s: S / k, x: (-world.left * S - fx) / k, y: (world.top * S - fy) / k } };
  };
  return { ...picture(height), also: also.map(picture) };
}
