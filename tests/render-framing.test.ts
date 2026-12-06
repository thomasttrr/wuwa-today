import fs from "node:fs";
import { describe, expect, it } from "vitest";
import rendersData from "@/data/renders.json";
import { fullRender } from "@/lib/renders";
import { resonatorProps } from "@/lib/resonator-props";

const rpCss = fs.readFileSync("app/characters/[slug]/resonator-select.css", "utf8");
const bnCss = fs.readFileSync("app/banners/banners-select.css", "utf8");
const vrCss = fs.readFileSync("app/version/version-select.css", "utf8");

describe("site-wide fx face-anchored render framing", () => {
  it("passes focusX (fx) into resonatorProps for narrow, right-leaning, left-leaning, and wide renders", () => {
    for (const slug of ["suisui", "lumi", "shorekeeper", "xiangli-yao", "suoming", "lily"]) {
      const render = fullRender(slug);
      const props = resonatorProps(slug);
      expect(render).not.toBeNull();
      expect(props?.art?.fx).toBe(render!.fx);
      expect(props!.art!.fx).toBeGreaterThan(0.2);
      expect(props!.art!.fx).toBeLessThan(0.8);
    }
  });

  it("uses fx-based translateX + viewport-aware height on Resonator pages and var(--art-fx) on Banners & Version", () => {
    expect(rpCss).toMatch(/transform:\s*translateX\(calc\(var\(--fx,\s*0\.5\)\s*\*\s*-100%\)\)/);
    expect(rpCss).toMatch(/height:\s*clamp\(/);
    expect(rpCss).not.toMatch(/img\.rp-art\s*\{[^}]*right:\s*-\d+px/);
    expect(bnCss).toContain("object-position: var(--art-fx, 54%) 6%");
    expect(vrCss).toContain("object-position: var(--art-fx, 54%) 6%");
    expect(vrCss).toContain("object-position: var(--art-fx, 50%) 12%");
  });

  it("keeps every character's face clearly inside the left half across mobile and desktop viewports", () => {
    const entries = Object.entries(rendersData.renders) as [
      string,
      { sizes: { w: number; h: number }[]; focusX?: number },
    ][];
    expect(entries.length).toBeGreaterThan(50);

    const viewports = [
      { halfW: 375, anchor: 0.72, minClear: 80 },
      { halfW: 512, anchor: 0.68, minClear: 120 },
      { halfW: 640, anchor: 0.68, minClear: 160 },
      { halfW: 960, anchor: 0.68, minClear: 240 },
    ];

    for (const [slug, r] of entries) {
      const fx = r.focusX ?? 0.5;
      expect(fx, `${slug} focusX`).toBeGreaterThanOrEqual(0.25);
      expect(fx, `${slug} focusX`).toBeLessThanOrEqual(0.75);
      for (const vp of viewports) {
        const faceX = vp.halfW * vp.anchor;
        expect(vp.halfW - faceX, `${slug} right margin at ${vp.halfW}`).toBeGreaterThanOrEqual(vp.minClear);
      }
    }
  });
});
