// Generates small thumbnail variants (240w, 480w, 560w) for every character render
// in data/renders.json, and records them under each entry's `thumbs` field.
// Safe to re-run: thumbs that exist and are newer than their source render
// are skipped; missing, empty or stale ones are rebuilt. Files are written
// atomically. Only `thumbs` is written back; every other field in
// renders.json is left exactly as it was.
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { needsBuildAt, renderAtomic, repoRoot, writeAtomic } from "./thumb-utils.mjs";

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
  const thumbs = [];
  for (const w of WIDTHS) {
    // Only worth having when clearly smaller than the smallest existing render
    // (lib/renders.ts never offers anything larger than that one).
    if (w >= minFull * 0.85) continue;
    const file = `/images/renders/${slug}-w${w}.webp`;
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

// Keep the file's existing layout (minified or 1-space indent, line endings,
// final newline) so a run only shows real thumb changes in the diff.
const eol = raw.includes("\r\n") ? "\r\n" : "\n";
const minified = !raw.trimEnd().includes("\n");
const body = minified ? JSON.stringify(data) : JSON.stringify(data, null, 1).replace(/\n/g, eol);
await writeAtomic(MANIFEST, body + (raw.endsWith("\n") ? eol : ""));
console.log(`thumbs: ${made} created, ${skipped} up to date, ${Object.keys(data.renders).length} renders${noSizes ? `, ${noSizes} without sizes (skipped)` : ""}`);
