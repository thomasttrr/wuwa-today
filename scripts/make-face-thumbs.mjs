// Generates 280px and 400px copies of every character face for phones
// (Characters shows faces at about 127px; a 2x screen needs 280, a 3x one
// 400; the 500px original stays for desktop). Source: every
// public/images/chars/<slug>.webp. Output: public/images/chars/w280/ and
// w400/, same file name. lib/characters-page.ts faceSrcSet() derives the
// paths by convention, and a test fails when a copy is missing.
// Safe to re-run: up-to-date copies are skipped; missing, empty or stale
// ones (face replaced since) are rebuilt, atomically.
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { needsBuildAt, renderAtomic, repoRoot } from "./thumb-utils.mjs";

const ROOT = repoRoot(import.meta.url);
const DIR = path.join(ROOT, "public", "images", "chars");
const WIDTHS = [280, 400];

const faces = (await readdir(DIR)).filter((f) => f.endsWith(".webp"));
let made = 0;
let skipped = 0;
for (const w of WIDTHS) {
  const outDir = path.join(DIR, `w${w}`);
  await mkdir(outDir, { recursive: true });
  for (const f of faces) {
    const src = path.join(DIR, f);
    const out = path.join(outDir, f);
    if (!(await needsBuildAt(out, src))) {
      skipped++;
      continue;
    }
    await renderAtomic(sharp(src).resize({ width: w }).webp({ quality: 80 }), out);
    made++;
  }
}
console.log(`face thumbs: ${made} made, ${skipped} up to date, ${faces.length} faces`);
