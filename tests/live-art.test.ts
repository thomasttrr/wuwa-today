/* The maths that lays animated art (components/art/) over its still picture: lib/live-art.ts. */
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { artTurns, bufferSize, canvasBox, coverCanvas, prefersStill, projection, toPicture, type LiveFigure, type LiveRig } from "@/lib/live-art";

/** A column-major 3x3 matrix applied to a world point: clip-space X and Y. */
const apply = (m: number[], x: number, y: number) => [m[0] * x + m[3] * y + m[6], m[1] * x + m[4] * y + m[7]];

// Mortefi's placement as scripts/make-rigs.mjs measured it.
const place: LiveFigure["place"] = [0.000233084, 0.552525, 0.373678, 0.000132006];

describe("live art placement", () => {
  it("lands every world point on the same spot of the picture, whatever the canvas bleed", () => {
    const bleeds: LiveRig["bleed"][] = [
      [0, 0, 0, 0],
      [0, 0.052, 0, 0],
      [0.1, 0.05, 0.02, 0.2],
    ];
    for (const bleed of bleeds) {
      const [t, r, b, l] = bleed;
      const m = projection(place, bleed);
      for (const [x, y] of [
        [0, 0],
        [-500, 1200],
        [800, -300],
      ]) {
        const [u, v] = toPicture(place, x, y);
        const [X, Y] = apply(m, x, y);
        // The canvas spans -l..1+r of the picture across and -t..1+b down.
        expect(((X + 1) / 2) * (1 + l + r) - l).toBeCloseTo(u, 9);
        expect(((1 - Y) / 2) * (1 + t + b) - t).toBeCloseTo(v, 9);
      }
    }
  });

  it("puts the picture's corners on the canvas corners when nothing bleeds", () => {
    const [a, b, c, d] = place;
    const m = projection(place, [0, 0, 0, 0]);
    const corner = (u: number, v: number) => apply(m, (u - b) / a, (c - v) / d).map((n) => Math.round(n * 1e9) / 1e9);
    expect(corner(0, 0)).toEqual([-1, 1]);
    expect(corner(1, 1)).toEqual([1, -1]);
  });

  it("sizes the canvas box from the bleed", () => {
    expect(canvasBox([0, 0.052, 0, 0])).toEqual({ left: "0%", top: "0%", width: "105.2%", height: "100%" });
    expect(canvasBox([0.008, 0.008, 0.001, 0.022])).toEqual({ left: "-2.2%", top: "-0.8%", width: "103%", height: "100.9%" });
  });
});

describe("live art drawing buffer", () => {
  it("uses device pixels up to 2x", () => {
    expect(bufferSize(322, 540, 3)).toEqual({ width: 644, height: 1080 });
    expect(bufferSize(322, 540, 2)).toEqual({ width: 644, height: 1080 });
    expect(bufferSize(322, 540, 1)).toEqual({ width: 322, height: 540 });
    expect(bufferSize(322, 540, 0.5)).toEqual({ width: 322, height: 540 });
  });

  it("stays under 4 megapixels, keeping the shape", () => {
    const big = bufferSize(1000, 2000, 2);
    expect(big.width * big.height).toBeLessThanOrEqual(4_000_000);
    expect(big.width / big.height).toBeCloseTo(0.5, 3);
  });

  it("never asks for an empty buffer", () => {
    expect(bufferSize(0, 0, 2)).toEqual({ width: 1, height: 1 });
  });
});

describe("prefersStill", () => {
  it("keeps the art still for Reduce Motion, Save-Data and 2G", () => {
    expect(prefersStill({ reducedMotion: true })).toBe(true);
    expect(prefersStill({ reducedMotion: false, saveData: true })).toBe(true);
    expect(prefersStill({ reducedMotion: false, effectiveType: "2g" })).toBe(true);
    expect(prefersStill({ reducedMotion: false, effectiveType: "slow-2g" })).toBe(true);
  });

  it("animates otherwise, including where the browser can't tell (iPhone Safari)", () => {
    expect(prefersStill({ reducedMotion: false })).toBe(false);
    expect(prefersStill({ reducedMotion: false, saveData: false, effectiveType: "4g" })).toBe(false);
  });
});

describe("artTurns", () => {
  it("lets a lone art play, and equal ranks play together", () => {
    const turns = artTurns();
    turns.claim(0, () => {});
    expect(turns.mayPlay(0)).toBe(true);
    turns.claim(0, () => {});
    expect(turns.mayPlay(0)).toBe(true);
  });

  it("holds the page still while the Menu has a turn, and asks it back on release", () => {
    const turns = artTurns();
    let pageChecks = 0;
    turns.claim(0, () => pageChecks++);
    const releaseMenu = turns.claim(1, () => {});
    expect(turns.mayPlay(0)).toBe(false);
    expect(turns.mayPlay(1)).toBe(true);
    const before = pageChecks;
    releaseMenu();
    expect(turns.mayPlay(0)).toBe(true);
    expect(pageChecks).toBe(before + 1);
    releaseMenu();
    expect(pageChecks).toBe(before + 1);
  });
});

describe("coverCanvas", () => {
  const none: LiveRig["bleed"] = [0, 0, 0, 0];

  it("crops a tall picture like object-fit: cover, 6% from the top", () => {
    // 300x400 frame, a 1:2 picture: 300 wide, 600 tall, 12px of the overflow above.
    expect(coverCanvas(300, 400, 0.5, 0.54, 0.06, none)).toEqual({ left: 0, top: -12, width: 300, height: 600 });
  });

  it("crops a wide picture at its head's x", () => {
    // 300x400 frame, a 1:1 picture: 400 square, 100px over, 54% of it to the left.
    const box = coverCanvas(300, 400, 1, 0.54, 0.06, none);
    expect(box.width).toBe(400);
    expect(box.height).toBe(400);
    expect(box.left).toBeCloseTo(-54);
    expect(box.top).toBe(0);
  });

  it("adds the bleed around the picture's box", () => {
    const box = coverCanvas(300, 400, 0.5, 0.54, 0.06, [0.1, 0.05, 0, 0.2]);
    expect(box.left).toBeCloseTo(-60);
    expect(box.top).toBeCloseTo(-72);
    expect(box.width).toBeCloseTo(375);
    expect(box.height).toBeCloseTo(660);
  });
});

describe("the fade from still to animated art", () => {
  // The still hides once the canvas has faded in: if one number changes without the other,
  // the still disappears before the art is visible, or lingers under it.
  it("hides the still picture when the canvas's fade-in ends", () => {
    const fade = fs.readFileSync("components/art/LiveArt.tsx", "utf8").match(/const FADE_MS = (\d+);/);
    const hide = fs.readFileSync("app/select.css", "utf8").match(/\[data-live="on"\] > img \{[^}]*visibility 0s linear (\d+)ms/);
    expect(fade?.[1]).toBeDefined();
    expect(hide?.[1]).toBe(fade?.[1]);
  });
});
