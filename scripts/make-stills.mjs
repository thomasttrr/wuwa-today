/**
 * make-stills.mjs — switches characters' still pictures to ones drawn from their own rigs.
 *
 * `npm run stills -- jingran baizhi`. For a character whose site picture is a different version of
 * the art than its rig (the two can't line up, so it can't animate), this marks its entry in
 * data/renders.json `from: "rig"` and runs make-rigs.mjs for it, which draws the picture from the
 * rig, carries the framing over by the face, fits the animation and makes the small copies.
 * From then on every `npm run rigs` redraws these pictures from the current rigs.
 *
 * Runs on Tom's PC only (the rigs live in the gitignored 3d-stuff/ folder).
 */
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { repoRoot, writeJsonLike } from "./thumb-utils.mjs";

const ROOT = repoRoot(import.meta.url);
const RENDERS = path.join(ROOT, "data", "renders.json");

const slugs = process.argv.slice(2);
if (!slugs.length) {
  console.error("make-stills: name the characters, e.g. npm run stills -- jingran baizhi");
  process.exit(1);
}
const raw = await readFile(RENDERS, "utf8");
const data = JSON.parse(raw);
const unknown = slugs.filter((s) => !data.renders[s]);
if (unknown.length) {
  console.error(`make-stills: no picture in data/renders.json for ${unknown.join(", ")}; nothing changed.`);
  process.exit(1);
}
for (const s of slugs) data.renders[s].from = "rig";
await writeJsonLike(RENDERS, raw, data);
console.log(`make-stills: ${slugs.join(", ")} now drawn from their rigs. Building them:`);
const run = spawnSync(process.execPath, [path.join(ROOT, "scripts", "make-rigs.mjs"), ...slugs], { stdio: "inherit" });
process.exit(run.status ?? 1);
