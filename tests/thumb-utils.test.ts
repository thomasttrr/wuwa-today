import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { largestSize, needsBuild, repoRoot, writeAtomic } from "../scripts/thumb-utils.mjs";

describe("largestSize", () => {
  it("picks the widest size, the first of equals, and nothing from none", () => {
    const a = { file: "a", w: 800 }, b = { file: "b", w: 1400 }, c = { file: "c", w: 1400 };
    expect(largestSize([a, b, c])).toBe(b);
    expect(largestSize([])).toBeUndefined();
    expect(largestSize(undefined)).toBeUndefined();
  });
});

describe("needsBuild", () => {
  const src = { size: 100, mtimeMs: 2000 };
  it("builds a missing or empty thumb", () => {
    expect(needsBuild(null, src)).toBe(true);
    expect(needsBuild({ size: 0, mtimeMs: 3000 }, src)).toBe(true);
  });
  it("rebuilds a thumb older than its source art", () => {
    expect(needsBuild({ size: 50, mtimeMs: 1000 }, src)).toBe(true);
  });
  it("skips an up-to-date thumb, and keeps one whose source is gone", () => {
    expect(needsBuild({ size: 50, mtimeMs: 2000 }, src)).toBe(false);
    expect(needsBuild({ size: 50, mtimeMs: 1000 }, null)).toBe(false);
  });
});

describe("repoRoot", () => {
  it("handles spaces and drive letters (URL.pathname kept %20 and a leading slash)", () => {
    const script = path.join(os.tmpdir(), "My Projects", "site", "scripts", "x.mjs");
    expect(repoRoot(pathToFileURL(script).href)).toBe(path.join(os.tmpdir(), "My Projects", "site"));
  });
});

describe("writeAtomic", () => {
  let dir = "";
  afterAll(async () => {
    if (dir) await rm(dir, { recursive: true, force: true });
  });
  it("writes the file and leaves no temp file behind", async () => {
    dir = await mkdtemp(path.join(os.tmpdir(), "wuwa-thumbs-"));
    const f = path.join(dir, "renders.json");
    await writeAtomic(f, '{"a":1}\n');
    expect(await readFile(f, "utf8")).toBe('{"a":1}\n');
    expect(await readdir(dir)).toEqual(["renders.json"]);
  });
});
