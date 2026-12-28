// Generates 96px square thumbnails of each event's key art for the Events
// rows (components/events/EventRow.tsx draws them at 44px). Source: the `image` of every event in data/events.json.
// Output: public/images/events/thumbs/<same file name>.webp. questEvents()
// derives the thumb path from `image` by convention, so data is untouched.
// Safe to re-run: up-to-date thumbs are skipped; missing, empty or stale ones
// (art replaced since) are rebuilt, atomically. Run after adding an event —
// check-data fails the build when an event's thumbnail is missing.
import { readFile, mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { needsBuildAt, renderAtomic, repoRoot } from "./thumb-utils.mjs";

const ROOT = repoRoot(import.meta.url);
const raw = JSON.parse(await readFile(path.join(ROOT, "data", "events.json"), "utf8"));
const events = Array.isArray(raw) ? raw : raw.events;
const outDir = path.join(ROOT, "public", "images", "events", "thumbs");
await mkdir(outDir, { recursive: true });

let made = 0;
let skipped = 0;
const noArt = [];

for (const e of events) {
  if (!e.image) {
    noArt.push(e.name);
    continue;
  }
  const src = path.join(ROOT, "public", e.image);
  const out = path.join(outDir, path.basename(e.image));
  if (!(await needsBuildAt(out, src))) {
    skipped++;
    continue;
  }
  // `attention` crops to the most detailed region, which keeps faces in frame.
  await renderAtomic(sharp(src).resize(96, 96, { fit: "cover", position: sharp.strategy.attention }).webp({ quality: 78 }), out);
  made++;
}

console.log(`event thumbs: ${made} made, ${skipped} up to date`);
if (noArt.length) console.log(`NO ART (${noArt.length}): ${noArt.join(" | ")}`);
