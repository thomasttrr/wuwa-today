/* Round 2 deletes the old look's shared sheets. What new-look pages still
   lean on moved into select.css; the states a snapshot can't see (focus,
   selection, an open dialog, the countdown before hydration) are pinned
   here. */
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { find, rules } from "./css-rules";

const OLD = ["content", "resonance", "resonance-shared", "guide-kit", "theme-dark", "aftermath"];

describe("the old layer", () => {
  it.each(OLD)("app/%s.css is gone and the layout doesn't import it", (n) => {
    expect(fs.existsSync(`app/${n}.css`)).toBe(false);
    expect(fs.readFileSync("app/layout.tsx", "utf8")).not.toContain(`./${n}.css`);
  });
});

describe("select.css keeps the base rules", () => {
  const css = rules("app/select.css");
  const withSel = (test: (s: string) => boolean) => css.filter((r) => r.selectors.some(test));

  // No page renders a [data-cd] placeholder since CdBoot went, so the inline
  // boot script and its CSS were dead weight on every page.
  it("ships no countdown boot", () => {
    expect(fs.existsSync("lib/countdown-boot.ts")).toBe(false);
    expect(fs.readFileSync("app/layout.tsx", "utf8")).not.toMatch(/countdownBoot/);
    expect(withSel((s) => s.includes("data-cd"))).toEqual([]);
  });

  it("keeps the page container", () => expect(find(css, ".container").length).toBeGreaterThan(0));

  // Tom dropped the last gradient: every page sits on flat ink.
  it("paints no glow behind the page", () => {
    expect(find(css, "body.rs::before")).toEqual([]);
    // Art edge fades (mask-image) and the hatched placeholder stay: plan 7 approved them.
    expect(fs.readFileSync("app/select.css", "utf8")).not.toMatch(/radial-gradient/);
  });

  it("drops rules and notes written for the deleted sheets", () => {
    expect(withSel((s) => s.includes("body:not(.rs)"))).toEqual([]);
    expect(fs.readFileSync("app/select.css", "utf8")).not.toMatch(/old sheets'|old pages'|(?<!sans-)\bserif\b/);
  });

  it("draws a focus ring on anything focused by keyboard", () => {
    const r = withSel((s) => /^(body\.rs )?:focus-visible$/.test(s));
    expect(r.length).toBeGreaterThan(0);
    expect(r.map((x) => x.body).join(";")).toMatch(/outline:\s*2px solid/);
  });

  it("colours selected text", () => {
    const r = withSel((s) => /^(body\.rs )?::selection$/.test(s));
    expect(r.length).toBeGreaterThan(0);
    expect(r.map((x) => x.body).join(";")).toMatch(/background:/);
  });

  it("stops the page scrolling behind an open dialog", () => {
    const r = find(css, "html:has(dialog[open])");
    expect(r.length).toBe(1);
    expect(r[0].body).toMatch(/overflow:\s*hidden/);
  });

  it("sizes every box and pseudo-element border-box", () => {
    const r = css.find((x) => ["*", "*::before", "*::after"].every((s) => x.selectors.includes(s)) && !x.media);
    expect(r?.body).toMatch(/box-sizing:\s*border-box/);
  });

  it("stops every transition and animation under reduced motion", () => {
    const r = css.find((x) => x.media.includes("prefers-reduced-motion: reduce") && x.selectors.includes("*") && x.selectors.includes("*::before"));
    expect(r?.body).toMatch(/transition:\s*none !important/);
    expect(r?.body).toMatch(/animation:\s*none !important/);
  });
});

describe("the old fonts and body class", () => {
  const layout = fs.readFileSync("app/layout.tsx", "utf8");

  it("are gone from the layout", () => {
    expect(layout).not.toMatch(/Cormorant|Jost|Geist_Mono|--font-cormorant|--font-jost|--font-geist-mono/);
    expect(layout).toMatch(/<body className="rs">/);
  });

  it("are named by no stylesheet or class", () => {
    const sheets = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sheets(`${dir}/${e.name}`) : e.name.endsWith(".css") ? [`${dir}/${e.name}`] : []));
    for (const f of [...sheets("app"), ...sheets("components")]) {
      expect(fs.readFileSync(f, "utf8"), f).not.toMatch(/--font-(cormorant|jost|geist-mono)|"(Cormorant|Jost)"|\.og\b/);
    }
  });

  const files = (dir: string, ext: RegExp): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`, ext) : ext.test(e.name) ? [`${dir}/${e.name}`] : []));

  it("are named in no font-family, quoted or not", () => {
    for (const f of [...files("app", /\.(css|tsx?)$/), ...files("components", /\.(css|tsx?)$/)])
      expect(fs.readFileSync(f, "utf8"), f).not.toMatch(/font-?family["']?\s*:[^;}\n]*\b(Jost|Cormorant|Geist)/i);
  });

  it("leave no og- class on any element", () => {
    for (const f of [...files("app", /\.tsx$/), ...files("components", /\.tsx$/)])
      expect(fs.readFileSync(f, "utf8"), f).not.toMatch(/className=[^>]*\bog-[a-z]/);
  });

  it("leave the base text in the site's own two fonts", () => {
    const css = rules("app/select.css");
    const font = (sel: string) => /font-family:\s*([^;]+)/.exec(find(css, sel).map((r) => r.body).join(";"))?.[1].trim();
    expect(font("body.rs")).toBe("var(--font-body)");
    expect(font("body.rs h1")).toBe("var(--font-display)");
    expect(font("body.rs h3")).toBe("var(--font-body)");
  });
});
