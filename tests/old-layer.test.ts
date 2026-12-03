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

  it("paints the countdown digits before hydration", () => {
    const r = find(css, "[data-cd-v]::before");
    expect(r.length).toBe(1);
    expect(r[0].body).toMatch(/content:\s*attr\(data-cd-v\)/);
  });

  it("keeps the page container", () => expect(find(css, ".container").length).toBeGreaterThan(0));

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
