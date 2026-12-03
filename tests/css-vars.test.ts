/* A custom property used with no fallback must be defined somewhere: in a
   stylesheet, as an inline style or setProperty name in a .ts/.tsx file, or
   as a next/font variable in the root layout. An undefined one silently
   resolves to nothing, which no snapshot of today's pages would catch. */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function walk(dir: string, ext: RegExp, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, ext, out);
    else if (ext.test(e.name)) out.push(p);
  }
  return out;
}

const read = (f: string) => fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const css = ["app", "components"].flatMap((d) => walk(d, /\.css$/)).map(read);
const ts = ["app", "components", "lib"].flatMap((d) => walk(d, /\.tsx?$/)).map((f) => fs.readFileSync(f, "utf8"));
const layout = fs.readFileSync("app/layout.tsx", "utf8");

const used = new Set(css.flatMap((s) => [...s.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)].map((m) => m[1])));
const defined = new Set([
  ...css.flatMap((s) => [...s.matchAll(/(--[\w-]+)\s*:/g), ...s.matchAll(/@property\s+(--[\w-]+)/g)].map((m) => m[1])),
  ...ts.flatMap((s) => [...s.matchAll(/["'`](--[\w-]+)["'`]/g)].map((m) => m[1])),
  ...[...layout.matchAll(/variable:\s*["'](--[\w-]+)["']/g)].map((m) => m[1]),
]);

describe("CSS custom properties", () => {
  it("are all defined where they are used without a fallback", () => {
    const missing = [...used].filter((v) => !defined.has(v)).sort();
    expect(missing, `undefined: ${missing.join(", ")}`).toEqual([]);
  });
});
