/* Compares two style snapshots (see snap.html). A snapshot maps an element's
   path to its computed props; a run is a folder of them, one per route and
   size. Usage: node scripts/style-snap/diff.mjs <runA> <runB> [--noise <runC>]
   Noise is every path|prop that differs between runA and runC (clocks, the
   carousel), captured from the same build. Exits 1 on any other difference. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * @typedef {Record<string, Record<string, string>>} Snap
 * @typedef {{ path: string; prop: string; before: string | null; after: string | null }} Diff
 */

/* Geometry that a ticking clock or a fade nudges: these may drift by up to
   2px per number. Every other prop must match exactly. */
const GEOMETRY = new Set(["width", "height", "top", "left", "margin", "rect"]);
const SLACK = 2;

/** @param {string} prop @param {string | undefined} a @param {string | undefined} b */
function same(prop, a, b) {
  if (a === b) return true;
  if (!GEOMETRY.has(prop) || a === undefined || b === undefined) return false;
  const na = a.match(/-?[\d.]+/g) ?? [];
  const nb = b.match(/-?[\d.]+/g) ?? [];
  if (na.length !== nb.length || a.replace(/-?[\d.]+/g, "#") !== b.replace(/-?[\d.]+/g, "#")) return false;
  return na.every((x, i) => Math.abs(Number(x) - Number(nb[i])) <= SLACK);
}

/**
 * @param {Snap} before
 * @param {Snap} after
 * @param {Set<string>} [noise] keys "path|prop"; "path|*" for a whole element
 * @returns {Diff[]}
 */
export function diffSnaps(before, after, noise = new Set()) {
  /** @type {Diff[]} */
  const out = [];
  const keep = (/** @type {Diff} */ d) => {
    if (!noise.has(`${d.path}|${d.prop}`) && !noise.has(`${d.path}|*`)) out.push(d);
  };
  for (const p of Object.keys(before)) {
    if (!(p in after)) {
      keep({ path: p, prop: "*", before: "present", after: null });
      continue;
    }
    const a = before[p];
    const b = after[p];
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      // Auto margins serialise as 0px or as their used px; only a moved box matters.
      if (k === "margin" && a.rect !== undefined && a.rect === b.rect) continue;
      if (!same(k, a[k], b[k])) keep({ path: p, prop: k, before: a[k] ?? null, after: b[k] ?? null });
    }
  }
  for (const p of Object.keys(after)) if (!(p in before)) keep({ path: p, prop: "*", before: null, after: "present" });
  return out;
}

/**
 * Diffs every file of two runs. A file only one run has counts as one diff.
 * @param {string} runA @param {string} runB @param {string} [runC] noise run
 * @param {string} [root]
 * @returns {{ total: number; lines: string[] }}
 */
export function diffRuns(runA, runB, runC, root = ".superpowers/snaps") {
  /** @param {string} run */
  const files = (run) => fs.readdirSync(path.join(root, run)).filter((f) => f.endsWith(".json")).sort();
  /** @param {string} run @param {string} f @returns {Snap} */
  const load = (run, f) => JSON.parse(fs.readFileSync(path.join(root, run, f), "utf8"));
  const fa = files(runA);
  const fb = new Set(files(runB));
  const fc = runC ? new Set(files(runC)) : new Set();
  /** @type {string[]} */
  const lines = [];
  let total = 0;
  let shown = 0;
  for (const f of fa) {
    if (!fb.has(f)) {
      lines.push(`${f}: missing in ${runB}`);
      total++;
      continue;
    }
    const a = load(runA, f);
    const noise = new Set(runC && fc.has(f) ? diffSnaps(a, load(runC, f)).map((d) => `${d.path}|${d.prop}`) : []);
    const ds = diffSnaps(a, load(runB, f), noise);
    if (!ds.length) continue;
    total += ds.length;
    lines.push(`${f}: ${ds.length}`);
    for (const d of ds) {
      if (shown++ >= 20) break;
      lines.push(`  ${d.path} ${d.prop}: ${d.before} -> ${d.after}`);
    }
  }
  for (const f of fb) {
    if (fa.includes(f)) continue;
    lines.push(`${f}: extra in ${runB}`);
    total++;
  }
  lines.push(`${fa.length} files, ${total} diffs`);
  return { total, lines };
}

function main() {
  const [runA, runB, flag, runC] = process.argv.slice(2);
  if (!runA || !runB || (flag && flag !== "--noise")) {
    console.error("usage: diff.mjs <runA> <runB> [--noise <runC>]");
    process.exit(2);
  }
  const { total, lines } = diffRuns(runA, runB, runC);
  for (const l of lines) console.log(l);
  process.exit(total ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
