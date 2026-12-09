/**
 * figure.mjs — finding, loading and checking a character's base rig, and naming its files.
 * Shared by make-rigs.mjs and the stills drawn from rigs (still.mjs).
 *
 * The source rigs live in the gitignored 3d-stuff/ folder, on Tom's PC only.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { drawSkeletonGeometry } from "../../vendor/rigby2d/src/core/draw.js";
import { readSkeletonJson } from "../../vendor/rigby2d/src/core/interop.js";
import { Pose } from "../../vendor/rigby2d/src/core/pose.js";
import { repoRoot } from "../thumb-utils.mjs";
import { alphaLookup } from "./place.mjs";
import { convertSkel41 } from "./skel41.mjs";

export const ROOT = path.resolve(repoRoot(import.meta.url), "..");
export const SOURCE = path.join(ROOT, "3d-stuff");

/** Idle-loop samples for the checks that walk the loop. */
export const SAMPLES = 30;

export const fail = (reason) => {
  throw new Error(reason);
};

/** The 3d-stuff folder for each character slug: "1204-Mortefi" is mortefi. Rover is built apart. */
export async function rigFolders() {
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

/**
 * A base rig converted, read and checked: converted with skel41.mjs (exact-length read), read by
 * the vendored Rigby2D with no warnings, and every attachment the idle loop shows found in the
 * atlas. Throws the reason it can't be used. `dir` is the folder of the atlas and its pages.
 */
export async function loadFigure(folder) {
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
  const dir = path.dirname(atlasFile);
  const { atlas, lookup } = await alphaLookup(atlasText, dir);
  const missing = missingImages(sk, anim, lookup);
  if (missing.length) fail(`the atlas lacks ${missing.length} image(s), e.g. ${missing[0]}`);
  const pageBytes = [];
  for (const page of atlas.pages) pageBytes.push(await readFile(path.join(dir, page.name)));
  return { source, dir, sk, anim, text, atlasText, atlas, lookup, stats, pageBytes };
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

/** A figure's file id, `<name>.<hash>`: a hash of everything the page loads for it. */
export function rigId(f, name) {
  const hash = createHash("sha256");
  for (const part of [f.text, f.atlasText, ...f.pageBytes]) hash.update(part).update("\0");
  return `${name}.${hash.digest("hex").slice(0, 10)}`;
}

/** One figure's files for public/rigs/<dir>/, named by its id. */
export function figureFiles(f, dir, name) {
  const id = rigId(f, name);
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
