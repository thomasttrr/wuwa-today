/* Every source file is used, and every import points at a file that exists.
   Entries are what Next and npm run: the special files under app/, every
   script under scripts/, and next.config.js. Comments are stripped first, so
   an import written in a comment doesn't count. */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SKIP_DIRS = new Set(["node_modules", ".next", "out", ".git", ".superpowers", ".playwright-mcp", "public", "docs", "tests"]);
const SOURCE = /\.(tsx?|mjs|js|css)$/;
const SPECIAL = /^app\/(.*\/)?(page|layout|template|route|not-found|error|global-error|loading|default|sitemap|robots|manifest|icon|apple-icon|opengraph-image|twitter-image)\.(tsx?|js)$/;

const rel = (p: string) => path.relative(".", p).split(path.sep).join("/");

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name)) walk(p, out);
    } else if (SOURCE.test(e.name)) out.push(rel(p));
  }
  return out;
}

const isFile = (p: string) => fs.existsSync(p) && fs.statSync(p).isFile();

function resolve(from: string, spec: string): string | null {
  const base = spec.startsWith("@/") ? spec.slice(2) : path.join(path.dirname(from), spec);
  for (const c of [base, ...[".ts", ".tsx", ".mjs", ".js", ".css"].map((x) => base + x), path.join(base, "index.ts"), path.join(base, "index.tsx")])
    if (isFile(c)) return rel(c);
  return null;
}

const strip = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
const IMPORT = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|@import\s+['"]([^'"]+)['"]/g;

const files = walk(".").filter((f) => /^(app|components|lib|scripts)\//.test(f) || /^next\.config\./.test(f));
const entries = files.filter((f) => SPECIAL.test(f) || f.startsWith("scripts/") || f.startsWith("next.config."));

const missing: string[] = [];
const seen = new Set<string>();
const stack = [...entries];
while (stack.length) {
  const f = stack.pop()!;
  if (seen.has(f)) continue;
  seen.add(f);
  for (const m of strip(fs.readFileSync(f, "utf8")).matchAll(IMPORT)) {
    const spec = m[1] ?? m[2] ?? m[3] ?? m[4];
    if (!spec.startsWith(".") && !spec.startsWith("@/")) continue;
    const r = resolve(f, spec);
    if (r) stack.push(r);
    else missing.push(`${f} -> ${spec}`);
  }
}

describe("source files", () => {
  it("import only files that exist", () => expect(missing).toEqual([]));

  it("are all reached from a page, a script or the Next config", () => {
    const unreached = files.filter((f) => /^(app|components|lib)\//.test(f) && !seen.has(f));
    expect(unreached).toEqual([]);
  });
});
