/**
 * make-rigs.mjs — turns the game's Spine character rigs into the files the animated art plays.
 *
 * `npm run rigs`. Runs on Tom's PC only, because the source rigs live in the gitignored
 * 3d-stuff/ folder. Its outputs (public/rigs/** and data/rigs.json) are committed, so site
 * builds never need 3d-stuff.
 *
 * Per character:
 *   1. Picks the base rig: the formation rig whose file name has no "Skin" (an outfit), at the
 *      top level or in a skin-* folder.
 *   2. Converts it with skel41.mjs (exact-length read) and reads the result with the vendored
 *      Rigby2D, which must raise no warnings.
 *   3. Checks every attachment the idle loop shows has its image in the atlas.
 *   4. Fits the setup pose onto the character's still render (place.mjs): the widths must agree
 *      within 3% and the shapes must overlap by 95% or more.
 *   5. Measures how far the idle loop reaches past the render's edges (the canvas bleed).
 *   6. Writes public/rigs/<slug>/<slug>.<hash>.{json,atlas,webp} and the slug's entry in
 *      data/rigs.json. The atlas pages are copied byte for byte.
 * A character that fails a check keeps its still picture, and its entry says why.
 *
 * Phase 0 of the animated-art plan: Mortefi and Galbrena only, for Tom's go/no-go.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { readSkeletonJson } from "../vendor/rigby2d/src/core/interop.js";
import { Pose } from "../vendor/rigby2d/src/core/pose.js";
import { drawSkeletonGeometry } from "../vendor/rigby2d/src/core/draw.js";
import { convertSkel41 } from "./rigs/skel41.mjs";
import { alphaLookup, alphaOf, bleedOf, fitToRender } from "./rigs/place.mjs";
import { repoRoot, writeAtomic } from "./thumb-utils.mjs";

const ROOT = repoRoot(import.meta.url);
const SOURCE = path.join(ROOT, "3d-stuff");
const MANIFEST = path.join(ROOT, "data", "rigs.json");
const RENDERS = path.join(ROOT, "data", "renders.json");

/** Characters with animated art, by slug: the 3d-stuff folder their rig is in. */
const RIGS = {
  mortefi: "1204-Mortefi",
  galbrena: "1208-Galbrena",
};

const MAX_BYTES = 3_000_000;
const MIN_OVERLAP = 0.95;
const MAX_WIDTH_GAP = 0.03;
const SAMPLES = 30;

const sig = (v) => Number(v.toPrecision(6));

async function baseRig(folder) {
  const dir = path.join(SOURCE, folder, "spine-formation");
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith(".skel")) found.push(path.join(dir, entry.name));
    if (entry.isDirectory() && entry.name.startsWith("skin-")) {
      for (const name of await readdir(path.join(dir, entry.name))) if (name.endsWith(".skel")) found.push(path.join(dir, entry.name, name));
    }
  }
  const base = found.filter((f) => !/skin/i.test(path.basename(f)));
  if (base.length !== 1) throw new Error(`${folder}: expected one base rig, found ${base.length} (${found.map((f) => path.basename(f)).join(", ")})`);
  return base[0];
}

/** Images the setup pose and the idle loop draw that the atlas does not have. */
function missingImages(sk, anim, lookup) {
  const missing = new Set();
  const watch = (name) => lookup(name) ?? (missing.add(name), null);
  const pose = new Pose(sk);
  for (let i = 0; i <= SAMPLES; i++) {
    pose.reset(sk);
    if (i > 0) pose.apply(sk, anim, (anim.duration * (i - 1)) / SAMPLES, 1);
    pose.updateWorld(sk);
    drawSkeletonGeometry(sk, pose, watch, () => {});
  }
  return [...missing];
}

/** Atlas text with its page names replaced (page names start the file and follow blank lines). */
function renamePages(text, names) {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/);
  let pageStart = true;
  return lines
    .map((line) => {
      const t = line.trim();
      if (!t) {
        pageStart = true;
        return line;
      }
      const out = pageStart && names.has(t) ? names.get(t) : line;
      pageStart = false;
      return out;
    })
    .join("\n");
}

async function build(slug, folder, renders) {
  const skelFile = await baseRig(folder);
  const source = path.relative(SOURCE, skelFile).replaceAll("\\", "/");
  const still = (reason) => ({ status: "still", reason, source });
  const atlasFile = skelFile.replace(/\.skel$/, ".atlas");
  if (!existsSync(atlasFile)) return still("the rig has no .atlas file");

  const { json, stats } = convertSkel41(await readFile(skelFile));
  const text = JSON.stringify(json);
  const { skeleton: sk, warnings } = readSkeletonJson(JSON.parse(text), slug);
  if (warnings.length) return still(`Rigby2D warns: ${warnings[0]}`);
  const anim = sk.animations.find((a) => a.name === "idle") ?? sk.animations[0];
  if (!anim || anim.duration <= 0) return still("the rig has no animation");

  const atlasText = await readFile(atlasFile, "utf8");
  const { atlas, lookup } = await alphaLookup(atlasText, path.dirname(atlasFile));
  const missing = missingImages(sk, anim, lookup);
  if (missing.length) return still(`the atlas lacks ${missing.length} image(s), e.g. ${missing[0]}`);

  const r = renders[slug];
  if (!r?.sizes?.length) return still("the character has no still render");
  const big = [...r.sizes].sort((a, b) => b.w - a.w)[0];
  const render = await alphaOf(path.join(ROOT, "public", big.file));
  const fit = fitToRender(sk, lookup, render);
  if (Math.abs(1 - fit.widthRatio) > MAX_WIDTH_GAP) return still(`the rig's width differs from the render's by ${((fit.widthRatio - 1) * 100).toFixed(1)}%`);
  if (fit.iou < MIN_OVERLAP) return still(`the rig overlaps the render by only ${(fit.iou * 100).toFixed(1)}%`);
  const bleed = bleedOf(sk, anim, lookup, render, fit.place, { samples: SAMPLES });

  // Files: one content hash for the set, so a changed rig never mixes with a cached old one.
  const pageBytes = [];
  for (const page of atlas.pages) pageBytes.push(await readFile(path.join(path.dirname(atlasFile), page.name)));
  const hash = createHash("sha256");
  for (const part of [text, atlasText, ...pageBytes]) hash.update(part).update("\0");
  const id = `${slug}.${hash.digest("hex").slice(0, 10)}`;
  const pageNames = new Map(atlas.pages.map((p, i) => [p.name, `${id}${i ? `-${i + 1}` : ""}${path.extname(p.name)}`]));
  const outDir = path.join(ROOT, "public", "rigs", slug);
  await mkdir(outDir, { recursive: true });
  const keep = new Set([`${id}.json`, `${id}.atlas`, ...pageNames.values()]);
  const atlasOut = renamePages(atlasText, pageNames);
  await writeAtomic(path.join(outDir, `${id}.json`), text);
  await writeAtomic(path.join(outDir, `${id}.atlas`), atlasOut);
  for (const [i, page] of atlas.pages.entries()) await writeAtomic(path.join(outDir, pageNames.get(page.name)), pageBytes[i]);
  for (const name of await readdir(outDir)) if (!keep.has(name)) await rm(path.join(outDir, name));

  const bytes = Buffer.byteLength(text) + Buffer.byteLength(atlasOut) + pageBytes.reduce((n, b) => n + b.length, 0);
  if (bytes > MAX_BYTES) return still(`the rig is ${(bytes / 1e6).toFixed(2)} MB, over ${MAX_BYTES / 1e6} MB`);
  const url = (name) => `/rigs/${slug}/${name}`;
  return {
    status: "live",
    source,
    anim: anim.name,
    json: url(`${id}.json`),
    atlas: url(`${id}.atlas`),
    pages: [...pageNames.values()].map(url),
    render: big.file,
    // Render-normalised placement: u = a*x + b across, v = c - d*y down, for world point (x, y).
    place: [fit.place.s / render.w, fit.place.x / render.w, fit.place.y / render.h, fit.place.s / render.h].map(sig),
    bleed,
    fit: { overlap: sig(fit.iou), width: sig(fit.widthRatio) },
    bytes,
    converter: { keys: stats.keys, timelines: Object.values(stats.timelines).reduce((a, b) => a + b, 0) },
  };
}

if (!existsSync(SOURCE)) {
  console.error("make-rigs: 3d-stuff/ is missing. The source rigs live only on Tom's PC.");
  process.exit(1);
}
const renders = JSON.parse(await readFile(RENDERS, "utf8")).renders;
const rigs = {};
let failed = 0;
for (const [slug, folder] of Object.entries(RIGS)) {
  try {
    rigs[slug] = await build(slug, folder, renders);
  } catch (e) {
    rigs[slug] = { status: "still", reason: e.message, source: folder };
  }
  const entry = rigs[slug];
  if (entry.status !== "live") failed++;
  console.log(
    entry.status === "live"
      ? `live  ${slug}: ${(entry.bytes / 1e6).toFixed(2)} MB, overlap ${(entry.fit.overlap * 100).toFixed(1)}%, bleed ${entry.bleed.join("/")}`
      : `still ${slug}: ${entry.reason}`,
  );
}
await writeAtomic(MANIFEST, `${JSON.stringify({ rigs }, null, 2)}\n`);
console.log(`make-rigs: ${Object.keys(rigs).length - failed} live, ${failed} still. Wrote data/rigs.json.`);
