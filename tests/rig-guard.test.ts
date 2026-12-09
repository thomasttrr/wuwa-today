/* Rule 7 of the animated-art plan: no code from Esoteric Software (Spine's maker) anywhere, and
   the one third-party runtime the art uses, Rigby2D (MIT), is exactly what its project
   published, loaded only when an animation starts. Copying code by hand is beyond a test:
   AGENTS.md carries that rule. */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Linter } from "eslint";
import { describe, expect, it } from "vitest";

const VENDOR = "vendor/rigby2d";
const SITE = ["app", "components", "lib"];
const CODE = /\.(tsx?|mjs|js)$/;

const rel = (p: string) => p.split(path.sep).join("/");
function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (CODE.test(e.name)) out.push(rel(p));
  }
  return out;
}
const read = (f: string) => fs.readFileSync(f, "utf8");
/** Module specifiers a file imports or re-exports, static or dynamic, with whether it's type-only. */
function imports(src: string) {
  const found: { spec: string; typeOnly: boolean; dynamic: boolean }[] = [];
  for (const m of src.matchAll(/\b(import|export)\s+(type\s+)?[^'"`;]*?\bfrom\s*["']([^"']+)["']|\bimport\s*["']([^"']+)["']/g))
    found.push({ spec: m[3] ?? m[4], typeOnly: Boolean(m[2]), dynamic: false });
  for (const m of src.matchAll(/\bimport\s*\(\s*["']([^"']+)["']\s*\)/g)) found.push({ spec: m[1], typeOnly: false, dynamic: true });
  return found;
}
const siteFiles = SITE.flatMap((d) => walk(d));

describe("no Esoteric Software code", () => {
  it("installs no @esotericsoftware package", () => {
    const pkg = JSON.parse(read("package.json"));
    const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies, ...pkg.optionalDependencies, ...pkg.peerDependencies });
    expect(deps.filter((d) => d.startsWith("@esotericsoftware/"))).toEqual([]);
    expect(read("package-lock.json")).not.toContain("@esotericsoftware/");
  });

  it("imports nothing from Spine's runtimes", () => {
    const spine = /esotericsoftware|spine-runtimes|^spine-|\/spine-(core|webgl|canvas|player|ts)\b/;
    const offenders = [...siteFiles, ...walk("scripts"), ...walk(VENDOR)].flatMap((f) =>
      imports(read(f))
        .filter((i) => spine.test(i.spec))
        .map((i) => `${f} -> ${i.spec}`),
    );
    expect(offenders).toEqual([]);
  });
});

describe("vendored Rigby2D", () => {
  const sums = read(`${VENDOR}/SHA256SUMS`)
    .trim()
    .split("\n")
    .map((line) => line.split(/\s+/) as [string, string]);

  it("is byte for byte the pinned upstream files (SHA256SUMS)", () => {
    for (const [hash, name] of sums) {
      const actual = crypto.createHash("sha256").update(fs.readFileSync(path.join(VENDOR, name))).digest("hex");
      expect(actual, name).toBe(hash);
    }
    const listed = new Set(sums.map(([, name]) => name));
    const unlisted = walk(`${VENDOR}/src`).filter((f) => !listed.has(f.slice(VENDOR.length + 1)));
    expect(unlisted).toEqual([]);
  });

  it("uses no browser API but TextEncoder and TextDecoder (ESLint scope analysis)", () => {
    // Every way out of a module (network, storage, the page) is a global, so list them all.
    const linter = new Linter();
    const config: Linter.Config = {
      languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: { TextEncoder: "readonly", TextDecoder: "readonly" } },
      rules: { "no-undef": "error" },
    };
    const found = walk(`${VENDOR}/src`).flatMap((f) => linter.verify(read(f), config).map((m) => `${f}:${m.line}: ${m.message}`));
    expect(found).toEqual([]);
    // globalThis is a JavaScript built-in, so its uses are listed by hand: one WebGL 2 feature test.
    const viaGlobalThis = walk(`${VENDOR}/src`).flatMap((f) =>
      [...read(f).matchAll(/\bglobalThis\b(?:\s*\.\s*(\w+))?/g)].map((m) => `${f}: ${m[1] ?? "(bare)"}`),
    );
    expect(viaGlobalThis).toEqual(["vendor/rigby2d/src/webgl/renderer.js: WebGL2RenderingContext"]);
  });

  it("reaches no network, storage, timers or page, and runs no code from strings", () => {
    const risky = [
      /\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|RTCPeerConnection|BroadcastChannel|importScripts)\b/,
      /\beval\s*\(|\bnew\s+Function\b|\bFunction\s*\(/,
      /\bimport\s*\(|\brequire\s*\(/,
      /\b(localStorage|sessionStorage|indexedDB)\b|document\.cookie/,
      /\b(Worker|SharedWorker|serviceWorker|postMessage)\b/,
      /\b(setTimeout|setInterval)\b/,
      /\b(window|document|navigator|location)\s*\./,
      /https?:\/\//,
    ];
    // Reviewed: a usage example inside a doc comment.
    const reviewed = new Set([
      "src/core/scene.js: *   const player = await loadScene(manifest, async (f) => readSkeletonJson(await (await fetch(f)).json()).skeleton);",
    ]);
    const hits: string[] = [];
    for (const f of walk(`${VENDOR}/src`)) {
      const name = f.slice(VENDOR.length + 1);
      for (const line of read(f).split("\n")) {
        const key = `${name}: ${line.trim()}`;
        if (risky.some((re) => re.test(line)) && !reviewed.has(key)) hits.push(key);
      }
    }
    expect(hits).toEqual([]);
  });

  it("is imported by the site only from components/art/rig-engine.ts", () => {
    const importers = siteFiles.filter((f) => imports(read(f)).some((i) => i.spec.includes("vendor/rigby2d")));
    expect(importers).toEqual(["components/art/rig-engine.ts"]);
  });

  it("stays out of a page's first download: rig-engine.ts is loaded only by import()", () => {
    const uses = siteFiles.flatMap((f) =>
      imports(read(f))
        .filter((i) => /(^|\/)rig-engine$/.test(i.spec))
        .map((i) => ({ f, ...i })),
    );
    expect(uses.filter((u) => !u.dynamic && !u.typeOnly)).toEqual([]);
    expect(uses.some((u) => u.dynamic && u.f === "components/art/LiveArt.tsx")).toBe(true);
  });
});
