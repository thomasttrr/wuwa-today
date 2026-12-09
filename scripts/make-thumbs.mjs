// Generates small thumbnail variants (240w, 480w, 560w) for every character render
// in data/renders.json, and records them under each entry's `thumbs` field.
// Safe to re-run: thumbs that exist and are newer than their source render
// are skipped; missing, empty or stale ones are rebuilt. Files are written
// atomically. Only `thumbs` is written back; every other field in
// renders.json is left exactly as it was.
// Thumbs are <slug>-w240.webp, except for a content-named render (a picture
// drawn from its rig, baizhi.<hash>-1400.webp): its thumbs carry the same
// name, baizhi.<hash>-w240.webp, so a new picture never reuses an old thumb's
// name (phones keep /images/ files for 30 days).
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { needsBuildAt, renderAtomic, repoRoot, writeJsonLike } from "./thumb-utils.mjs";

const ROOT = repoRoot(import.meta.url);
const MANIFEST = path.join(ROOT, "data", "renders.json");
const WIDTHS = [240, 480, 560];

const raw = await readFile(MANIFEST, "utf8");
const data = JSON.parse(raw);
let made = 0, skipped = 0, noSizes = 0;

for (const [slug, r] of Object.entries(data.renders)) {
  if (!Array.isArray(r.sizes) || r.sizes.length === 0) {
    noSizes++;
    continue;
  }
  const largest = r.sizes.reduce((a, b) => (b.w > a.w ? b : a));
  const minFull = Math.min(...r.sizes.map((s) => s.w));
  const src = path.join(ROOT, "public", largest.file);
  const stem = /^(.+\.[0-9a-f]{10})-\d+\.webp$/.exec(path.posix.basename(largest.file))?.[1] ?? slug;
  const thumbs = [];
  for (const w of WIDTHS) {
    // Only worth having when clearly smaller than the smallest existing render
    // (lib/renders.ts never offers anything larger than that one).
    if (w >= minFull * 0.85) continue;
    const file = `/images/renders/${stem}-w${w}.webp`;
    const out = path.join(ROOT, "public", file);
    if (await needsBuildAt(out, src)) {
      await renderAtomic(sharp(src).resize({ width: w }).webp({ quality: 80 }), out);
      made++;
    } else skipped++;
    const meta = await sharp(out).metadata();
    thumbs.push({ file, w: meta.width, h: meta.height });
  }
  r.thumbs = thumbs;
}

await writeJsonLike(MANIFEST, raw, data);
console.log(`thumbs: ${made} created, ${skipped} up to date, ${Object.keys(data.renders).length} renders${noSizes ? `, ${noSizes} without sizes (skipped)` : ""}`);
