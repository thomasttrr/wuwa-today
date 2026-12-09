/**
 * still.mjs — a character's still picture drawn from its own rig.
 *
 * For a renders.json entry with `from: "rig"`, make-rigs.mjs calls redrawStill() before it fits
 * the animation, so the picture is always drawn from the same rig files as the animation: a game
 * update to the rig redraws the picture with it, and the two can't drift apart.
 *
 * The picture is the rig's setup pose (what the animation shows first), drawn by paint.mjs the way
 * the page's player draws, 1,400 px tall with an 800 px copy, both shrunk by area from one large
 * drawing so the rig's place on them is exact. Files are named by their content
 * (<slug>.<hash>-1400.webp): phones keep /images/ files for 30 days and the offline worker keeps
 * pictures it has, so a changed picture must never reuse a name. When the picture changes, the
 * entry's framing (head position, tile zoom, home-hero frame) is carried over from the picture it
 * replaces by a face match (face.mjs), and the replaced files are deleted.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { writeAtomic } from "../thumb-utils.mjs";
import { carryFraming, WEAK } from "./face.mjs";
import { ROOT } from "./figure.mjs";
import { colorLookup, drawStill } from "./paint.mjs";

export const HEIGHTS = [1400, 800];
const WEBP = { quality: 90, smartSubsample: true, effort: 6 };

const hash10 = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 10);
const onDisk = (file) => path.join(ROOT, "public", file);

/** A content-named picture file: <slug>.<10 hex>-<height>.webp. */
export const DRAWN_NAME = /^\/images\/renders\/([a-z0-9-]+)\.([0-9a-f]{10})-(\d+)\.webp$/;

/**
 * Redraws `slug`'s picture from figure `f` (figure.mjs loadFigure), whose files are `rigId`.
 * Updates `entry` in place and returns { changed, note, place }: note says how the framing was
 * carried; place is where the rig's world sits on the 1,400 px picture (px = x + X*s, py = y - Y*s),
 * known exactly because the picture was drawn from it.
 */
export async function redrawStill(slug, entry, f, rigId) {
  const { lookup } = await colorLookup(f.atlasText, f.dir);
  const still = drawStill(f.sk, lookup, { height: HEIGHTS[0], supersample: 2, also: HEIGHTS.slice(1) });
  const files = [];
  for (const p of [still, ...still.also]) {
    const raw = Buffer.from(p.rgba.buffer, p.rgba.byteOffset, p.rgba.byteLength);
    const buf = await sharp(raw, { raw: { width: p.w, height: p.h, channels: 4 } }).webp(WEBP).toBuffer();
    files.push({ file: `/images/renders/${slug}.${hash10(buf)}-${p.h}.webp`, w: p.w, h: p.h, buf });
  }
  const current = [...(entry.sizes ?? [])].sort((a, b) => b.w - a.w)[0];
  const unchanged = current?.file === files[0].file && entry.rig === rigId && files.every((x) => existsSync(onDisk(x.file)));
  if (unchanged) return { changed: false, note: "picture up to date", place: still.place };

  for (const x of files) if (!existsSync(onDisk(x.file))) await writeAtomic(onDisk(x.file), x.buf);

  // The framing, carried over by the face from the picture this one replaces.
  let note = "no earlier picture to carry framing from";
  if (current && existsSync(onDisk(current.file)) && current.file !== files[0].file) {
    const big = await sharp(files[0].buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const carried = await carryFraming(onDisk(current.file), entry, { data: big.data, w: big.info.width, h: big.info.height });
    if (carried) {
      for (const k of ["focusX", "focusY", "zoom", "hero"]) if (carried.framing[k] !== undefined) entry[k] = carried.framing[k];
      note = `framing carried by face match, score ${carried.score.toFixed(2)}, scale ${carried.scale.toFixed(3)}${carried.score < WEAK ? " — WEAK: frame by eye" : ""}`;
    } else note = "face not found — frame by eye";
  }

  // The replaced files, and their small copies (make-thumbs.mjs makes the new ones).
  const keep = new Set(files.map((x) => x.file));
  for (const old of [...(entry.sizes ?? []), ...(entry.thumbs ?? [])]) {
    if (!keep.has(old.file) && existsSync(onDisk(old.file))) await rm(onDisk(old.file));
  }
  entry.width = files[0].w;
  entry.height = files[0].h;
  entry.sizes = files.map(({ file, w, h }) => ({ file, w, h }));
  entry.thumbs = [];
  entry.source = f.source;
  delete entry.sourceUrl;
  entry.from = "rig";
  entry.rig = rigId;
  return { changed: true, note, place: still.place };
}
