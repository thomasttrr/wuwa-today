/**
 * make-rigs.mjs — turns the game's Spine character rigs into the files the animated art plays.
 *
 * `npm run rigs`. Runs on Tom's PC only, because the source rigs live in the gitignored
 * 3d-stuff/ folder. Its outputs (public/rigs/** and data/rigs.json) are committed, so site
 * builds never need 3d-stuff.
 *
 * Per character (Rover: per figure of the Male + Female pair, each on its half of the picture):
 *   1. Picks the base rig: the formation rig whose file name has no "Skin" (an outfit), at the
 *      top level or in a skin-* folder.
 *   2. Converts it with skel41.mjs (exact-length read) and reads the result with the vendored
 *      Rigby2D, which must raise no warnings.
 *   3. Checks every attachment the idle loop shows has its image in the atlas.
 *   4. Fits the setup pose onto the character's still render (place.mjs): the widths must agree
 *      within 3% and the shapes must overlap by 95% or more.
 *   5. Measures how far the idle loop reaches past the render's edges (the canvas bleed).
 *   6. Writes public/rigs/<dir>/<name>.<hash>.{json,atlas,webp} and the slug's entry in
 *      data/rigs.json. The atlas pages are copied byte for byte.
 * A character that fails a check keeps its still picture, and its entry says why.
 *
 * `npm run rigs` builds every character; `npm run rigs -- mortefi rover` rebuilds only those
 * (the other entries in data/rigs.json are kept).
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
const OUT = path.join(ROOT, "public", "rigs");
const MANIFEST = path.join(ROOT, "data", "rigs.json");
const RENDERS = path.join(ROOT, "data", "renders.json");

/**
 * Rover: all four element pages show one picture, the base-outfit Male (left) and Female (right)
 * side by side, so they share one pair. Every element folder holds byte-identical base rigs.
 */
const ROVER = {
  slugs: ["aero-rover", "electro-rover", "havoc-rover", "spectro-rover"],
  figures: [
    ["rover-male", "1309-Rover-Electro"],
    ["rover-female", "1310-Rover-Electro"],
  ],
};

const MAX_BYTES = 3_000_000;
const MIN_OVERLAP = 0.95;
const MAX_WIDTH_GAP = 0.03;
const SAMPLES = 30;

const sig = (v) => Number(v.toPrecision(6));
const fail = (reason) => {
  throw new Error(reason);
};

/** The 3d-stuff folder for each character slug: "1204-Mortefi" is mortefi. Rover is built apart. */
async function rigFolders() {
  const out = {};
  for (const e of await readdir(SOURCE, { withFileTypes: true })) {
    const m = /^\d{4}-(.+)$/.exec(e.name);
    if (!e.isDirectory() || !m || /^Rover-/.test(m[1])) continue;
    if (!existsSync(path.join(SOURCE, e.name, "spine-formation"))) continue;
    out[m[1].toLowerCase()] = e.name;
  }
  return out;
}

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
  if (base.length !== 1) fail(`${folder}: expected one base rig, found ${base.length} (${found.map((f) => path.basename(f)).join(", ")})`);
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

/** Steps 1 to 3: a base rig converted, read and checked. Throws the reason it can't be used. */
async function loadFigure(folder) {
  const skelFile = await baseRig(folder);
  const source = path.relative(SOURCE, skelFile).replaceAll("\\", "/");
  const atlasFile = skelFile.replace(/\.skel$/, ".atlas");
  if (!existsSync(atlasFile)) fail("the rig has no .atlas file");
  const { json, stats } = convertSkel41(await readFile(skelFile));
  const text = JSON.stringify(json);
  const { skeleton: sk, warnings } = readSkeletonJson(JSON.parse(text), folder);
  if (warnings.length) fail(`Rigby2D warns: ${warnings[0]}`);
  const anim = sk.animations.find((a) => a.name === "idle") ?? sk.animations[0];
  if (!anim || anim.duration <= 0) fail("the rig has no animation");
  const atlasText = await readFile(atlasFile, "utf8");
  const { atlas, lookup } = await alphaLookup(atlasText, path.dirname(atlasFile));
  const missing = missingImages(sk, anim, lookup);
  if (missing.length) fail(`the atlas lacks ${missing.length} image(s), e.g. ${missing[0]}`);
  const pageBytes = [];
  for (const page of atlas.pages) pageBytes.push(await readFile(path.join(path.dirname(atlasFile), page.name)));
  return { source, sk, anim, text, atlasText, atlas, lookup, stats, pageBytes };
}

/** A column range of a render's alpha, as its own image. */
function crop(render, x0, x1) {
  const w = x1 - x0;
  const a = new Uint8Array(w * render.h);
  for (let y = 0; y < render.h; y++) a.set(render.a.subarray(y * render.w + x0, y * render.w + x1), y * w);
  return { a, w, h: render.h };
}

/** Step 4: the figure's placement on the whole render, fitted on its columns x0..x1. */
function fitFigure(f, render, x0 = 0, x1 = render.w) {
  const fit = fitToRender(f.sk, f.lookup, x0 === 0 && x1 === render.w ? render : crop(render, x0, x1));
  if (Math.abs(1 - fit.widthRatio) > MAX_WIDTH_GAP) fail(`the rig's width differs from the render's by ${((fit.widthRatio - 1) * 100).toFixed(1)}%`);
  if (fit.iou < MIN_OVERLAP) fail(`the rig overlaps the render by only ${(fit.iou * 100).toFixed(1)}%`);
  return { place: { ...fit.place, x: fit.place.x + x0 }, fit: { overlap: sig(fit.iou), width: sig(fit.widthRatio) } };
}

/** The clear column between the two figures of a paired render (the middle of the widest gap). */
function gapColumn(render) {
  const filled = (x) => {
    for (let y = 0; y < render.h; y++) if (render.a[y * render.w + x] >= 8) return true;
    return false;
  };
  let best = null;
  let start = -1;
  for (let x = Math.floor(render.w * 0.3); x <= Math.ceil(render.w * 0.7); x++) {
    if (!filled(x)) {
      if (start < 0) start = x;
      if (!best || x - start > best[1] - best[0]) best = [start, x];
    } else start = -1;
  }
  if (!best) fail("the paired render has no clear column between its figures");
  return Math.round((best[0] + best[1]) / 2);
}

/** Step 6's files for one figure, named by a hash of their content. */
function figureFiles(f, dir, name) {
  const hash = createHash("sha256");
  for (const part of [f.text, f.atlasText, ...f.pageBytes]) hash.update(part).update("\0");
  const id = `${name}.${hash.digest("hex").slice(0, 10)}`;
  const pageNames = new Map(f.atlas.pages.map((p, i) => [p.name, `${id}${i ? `-${i + 1}` : ""}${path.extname(p.name)}`]));
  const atlasOut = renamePages(f.atlasText, pageNames);
  const files = new Map([
    [`${id}.json`, f.text],
    [`${id}.atlas`, atlasOut],
    ...f.atlas.pages.map((p, i) => [pageNames.get(p.name), f.pageBytes[i]]),
  ]);
  const url = (file) => `/rigs/${dir}/${file}`;
  return {
    files,
    json: url(`${id}.json`),
    atlas: url(`${id}.atlas`),
    pages: [...pageNames.values()].map(url),
    bytes: [...files.values()].reduce((n, v) => n + Buffer.byteLength(v), 0),
  };
}

/**
 * Builds one entry: `parts` are [file name, 3d-stuff folder] per figure, laid left to right
 * across the render. Writes public/rigs/<dir>/ only when every check passes.
 */
async function build(dir, parts, renderEntry) {
  if (!renderEntry?.sizes?.length) fail("the character has no still render");
  const big = [...renderEntry.sizes].sort((a, b) => b.w - a.w)[0];
  const render = await alphaOf(path.join(ROOT, "public", big.file));
  const loaded = [];
  for (const [, folder] of parts) loaded.push(await loadFigure(folder));
  const cuts = parts.length === 2 ? [0, gapColumn(render), render.w] : [0, render.w];
  if (cuts.length !== parts.length + 1) fail(`${parts.length} figures in one render is not supported`);

  const bleed = [0, 0, 0, 0];
  const figures = loaded.map((f, i) => {
    const { place, fit } = fitFigure(f, render, cuts[i], cuts[i + 1]);
    bleedOf(f.sk, f.anim, f.lookup, render, place, { samples: SAMPLES }).forEach((v, k) => (bleed[k] = Math.max(bleed[k], v)));
    return { f, place, fit, out: figureFiles(f, dir, parts[i][0]) };
  });
  const bytes = figures.reduce((n, x) => n + x.out.bytes, 0);
  if (bytes > MAX_BYTES) fail(`the rig is ${(bytes / 1e6).toFixed(2)} MB, over ${MAX_BYTES / 1e6} MB`);

  const outDir = path.join(OUT, dir);
  await mkdir(outDir, { recursive: true });
  const keep = new Set();
  for (const { out } of figures) {
    for (const [file, data] of out.files) {
      keep.add(file);
      await writeAtomic(path.join(outDir, file), data);
    }
  }
  for (const name of await readdir(outDir)) if (!keep.has(name)) await rm(path.join(outDir, name));

  return {
    status: "live",
    render: big.file,
    bleed,
    bytes,
    figures: figures.map(({ f, place, fit, out }) => ({
      source: f.source,
      anim: f.anim.name,
      json: out.json,
      atlas: out.atlas,
      pages: out.pages,
      // Render-normalised placement: u = a*x + b across, v = c - d*y down, for world point (x, y).
      place: [place.s / render.w, place.x / render.w, place.y / render.h, place.s / render.h].map(sig),
      fit,
      converter: { keys: f.stats.keys, timelines: Object.values(f.stats.timelines).reduce((a, b) => a + b, 0) },
    })),
  };
}

if (!existsSync(SOURCE)) {
  console.error("make-rigs: 3d-stuff/ is missing. The source rigs live only on Tom's PC.");
  process.exit(1);
}
const renders = JSON.parse(await readFile(RENDERS, "utf8")).renders;
const only = new Set(process.argv.slice(2));
const wanted = (...names) => !only.size || names.some((n) => only.has(n));
const rigs = only.size && existsSync(MANIFEST) ? JSON.parse(await readFile(MANIFEST, "utf8")).rigs : {};

/** [slugs the entry serves, public/rigs dir, figures] for every entry to build. */
const jobs = Object.entries(await rigFolders())
  .filter(([slug]) => wanted(slug))
  .map(([slug, folder]) => [[slug], slug, [[slug, folder]]]);
if (wanted("rover", ...ROVER.slugs)) jobs.push([ROVER.slugs, "rover", ROVER.figures]);
if (!jobs.length) {
  console.error(`make-rigs: no character matches ${[...only].join(", ")}; data/rigs.json is unchanged.`);
  process.exit(1);
}

let live = 0;
for (const [slugs, dir, parts] of jobs) {
  let entry;
  try {
    entry = await build(dir, parts, renders[slugs[0]]);
    live++;
  } catch (e) {
    entry = { status: "still", reason: e.message, source: parts.map(([, folder]) => folder).join(" + ") };
  }
  for (const slug of slugs) rigs[slug] = entry;
  console.log(
    entry.status === "live"
      ? `live  ${dir}: ${(entry.bytes / 1e6).toFixed(2)} MB, overlap ${entry.figures.map((x) => `${(x.fit.overlap * 100).toFixed(1)}%`).join(" + ")}, bleed ${entry.bleed.join("/")}`
      : `still ${dir}: ${entry.reason}`,
  );
}

// Folders no live entry uses any more (a character that went back to its still picture).
const used = new Set(Object.values(rigs).flatMap((r) => (r.status === "live" ? r.figures.map((x) => x.json.split("/")[2]) : [])));
for (const name of existsSync(OUT) ? await readdir(OUT) : []) if (!used.has(name)) await rm(path.join(OUT, name), { recursive: true });

const sorted = Object.fromEntries(Object.entries(rigs).sort(([a], [b]) => a.localeCompare(b)));
await writeAtomic(MANIFEST, `${JSON.stringify({ rigs: sorted }, null, 2)}\n`);
console.log(`make-rigs: ${live} live, ${jobs.length - live} still of ${jobs.length} built. Wrote data/rigs.json.`);
