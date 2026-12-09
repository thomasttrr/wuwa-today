// paint.mjs draws a rig in colour the way the page's WebGL player does, for the still pictures
// drawn from rigs. These pin its maths to the player's and its outline to place.mjs's.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import rigsData from "@/data/rigs.json";
import { blend, colorLookup, drawStill, paint, premultipliedPage, sample, shade, shrinkArea, toStraight8 } from "../scripts/rigs/paint.mjs";
import { alphaLookup, fitToRender, geometryBox, overlap, rasterize } from "../scripts/rigs/place.mjs";
import { readSkeletonJson } from "../vendor/rigby2d/src/core/interop.js";
import { Pose } from "../vendor/rigby2d/src/core/pose.js";

const close = (got: ArrayLike<number>, want: number[]) => want.forEach((v, i) => expect(got[i]).toBeCloseTo(v, 6));

describe("blend: the player's blend functions on premultiplied colour", () => {
  const dst = [0.2, 0.4, 0.6, 0.8];
  const src = [0.1, 0.2, 0.3, 0.5];
  const run = (mode: string) => {
    const buf = new Float32Array(dst);
    blend(buf, 0, src, mode);
    return buf;
  };
  it("normal: src + dst * (1 - src alpha)", () => close(run("normal"), [0.2, 0.4, 0.6, 0.9]));
  it("additive: src + dst, clamped at 1", () => close(run("additive"), [0.3, 0.6, 0.9, 1]));
  it("multiply: src * dst + dst * (1 - src alpha); alpha stays", () => close(run("multiply"), [0.12, 0.28, 0.48, 0.8]));
  it("screen: src + dst * (1 - src)", () => close(run("screen"), [0.28, 0.52, 0.72, 0.9]));
});

describe("shade: the player's fragment shader for a premultiplied page", () => {
  const t = [0.25, 0.125, 0, 0.5]; // straight colour (0.5, 0.25, 0) at half alpha
  it("tints and scales by the slot's alpha", () => close(shade(t, [1, 0.5, 1, 0.8], null, [0, 0, 0, 0]), [0.2, 0.05, 0, 0.4]));
  it("adds the dark tint where the colour is dark", () => close(shade(t, [1, 0.5, 1, 0.8], [0.2, 0.2, 0.2], [0, 0, 0, 0]), [0.24, 0.11, 0.08, 0.4]));
});

describe("shrinkArea: an exact area mean, edges at input / f", () => {
  // Rows of 0, 1, 1, 0 in every channel, `rows` tall (a whole number of output pixels).
  const rows = (n: number) => new Float32Array(Array.from({ length: n }, () => [0, 1, 1, 0].flatMap((v) => [v, v, v, v])).flat());
  it("averages 2x2 blocks for f = 2", () => {
    const two = shrinkArea(rows(2), 4, 2, 2);
    expect([two.w, two.h]).toEqual([2, 1]);
    close(two.buf, [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5]);
  });
  it("weights partial pixels for other factors, and counts the area past the edge as clear", () => {
    // f = 1.5: pixel 0 covers [0, 1.5): 0 and half of a 1, so 1/3; pixel 1 covers [1.5, 3): 1;
    // pixel 2 covers [3, 4.5), of which [3, 4) is a 0 and the rest is past the edge.
    const odd = shrinkArea(rows(3), 4, 3, 1.5);
    expect([odd.w, odd.h]).toEqual([3, 2]);
    close([odd.buf[0], odd.buf[4], odd.buf[8]], [1 / 3, 1, 0]);
  });
});

describe("texture sampling", () => {
  it("premultiplies 8-bit colour with rounding, as the browser does on upload", () => {
    const page = premultipliedPage(new Uint8Array([200, 100, 0, 128]), 1, 1);
    close(page.d, [100 / 255, 50 / 255, 0, 128 / 255]);
  });

  it("leaves no dark edge where a solid texel meets a clear one", () => {
    // White, then clear (whose colour is stored as black). Halfway between them, sampling straight
    // colour would give mid grey: a dark fringe. Premultiplied, the colour stays white.
    const page = premultipliedPage(new Uint8Array([255, 255, 255, 255, 0, 0, 0, 0]), 2, 1);
    const t = sample(page, 0.5, 0.5, [0, 0, 0, 0]);
    close(t, [0.5, 0.5, 0.5, 0.5]);
    const px = toStraight8(new Float32Array(shade(t, [1, 1, 1, 1], null, [0, 0, 0, 0])));
    expect([...px]).toEqual([255, 255, 255, 128]);
  });

  it("clamps at the page's edges, as CLAMP_TO_EDGE does", () => {
    const page = premultipliedPage(new Uint8Array([255, 0, 0, 255, 0, 0, 255, 255]), 2, 1);
    close(sample(page, 0, 0.5, [0, 0, 0, 0]), [1, 0, 0, 1]);
    close(sample(page, 1, 0.5, [0, 0, 0, 0]), [0, 0, 1, 1]);
  });
});

describe("on the committed Mortefi rig", async () => {
  const fig = (rigsData.rigs as Record<string, { figures: { json: string; atlas: string }[] }>).mortefi.figures[0];
  const file = (url: string) => path.join(process.cwd(), "public", url);
  const { skeleton: sk } = readSkeletonJson(JSON.parse(fs.readFileSync(file(fig.json), "utf8")), "mortefi");
  const atlasText = fs.readFileSync(file(fig.atlas), "utf8");
  const dir = path.dirname(file(fig.atlas));
  const { lookup } = await colorLookup(atlasText, dir);
  const shape = (await alphaLookup(atlasText, dir)).lookup;

  it("paints the same outline as the shape rasterizer", () => {
    const pose = new Pose(sk);
    pose.setToSetup(sk);
    const g = geometryBox(sk, pose, shape);
    const r = 300 / (g[3] - g[1]);
    const w = Math.ceil((g[2] - g[0]) * r);
    const h = 300;
    const toPx = (x: number, y: number, out: number[]) => {
      out[0] = (x - g[0]) * r;
      out[1] = (g[3] - y) * r;
    };
    const cover = rasterize(sk, pose, shape, w, h, toPx);
    const color = paint(sk, pose, lookup, w, h, toPx);
    let worst = 0;
    for (let i = 0; i < cover.length; i++) worst = Math.max(worst, Math.abs(cover[i] - color[i * 4 + 3]));
    expect(worst).toBeLessThan(1e-4);
  });

  it("draws a still that the rig fits back onto almost exactly, at the place it reports", () => {
    const H = 700;
    const still = drawStill(sk, lookup, { height: H, supersample: 2, also: [400] });
    expect(still.h).toBe(H);
    expect(still.also[0].h).toBe(400);
    for (const p of [still, still.also[0]]) {
      const a = new Uint8Array(p.w * p.h);
      for (let i = 0; i < a.length; i++) a[i] = p.rgba[i * 4 + 3];
      const render = { a, w: p.w, h: p.h };
      const fit = fitToRender(sk, shape, render);
      // The fit runs on the large picture; at 400 px this rig's thinnest strands are under a pixel.
      if (p === still) {
        expect(fit.iou).toBeGreaterThan(0.99);
        expect(Math.abs(fit.widthRatio - 1)).toBeLessThan(0.01);
      }
      // The reported place overlaps at least as well as the fit's search finds (which lands within
      // half a pixel): the picture was not moved by its shrink.
      const pose = new Pose(sk);
      pose.setToSetup(sk);
      expect(overlap(sk, pose, shape, render, p.place)).toBeGreaterThanOrEqual(fit.iou - 1e-3);
      expect(fit.place.s / p.place.s).toBeCloseTo(1, 2);
    }
  });
});
