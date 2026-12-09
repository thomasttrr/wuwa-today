/**
 * Places the chest area's soft secondary motion (components/art/soft-motion.ts) on each live rig
 * that data/soft-motion.json marks, and writes the result back into that file's `figures`.
 *
 *   npm run soft                        place every marked character again (`npm run rigs` runs it last)
 *   npm run soft -- --sheet out.png     also draws every marked chest with its areas ringed, to check by eye
 *
 * The marks are by hand: for each character, the centre of each soft area and the areas' radius, as
 * fractions of the figure's setup-pose box (x from the left, y from the top, r of its height). Many
 * rigs number their bones and attachments instead of naming them, so the eye is the reliable guide.
 * This script turns the marks into the rig's own units and decides, from the rig, what moves:
 *   - the anchor: the spine bone carrying most of the mesh weight inside the areas (one with the
 *     head, arms and hair below it); its motion in the idle loop drives the springs;
 *   - the bones whose weight lets a vertex move: the anchor and the spine above it, and what the
 *     torso carries on the chest (RIGID, ON_CHEST); arms, hands and hair hold (LIMB, and the slots
 *     `hold` lists);
 * and keys the result by the rig's content-named JSON: a changed rig loses its entry until the
 * script runs again, and meanwhile plays exactly as it did.
 *
 * `excluded` lists characters Tom set apart (2026-12-09): they are never marked, and a test fails
 * if one is. Male characters are never marked.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { readSkeletonJson } from "../../vendor/rigby2d/src/core/interop.js";
import { Pose } from "../../vendor/rigby2d/src/core/pose.js";
import { repoRoot, writeJsonLike } from "../thumb-utils.mjs";
import { alphaLookup, geometryBox } from "./place.mjs";

const ROOT = path.resolve(repoRoot(import.meta.url), "..");
const DATA = path.join(ROOT, "data/soft-motion.json");
const RIGS = path.join(ROOT, "data/rigs.json");
/** A spine bone carries the head, arms and hair: at least this many bones hang below it. */
const SPINE_BELOW = 20;
/**
 * A bone moves with the chest when the idle loop holds it this still against the spine (a fraction
 * of the area's radius): the clothing, straps and panels the torso carries. Arms, hair, ties and
 * chest pieces the loop sways on their own keep exactly the motion they have.
 */
const RIGID = 0.05;
/** Samples of the idle loop for that test. */
const SAMPLES = 48;
/**
 * A bone also moves with the chest when it, every bone below it (to the tips) and every bone it
 * hangs from off the spine sit within this many radii of an area: the chest's own clothing and
 * pieces, even ones the loop sways. A hand hangs from an elbow, so a hand on the chest holds.
 */
const ON_CHEST = 2.5;
/**
 * Never added by those two rules, whatever the geometry says: a bone its rig names for an arm,
 * hand, hair or the head (some rigs split an arm into parallel pieces that rest on the chest).
 * Many rigs number their bones instead; for those the geometry decides, checked by eye.
 */
const LIMB = /臂|手|指|发|头|arm|hand|finger|hair|head/i;

const round = (v) => Math.round(v * 10) / 10;

/** A public rig file's skeleton, read by the vendored Rigby2D, and its alpha lookup. */
async function loadPublic(jsonUrl, atlasUrl) {
  const file = (u) => path.join(ROOT, "public", u);
  const json = JSON.parse(await readFile(file(jsonUrl), "utf8"));
  const { skeleton: sk, warnings } = readSkeletonJson(json, jsonUrl);
  if (warnings.length) throw new Error(`${jsonUrl}: Rigby2D warns: ${warnings[0]}`);
  const { lookup } = await alphaLookup(await readFile(file(atlasUrl), "utf8"), path.dirname(file(atlasUrl)));
  return { sk, lookup };
}

/** How many bones hang below each bone. */
function below(sk) {
  const n = sk.bones.map(() => 0);
  for (let i = 0; i < sk.bones.length; i++) for (let p = sk.bones[i].parent; p !== null && p !== undefined; p = sk.bones[p].parent) n[p]++;
  return n;
}

/** Mesh weight per bone over the vertices inside any area (setup pose). */
function weightNear(sk, setup, centers, radius) {
  const score = new Map();
  sk.slots.forEach((slot) => {
    for (const att of slot.attachments ?? []) {
      if (att.type !== "mesh" || !att.weights) continue;
      for (const v of att.weights) {
        let x = 0;
        let y = 0;
        for (const w of v) {
          const m = setup.world[w.bone];
          x += (m.a * w.x + m.c * w.y + m.tx) * w.weight;
          y += (m.b * w.x + m.d * w.y + m.ty) * w.weight;
        }
        if (!centers.some(([cx, cy]) => Math.hypot(x - cx, y - cy) < radius)) continue;
        for (const w of v) score.set(w.bone, (score.get(w.bone) ?? 0) + w.weight);
      }
    }
  });
  return score;
}

/** The bones among `candidates` that the idle loop keeps rigid against `anchor` (within `tol`). */
export function rigidTo(sk, anim, anchor, candidates, tol) {
  const pose = new Pose(sk);
  const inAnchor = (b, along) => {
    const a = pose.world[anchor];
    const m = pose.world[b];
    const x = m.tx + m.a * along - a.tx;
    const y = m.ty + m.b * along - a.ty;
    const det = a.a * a.d - a.b * a.c || 1e-12;
    return [(a.d * x - a.c * y) / det, (-a.b * x + a.a * y) / det];
  };
  const list = [...candidates];
  const base = new Map(list.map((b) => [b, [inAnchor(b, 0), inAnchor(b, tol * 20)]]));
  const worst = new Map(list.map((b) => [b, 0]));
  for (let i = 0; i < SAMPLES; i++) {
    pose.reset(sk);
    pose.apply(sk, anim, (anim.duration * i) / SAMPLES, 1);
    pose.updateWorld(sk);
    for (const b of list) {
      const [p0, p1] = base.get(b);
      const q0 = inAnchor(b, 0);
      const q1 = inAnchor(b, tol * 20);
      worst.set(b, Math.max(worst.get(b), Math.hypot(q0[0] - p0[0], q0[1] - p0[1]), Math.hypot(q1[0] - p1[0], q1[1] - p1[1])));
    }
  }
  return new Set(list.filter((b) => worst.get(b) <= tol));
}

/** Whether a slot has a mesh vertex inside any area (only those need holding). */
function slotNear(sk, setup, i, centers, radius) {
  const slot = sk.slots[i];
  for (const att of slot.attachments ?? []) {
    if (att.type !== "mesh") continue;
    if (att.weights) {
      for (const v of att.weights) {
        let x = 0;
        let y = 0;
        for (const w of v) {
          const m = setup.world[w.bone];
          x += (m.a * w.x + m.c * w.y + m.tx) * w.weight;
          y += (m.b * w.x + m.d * w.y + m.ty) * w.weight;
        }
        if (centers.some(([cx, cy]) => Math.hypot(x - cx, y - cy) < radius)) return true;
      }
    } else if (att.vertices) {
      const m = setup.world[slot.bone];
      for (let i = 0; i + 1 < att.vertices.length; i += 2) {
        const x = m.a * att.vertices[i] + m.c * att.vertices[i + 1] + m.tx;
        const y = m.b * att.vertices[i] + m.d * att.vertices[i + 1] + m.ty;
        if (centers.some(([cx, cy]) => Math.hypot(x - cx, y - cy) < radius)) return true;
      }
    }
  }
  return false;
}

/** A figure's soft-motion spec from its marks. */
export function place(sk, lookup, mark, anim) {
  const setup = new Pose(sk);
  const g = geometryBox(sk, setup, lookup);
  const W = g[2] - g[0];
  const H = g[3] - g[1];
  const centers = mark.centers.map(([fx, fy]) => [round(g[0] + fx * W), round(g[3] - fy * H)]);
  const radius = round(mark.r * H);
  const score = weightNear(sk, setup, centers, radius);
  const under = below(sk);
  const spine = [...score.entries()].filter(([b]) => under[b] >= SPINE_BELOW).sort((a, b) => b[1] - a[1]);
  if (!spine.length) throw new Error("no spine bone weights the marked areas");
  const anchor = mark.anchor ? sk.bones.findIndex((b) => b.name === mark.anchor) : spine[0][0];
  if (anchor < 0) throw new Error(`no bone ${mark.anchor}`);
  const bones = new Set();
  for (let b = anchor; b !== null && b !== undefined; b = sk.bones[b].parent) bones.add(b);
  // Other spine bones that carry a real share of the chest (a parent's sibling, a bone between).
  const top = score.get(anchor) ?? 0;
  for (const [b, s] of spine) if (s >= top * 0.1) bones.add(b);
  // And what the torso carries rigidly there, and what hangs on the chest itself.
  const near = (x, y) => centers.some(([cx, cy]) => Math.hypot(x - cx, y - cy) <= ON_CHEST * radius);
  const chain = new Set(bones);
  const kids = sk.bones.map(() => []);
  sk.bones.forEach((b, i) => b.parent !== null && b.parent !== undefined && kids[b.parent].push(i));
  const compact = (root) => {
    for (const stack = [root]; stack.length; ) {
      const b = stack.pop();
      const m = setup.world[b];
      const len = sk.bones[b].length ?? 0;
      if (!near(m.tx, m.ty) || !near(m.tx + m.a * len, m.ty + m.b * len)) return false;
      stack.push(...kids[b]);
    }
    return true;
  };
  const up = (b) => {
    const out = [];
    for (let p = sk.bones[b].parent; p !== null && p !== undefined && !chain.has(p); p = sk.bones[p].parent) out.push(p);
    return out;
  };
  const descendants = (b) => {
    const out = [];
    for (const stack = [...kids[b]]; stack.length; ) {
      const k = stack.pop();
      out.push(k);
      stack.push(...kids[k]);
    }
    return out;
  };
  const rest = [...score.keys()].filter((b) => !bones.has(b));
  // Held rigid: the bone and its whole branch off the spine, so an arm or hair the loop moves anywhere holds.
  const branches = new Map(rest.map((b) => { const u = up(b); return [b, u.length ? u.at(-1) : b]; }));
  const family = new Set([...branches.values()].flatMap((r) => [r, ...descendants(r)]));
  const rigid = rigidTo(sk, anim, anchor, family, RIGID * radius);
  const onChest = (b) => {
    if (!compact(b)) return false;
    for (const p of up(b)) {
      const m = setup.world[p];
      if (!near(m.tx, m.ty)) return false;
    }
    return true;
  };
  for (const b of rest) {
    if (LIMB.test(sk.bones[b].name) || up(b).some((p) => LIMB.test(sk.bones[p].name))) continue;
    const r = branches.get(b);
    if ([r, ...descendants(r)].every((k) => rigid.has(k)) || onChest(b)) bones.add(b);
  }
  // Slots the rig names for an arm, hand, hair or the head never move, even where skinned to the spine.
  const hold = sk.slots.map((s, i) => i).filter((i) => LIMB.test(sk.slots[i].name) || (sk.slots[i].attachments ?? []).some((a) => LIMB.test(a.name)));
  return {
    anchor,
    bones: [...bones].sort((a, b) => a - b),
    centers,
    radius,
    hold: hold.filter((i) => slotNear(sk, setup, i, centers, radius)),
    box: g,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const sheetAt = args.indexOf("--sheet");
  const sheetFile = sheetAt >= 0 ? args[sheetAt + 1] : null;
  const raw = await readFile(DATA, "utf8");
  const data = JSON.parse(raw);
  const rigs = JSON.parse(await readFile(RIGS, "utf8")).rigs;
  const excluded = new Set(data.excluded);
  const figures = {};
  const cells = [];
  let failed = 0;
  for (const [slug, mark] of Object.entries(data.marks)) {
    try {
      if (excluded.has(slug)) throw new Error("is on the excluded list");
      const rig = rigs[slug];
      if (rig?.status !== "live") throw new Error("has no live rig");
      const fig = mark.figure ? rig.figures.find((f) => path.basename(f.json).startsWith(`${mark.figure}.`)) : rig.figures.length === 1 ? rig.figures[0] : null;
      if (!fig) throw new Error(mark.figure ? `has no figure ${mark.figure}` : "has several figures: name one");
      const { sk, lookup } = await loadPublic(fig.json, fig.atlas);
      const anim = sk.animations.find((a) => a.name === fig.anim) ?? sk.animations[0];
      const spec = place(sk, lookup, mark, anim);
      figures[fig.json] = { slug, anchor: spec.anchor, bones: spec.bones, centers: spec.centers, radius: spec.radius, ...(spec.hold.length ? { hold: spec.hold } : {}) };
      console.log(`${slug.padEnd(18)} ${sk.bones[spec.anchor].name.padEnd(16)} ${spec.bones.length} bones, ${spec.hold.length} slots held`);
      if (sheetFile) cells.push({ slug, sk, atlas: fig.atlas, spec });
    } catch (e) {
      failed++;
      console.error(`${slug}: ${e.message}`);
    }
  }
  data.figures = figures;
  await writeJsonLike(DATA, raw, data);
  console.log(`soft-motion: ${Object.keys(figures).length} figures placed${failed ? `, ${failed} failed` : ""}`);
  if (sheetFile) await sheet(sheetFile, cells);
  if (failed) process.exitCode = 1;
}

/** Every marked chest, its areas ringed in red over the setup pose, side by side. */
async function sheet(file, cells) {
  const sharp = (await import("sharp")).default;
  const { colorLookup, paint, toStraight8 } = await import("./paint.mjs");
  const H = 260;
  const parts = [];
  for (const { slug, sk, atlas, spec } of cells) {
    const atlasPath = path.join(ROOT, "public", atlas);
    const { lookup } = await colorLookup(await readFile(atlasPath, "utf8"), path.dirname(atlasPath));
    const [cx, cy] = [spec.centers.reduce((s, c) => s + c[0], 0) / spec.centers.length, spec.centers.reduce((s, c) => s + c[1], 0) / spec.centers.length];
    const half = spec.radius * 3;
    const s = H / (2 * half);
    const toPx = (x, y, o) => {
      o[0] = (x - (cx - half)) * s;
      o[1] = (cy + half - y) * s;
    };
    const rgba = toStraight8(paint(sk, new Pose(sk), lookup, H, H, toPx));
    const p = [0, 0];
    let svg = "";
    for (const [x, y] of spec.centers) {
      toPx(x, y, p);
      svg += `<circle cx="${p[0]}" cy="${p[1]}" r="${spec.radius * s}" fill="none" stroke="#ff0040" stroke-width="2"/><circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#ff0040"/>`;
    }
    svg += `<text x="4" y="${H - 6}" font-size="15" font-family="Arial" font-weight="bold" fill="#000" stroke="#fff" stroke-width="3" paint-order="stroke">${slug}</text>`;
    parts.push(
      await sharp({ create: { width: H, height: H, channels: 4, background: "#b8bec6" } })
        .composite([{ input: Buffer.from(rgba), raw: { width: H, height: H, channels: 4 } }, { input: Buffer.from(`<svg width="${H}" height="${H}" xmlns="http://www.w3.org/2000/svg">${svg}</svg>`) }])
        .png()
        .toBuffer(),
    );
  }
  const cols = 6;
  const rows = Math.ceil(parts.length / cols);
  await sharp({ create: { width: cols * (H + 4), height: rows * (H + 4), channels: 4, background: "#ffffff" } })
    .composite(parts.map((input, i) => ({ input, left: (i % cols) * (H + 4), top: Math.floor(i / cols) * (H + 4) })))
    .png()
    .toFile(file);
  console.log(`sheet: ${file}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"))) await main();
