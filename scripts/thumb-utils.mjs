/**
 * thumb-utils.mjs — shared plumbing for the make-*-thumbs scripts.
 *
 * - repoRoot(): the repo folder from a script's import.meta.url, via
 *   fileURLToPath (URL.pathname kept %20 escapes and a leading slash before
 *   the drive letter, so paths with spaces broke).
 * - needsBuild(): rebuild a thumb that is missing, empty (a crashed run) or
 *   older than its source art (the art was replaced), not just a missing one.
 * - writeAtomic()/renderAtomic(): write to a temp file and rename, so an
 *   interrupted run never leaves a half-written file that later runs would
 *   skip as "already there".
 */
import { rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const repoRoot = (importMetaUrl) => path.resolve(path.dirname(fileURLToPath(importMetaUrl)), "..");

/**
 * Pure rule. `out` and `src` are fs.Stats-like ({ size, mtimeMs }) or null
 * when the file doesn't exist.
 */
export function needsBuild(out, src) {
  if (!out || out.size === 0) return true;
  if (!src) return false; // nothing to rebuild from; keep what we have
  return out.mtimeMs < src.mtimeMs;
}

const statOrNull = (p) => stat(p).catch(() => null);

/** needsBuild() for two paths on disk. */
export async function needsBuildAt(outPath, srcPath) {
  return needsBuild(await statOrNull(outPath), await statOrNull(srcPath));
}

const tmpFor = (p) => path.join(path.dirname(p), `.${path.basename(p)}.${process.pid}.tmp`);

/** Write text to `file` atomically (temp file + rename). */
export async function writeAtomic(file, text) {
  const tmp = tmpFor(file);
  try {
    await writeFile(tmp, text);
    await rename(tmp, file);
  } catch (e) {
    await rm(tmp, { force: true });
    throw e;
  }
}

/** Run a sharp pipeline into `out` atomically: `pipeline` is a sharp instance, not yet written. */
export async function renderAtomic(pipeline, out) {
  const tmp = tmpFor(out);
  try {
    await pipeline.toFile(tmp);
    await rename(tmp, out);
  } catch (e) {
    await rm(tmp, { force: true });
    throw e;
  }
}
