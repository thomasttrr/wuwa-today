/**
 * make-rigs.mjs — turns the game's Spine character rigs into the files the animated art plays.
 *
 * `npm run rigs`. Runs on Tom's PC only, because the source rigs live in the gitignored
 * 3d-stuff/ folder. Its outputs (public/rigs/**, data/rigs.json, and the pictures drawn from rigs)
 * are committed, so site builds never need 3d-stuff.
 *
 * Per character (Rover: per figure of the Male + Female pair, each on its half of the picture):
 *   1. Picks the base rig: the formation rig whose file name has no "Skin" (an outfit), at the
 *      top level or in a skin-* folder.
 *   2. Converts it with skel41.mjs (exact-length read) and reads the result with the vendored
 *      Rigby2D, which must raise no warnings.
 *   3. Checks every attachment the idle loop shows has its image in the atlas.
 *   (Steps 1 to 3: rigs/figure.mjs.)
 *   4. For a character whose still picture is drawn from its rig (renders.json `from: "rig"`),
 *      redraws that picture from this rig first (rigs/still.mjs), so the two always match.
 *   5. Fits the setup pose onto the character's still render (place.mjs): the widths must agree
 *      within 3% and the shapes must overlap by 95% or more. A drawn picture already knows where
 *      the rig sits on it (the fit's search lands within half a pixel), so it uses that place, and
 *      must pass 1% and 99%.
 *   6. Measures how far the idle loop reaches past the render's edges (the canvas bleed).
 *   7. Writes public/rigs/<dir>/<name>.<hash>.{json,atlas,webp} and the slug's entry in
 *      data/rigs.json. The atlas pages are copied byte for byte.
 * A character that fails a check keeps its still picture, and its entry says why. When a drawn
 * picture changed, renders.json is rewritten and make-thumbs.mjs makes its small copies. Last,
 * rigs/soft-motion.mjs places the chest area's soft motion again on the new rig files.
 *
 * `npm run rigs` builds every character; `npm run rigs -- mortefi rover` rebuilds only those
 * (the other entries in data/rigs.json are kept).
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { fail, figureFiles, loadFigure, rigFolders, rigId, SAMPLES, SOURCE } from "./rigs/figure.mjs";
import { Pose } from "../vendor/rigby2d/src/core/pose.js";
import { alphaOf, bleedOf, fitToRender, overlap } from "./rigs/place.mjs";
import { redrawStill } from "./rigs/still.mjs";
import { repoRoot, writeAtomic, writeJsonLike } from "./thumb-utils.mjs";

const ROOT = repoRoot(import.meta.url);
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
/** The fit a picture must pass: a wiki picture, and a picture drawn from the rig itself. */
const FIT = { overlap: 0.95, width: 0.03 };
const DRAWN_FIT = { overlap: 0.99, width: 0.01 };

const sig = (v) => Number(v.toPrecision(6));

/** A column range of a render's alpha, as its own image. */
function crop(render, x0, x1) {
  const w = x1 - x0;
  const a = new Uint8Array(w * render.h);
  for (let y = 0; y < render.h; y++) a.set(render.a.subarray(y * render.w + x0, y * render.w + x1), y * w);
  return { a, w, h: render.h };
}

/**
 * Step 5: the figure's placement on the whole render, fitted on its columns x0..x1. `known`: the
 * placement of a picture drawn from this rig, checked with the same overlap measure.
 */
function fitFigure(f, render, x0 = 0, x1 = render.w, bar = FIT, known = null) {
  const fit = fitToRender(f.sk, f.lookup, x0 === 0 && x1 === render.w ? render : crop(render, x0, x1));
  let iou = fit.iou;
  if (known) {
    const pose = new Pose(f.sk);
    pose.setToSetup(f.sk);
    iou = overlap(f.sk, pose, f.lookup, render, known);
  }
  if (Math.abs(1 - fit.widthRatio) > bar.width) fail(`the rig's width differs from the render's by ${((fit.widthRatio - 1) * 100).toFixed(1)}%`);
  if (iou < bar.overlap) fail(`the rig overlaps the render by only ${(iou * 100).toFixed(1)}%`);
  return { place: known ?? { ...fit.place, x: fit.place.x + x0 }, fit: { overlap: sig(iou), width: sig(fit.widthRatio) } };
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

let picturesChanged = false;

/**
 * Builds one entry: `parts` are [file name, 3d-stuff folder] per figure, laid left to right
 * across the render. Writes public/rigs/<dir>/ only when every check passes.
 */
async function build(dir, parts, renderEntry) {
  if (!renderEntry?.sizes?.length) fail("the character has no still render");
  const loaded = [];
  for (const [, folder] of parts) loaded.push(await loadFigure(folder));
  // Step 4: a picture drawn from the rig is redrawn from this rig before anything is fitted to it.
  const drawn = renderEntry.from === "rig";
  let known = null;
  if (drawn) {
    if (parts.length !== 1) fail("a picture drawn from its rig has one figure");
    const { changed, note, place } = await redrawStill(dir, renderEntry, loaded[0], rigId(loaded[0], parts[0][0]));
    known = place;
    if (changed) picturesChanged = true;
    console.log(`      ${dir}: ${changed ? "picture redrawn from its rig; " : ""}${note}`);
  }
  const big = [...renderEntry.sizes].sort((a, b) => b.w - a.w)[0];
  const render = await alphaOf(path.join(ROOT, "public", big.file));
  const cuts = parts.length === 2 ? [0, gapColumn(render), render.w] : [0, render.w];
  if (cuts.length !== parts.length + 1) fail(`${parts.length} figures in one render is not supported`);

  const bleed = [0, 0, 0, 0];
  const figures = loaded.map((f, i) => {
    const { place, fit } = drawn ? fitFigure(f, render, 0, render.w, DRAWN_FIT, known) : fitFigure(f, render, cuts[i], cuts[i + 1]);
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
const rendersRaw = await readFile(RENDERS, "utf8");
const rendersData = JSON.parse(rendersRaw);
const renders = rendersData.renders;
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

// A redrawn picture: record it, then make its small copies.
if (picturesChanged) {
  await writeJsonLike(RENDERS, rendersRaw, rendersData);
  console.log("make-rigs: drawn pictures changed. Wrote data/renders.json; making their small copies.");
  const thumbs = spawnSync(process.execPath, [path.join(ROOT, "scripts", "make-thumbs.mjs")], { stdio: "inherit" });
  if (thumbs.status !== 0) process.exit(thumbs.status ?? 1);
}

// The soft motion is keyed by rig file, so a rebuilt rig needs it placed again (data/soft-motion.json).
const soft = spawnSync(process.execPath, [path.join(ROOT, "scripts", "rigs", "soft-motion.mjs")], { stdio: "inherit" });
if (soft.status !== 0) process.exit(soft.status ?? 1);
