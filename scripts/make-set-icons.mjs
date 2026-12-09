// Puts every Sonata set icon in /images/echoes/ in one frame: a 128px square
// with the round badge centred and a 4px clear margin. The icons came from
// three batches (158px full-bleed, 128px with a 3-6px margin, 76px), so in
// the 40px tile on a Resonator page some badges touched the tile's edges and
// others didn't. The set names are read from SONATA_SETS in
// lib/game-icons.ts, so single echoes' art in the same folder is left alone.
// Safe to re-run: an icon already in the frame is skipped. Files are
// replaced in place, atomically; git keeps the originals.
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { renderAtomic, repoRoot } from "./thumb-utils.mjs";

sharp.cache(false); // the cache holds the source file open, and Windows then refuses the rename over it
const ROOT = repoRoot(import.meta.url);
const SIZE = 128;
const MARGIN = 4;
const BADGE = SIZE - 2 * MARGIN;
const SEEN = 24; // alpha above this counts as part of the badge

const src = await readFile(path.join(ROOT, "lib", "game-icons.ts"), "utf8");
const block = src.match(/SONATA_SETS[^=]*=\s*new Set\(\[([\s\S]*?)\]\)/);
if (!block) throw new Error("SONATA_SETS not found in lib/game-icons.ts");
const names = [...block[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const slug = (n) => n.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The badge's box: the smallest square, centred on the visible pixels, that holds them. */
async function badgeBox(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (data[(y * w + x) * 4 + 3] <= SEEN) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return { w, h, x0, y0, x1, y1 };
}

let made = 0, ok = 0, missing = 0;
for (const name of names) {
  const file = path.join(ROOT, "public", "images", "echoes", `${slug(name)}.webp`);
  if (!existsSync(file)) { missing++; continue; }
  const b = await badgeBox(file);
  const margins = [b.x0, b.y0, b.w - 1 - b.x1, b.h - 1 - b.y1];
  if (b.w === SIZE && b.h === SIZE && margins.every((m) => Math.abs(m - MARGIN) <= 1)) { ok++; continue; }

  // Cut a square around the badge's centre, padded with clear pixels where
  // the badge runs to the canvas edge, then scale the badge to BADGE px.
  const side = Math.max(b.x1 - b.x0, b.y1 - b.y0) + 1;
  const cx = (b.x0 + b.x1 + 1) / 2, cy = (b.y0 + b.y1 + 1) / 2;
  const left = Math.round(cx - side / 2), top = Math.round(cy - side / 2);
  const clear = { r: 0, g: 0, b: 0, alpha: 0 };
  const pad = { top: Math.max(0, -top), left: Math.max(0, -left), bottom: Math.max(0, top + side - b.h), right: Math.max(0, left + side - b.w) };
  const square = await sharp(file)
    .ensureAlpha()
    .extend({ ...pad, background: clear })
    .extract({ left: left + pad.left, top: top + pad.top, width: side, height: side })
    .png()
    .toBuffer();
  const pipeline = sharp(square)
    .resize(BADGE, BADGE, { kernel: "lanczos3" })
    .extend({ top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN, background: clear })
    .webp({ quality: 95, alphaQuality: 100, effort: 6 });
  await renderAtomic(pipeline, file);
  console.log(`  ${slug(name)}: ${b.w}px, margins ${margins.join("/")} → ${SIZE}px, ${MARGIN}px`);
  made++;
}

console.log(`set icons: ${made} reframed, ${ok} already in frame, ${missing} with no file`);
