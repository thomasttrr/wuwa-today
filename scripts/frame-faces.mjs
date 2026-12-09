// Re-frames the character icons listed in data/face-framing.json so the head
// sits where every page crops the 500px icon (the square 36,52 to 336,352;
// see app/characters/roster-select.css). Each entry's head centre lands 50%
// across and 38% down that square, the same place as the game's own icons.
// Source: a full render on disk, or the game icon as committed at `base`
// (read with git, so re-running never frames an already-framed icon twice).
// Writes public/images/chars/<slug>.webp and records its sha256 as `out`
// (and `key`, a hash of the settings, so editing them re-frames the icon);
// tests/face-framing.test.ts checks the icon still matches. Entries whose
// icon already matches `out` are skipped (pass --force to redo them).
// Afterwards run scripts/make-face-thumbs.mjs for the w280/w400 copies.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { renderAtomic, repoRoot, writeJsonLike } from "./thumb-utils.mjs";

sharp.cache(false); // Windows: the cache keeps the icon open, so the rename fails.

const ROOT = repoRoot(import.meta.url);
const DATA = path.join(ROOT, "data", "face-framing.json");
const SIZE = 500;
const WIN = { x: 36, y: 52, side: 300 }; // the crop every page shows
const HEAD = { x: 0.5, y: 0.38 }; // where the head centre sits in it
// Backgrounds: renders are cut out, so they sit on the dark of 1e9a8e7's
// faces; game icons keep their own card grey where the source runs out.
const BG = { render: { r: 25, g: 26, b: 33, alpha: 1 }, icon: { r: 42, g: 42, b: 40, alpha: 1 } };
const force = process.argv.includes("--force");

const sha = (buf) => createHash("sha256").update(buf).digest("hex");
/** A short hash of the settings that shape the icon, so editing them re-frames it. */
const settingsKey = ({ from, file, base, cx, cy, side }) =>
  sha(JSON.stringify({ from, file, base, cx, cy, side })).slice(0, 12);

async function source(slug, f) {
  if (f.from === "render") return readFile(path.join(ROOT, f.file));
  if (f.from === "icon") {
    return execFileSync("git", ["show", `${f.base}:public/images/chars/${slug}.webp`], {
      cwd: ROOT,
      maxBuffer: 64 << 20,
    });
  }
  throw new Error(`${slug}: unknown source "${f.from}"`);
}

/** The framed 500px icon as a sharp pipeline. */
async function frame(slug, f) {
  const src = await source(slug, f);
  const meta = await sharp(src).metadata();
  const k = WIN.side / (f.side * meta.width);
  const w = Math.round(meta.width * k);
  const h = Math.round(meta.height * k);
  const scaled = await sharp(src).resize(w, h).png().toBuffer();
  const left = Math.round(WIN.x + HEAD.x * WIN.side - f.cx * w);
  const top = Math.round(WIN.y + HEAD.y * WIN.side - f.cy * h);
  // Only the part of the source that lands on the canvas.
  const sx = Math.max(0, -left);
  const sy = Math.max(0, -top);
  const dx = Math.max(0, left);
  const dy = Math.max(0, top);
  const pw = Math.min(w - sx, SIZE - dx);
  const ph = Math.min(h - sy, SIZE - dy);
  if (pw <= 0 || ph <= 0) throw new Error(`${slug}: the source misses the canvas; check cx/cy/side`);
  const piece = await sharp(scaled).extract({ left: sx, top: sy, width: pw, height: ph }).toBuffer();
  const bg = BG[f.from];
  const png = await sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: bg } })
    .composite([{ input: piece, left: dx, top: dy }])
    .flatten({ background: bg })
    .png()
    .toBuffer();
  return sharp(png).webp({ quality: 90 });
}

const raw = await readFile(DATA, "utf8");
const data = JSON.parse(raw);
let made = 0;
let skipped = 0;
for (const [slug, f] of Object.entries(data.faces)) {
  const out = path.join(ROOT, "public", "images", "chars", `${slug}.webp`);
  const now = await readFile(out).catch(() => null);
  const key = settingsKey(f);
  if (!force && now && f.out && sha(now) === f.out && f.key === key) {
    skipped++;
    continue;
  }
  await renderAtomic(await frame(slug, f), out);
  f.out = sha(await readFile(out));
  f.key = key;
  made++;
}
await writeJsonLike(DATA, raw, data);
console.log(`framed faces: ${made} made, ${skipped} up to date`);
