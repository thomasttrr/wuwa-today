/* The chest area's soft secondary motion (components/art/soft-motion.ts) and its data
 * (data/soft-motion.json, written by scripts/rigs/soft-motion.mjs). */
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { bump, createSoftMotion, SOFT, softCap, spring, springOffset, stepSpring, type SoftSpec } from "@/components/art/soft-motion";
import rigsData from "@/data/rigs.json";
import softData from "@/data/soft-motion.json";
import { liveFor } from "@/lib/rigs";
import { readSkeletonJson } from "../vendor/rigby2d/src/core/interop.js";
import { Pose } from "../vendor/rigby2d/src/core/pose.js";

type Figure = { json: string; atlas: string; anim: string };
const rigs = (rigsData as unknown as { rigs: Record<string, { status: string; figures?: Figure[] }> }).rigs;
const data = softData as unknown as {
  excluded: string[];
  marks: Record<string, { centers: number[][]; r: number }>;
  figures: Record<string, SoftSpec & { slug: string }>;
};
const entries = Object.entries(data.figures);

/** Tom's list (2026-12-09): these keep their animation exactly as it is. */
const EXCLUDED = ["encore", "verina", "youhu", "roccia", "buling", "danjin"];
/** The male characters with animated art (Rover's pages share one Male + Female pair). */
const MALE = ["aalto", "brant", "calcharo", "jingran", "jiyan", "lingyang", "luuk-herssen", "mortefi", "qiuyuan", "xiangli-yao", "yuanwu"];

describe("bump and softCap", () => {
  it("bump is 1 at the centre, 0 from the radius out, and falls smoothly between", () => {
    expect(bump(0)).toBe(1);
    expect(bump(1)).toBe(0);
    expect(bump(1.5)).toBe(0);
    for (let r = 0; r < 1; r += 0.05) expect(bump(r + 0.05)).toBeLessThan(bump(r));
    // Flat at both ends: no crease where the soft area meets the rest of the mesh.
    expect(1 - bump(0.01)).toBeLessThan(1e-3);
    expect(bump(0.99)).toBeLessThan(1e-3);
  });

  it("softCap keeps small offsets, never passes the cap, and keeps the direction", () => {
    const [x, y] = softCap(0.3, -0.4, 10);
    expect(Math.hypot(x, y)).toBeCloseTo(0.5, 2);
    for (const len of [5, 10, 50, 1e6]) {
      const [cx, cy] = softCap(len * 0.6, len * 0.8, 10);
      expect(Math.hypot(cx, cy)).toBeLessThanOrEqual(10);
      expect(cx / cy).toBeCloseTo(0.75, 6);
    }
    expect(softCap(0, 0, 10)).toEqual([0, 0]);
  });
});

describe("the spring", () => {
  const R = 100;
  /** Offsets every frame for an anchor that moves by `jump` at t = 0.1 s, then stays. */
  const run = (fps: number, seconds: number, jump = 10) => {
    const s = spring(SOFT.hz);
    const out: { t: number; o: [number, number] }[] = [];
    for (let i = 0; i <= Math.round(seconds * fps); i++) {
      const t = i / fps;
      stepSpring(s, [0, t >= 0.1 ? jump : 0], i ? 1 / fps : 0, R);
      out.push({ t, o: springOffset(s, R) });
    }
    return out;
  };

  it("starts at rest", () => {
    const s = spring(SOFT.hz);
    stepSpring(s, [123, 456], 0, R);
    expect(springOffset(s, R)).toEqual([0, 0]);
  });

  it("lags the torso, overshoots, and settles instead of stopping dead", () => {
    const frames = run(60, 4);
    const ys = frames.map((f) => f.o[1]);
    expect(Math.min(...ys)).toBeLessThan(0); // left behind when the torso rises
    expect(Math.max(...ys)).toBeGreaterThan(0); // and swings past
    expect(Math.abs(ys.at(-1)!)).toBeLessThan(0.05 * Math.max(...ys.map(Math.abs))); // settled by 4 s
  });

  it("never moves the area further than its limit, however hard the torso jumps", () => {
    for (const f of run(60, 2, 1e6)) expect(Math.hypot(...f.o)).toBeLessThanOrEqual(SOFT.limit * R + 1e-9);
  });

  it("moves the same at 30 and 60 fps", () => {
    const a = run(30, 2);
    const b = run(60, 2);
    const peak = Math.max(...b.map((f) => Math.abs(f.o[1])));
    for (const f of a) {
      const g = b.find((x) => Math.abs(x.t - f.t) < 1e-9)!;
      expect(Math.abs(f.o[1] - g.o[1])).toBeLessThan(0.12 * peak);
    }
  });
});

describe("data/soft-motion.json", () => {
  it("never marks Encore, Verina, Youhu, Roccia, Buling or Danjin", () => {
    expect([...data.excluded].sort()).toEqual([...EXCLUDED].sort());
    for (const slug of EXCLUDED) {
      expect(data.marks[slug], slug).toBeUndefined();
      expect(entries.some(([, f]) => f.slug === slug), slug).toBe(false);
      expect(liveFor(slug)?.figures.some((f) => f.soft) ?? false, slug).toBe(false);
    }
  });

  it("never marks a male character or the Male Rover", () => {
    for (const slug of MALE) {
      expect(rigs[slug]?.status, slug).toBe("live"); // the list stays honest
      expect(data.marks[slug], slug).toBeUndefined();
      expect(liveFor(slug)?.figures.some((f) => f.soft) ?? false, slug).toBe(false);
    }
    expect(entries.some(([json]) => json.includes("rover"))).toBe(false);
  });

  it("has one entry per mark, on its character's live rig file (npm run soft after npm run rigs)", () => {
    const slugs = entries.map(([, f]) => f.slug);
    expect(slugs.sort()).toEqual(Object.keys(data.marks).sort());
    for (const [json, f] of entries) {
      const rig = rigs[f.slug];
      expect(rig?.status, f.slug).toBe("live");
      expect(rig.figures!.map((x) => x.json), f.slug).toContain(json);
    }
  });

  it("reaches the pages: a marked character's figure carries its spec", () => {
    const [json, f] = entries[0];
    const fig = liveFor(f.slug)!.figures.find((x) => x.json === json)!;
    expect(fig.soft).toEqual({ anchor: f.anchor, bones: f.bones, centers: f.centers, radius: f.radius, ...(f.hold ? { hold: f.hold } : {}) });
  });
});

type Slot = { attachments: { type: string; name: string; weights?: { bone: number; x: number; y: number; weight: number }[][] }[] };
type Deform = Map<string, ArrayLike<number>>;

/**
 * What soft motion alone moved, per weighted mesh vertex: its setup-pose position and how far it
 * moved (world units). `before` is the deform the rig's own animation wrote.
 */
type M = { a: number; b: number; c: number; d: number; tx: number; ty: number };
function moves(sk: { slots: Slot[] }, pose: { world: M[]; deform?: Deform }, setup: { world: M[] }, before: Deform) {
  const out: { slot: number; x: number; y: number; moved: number }[] = [];
  sk.slots.forEach((slot, si) => {
    for (const att of slot.attachments ?? []) {
      const key = `${si}/${att.name}`;
      const d = pose.deform?.get(key);
      if (!d || att.type !== "mesh" || !att.weights) continue;
      const b = before.get(key);
      let k = 0;
      for (const v of att.weights) {
        let mx = 0;
        let my = 0;
        let x = 0;
        let y = 0;
        for (const w of v) {
          const dx = d[k] - (b ? b[k] : 0);
          const dy = d[k + 1] - (b ? b[k + 1] : 0);
          const m = pose.world[w.bone];
          mx += (m.a * dx + m.c * dy) * w.weight;
          my += (m.b * dx + m.d * dy) * w.weight;
          const s = setup.world[w.bone];
          x += (s.a * w.x + s.c * w.y + s.tx) * w.weight;
          y += (s.b * w.x + s.d * w.y + s.ty) * w.weight;
          k += 2;
        }
        out.push({ slot: si, x, y, moved: Math.hypot(mx, my) });
      }
    }
  });
  return out;
}

describe("on every marked rig", () => {
  for (const [json, spec] of entries) {
    it(`${spec.slug}: moves only the chest, within its limit, and starts and ends at rest`, () => {
      const sk = readSkeletonJson(JSON.parse(fs.readFileSync(`public${json}`, "utf8")), json).skeleton;
      const fig = rigs[spec.slug].figures!.find((f) => f.json === json)!;
      const anim = sk.animations.find((a: { name: string }) => a.name === fig.anim) ?? sk.animations[0];
      const setup = new Pose(sk);
      const soft = createSoftMotion(sk, setup, spec)!;
      expect(soft, "the spec fits its rig").not.toBeNull();
      expect(soft.vertices).toBeGreaterThan(0);
      const pose = new Pose(sk);
      let before: Deform = new Map();
      const frame = (t: number, dt: number) => {
        pose.reset(sk);
        pose.apply(sk, anim, t % anim.duration, 1);
        pose.updateWorld(sk);
        before = new Map([...(pose.deform ?? [])].map(([k, v]) => [k, Array.from(v as ArrayLike<number>)]));
        soft.step(pose, dt);
        soft.apply(pose);
      };
      const hold = new Set(spec.hold ?? []);
      const limit = SOFT.limit * spec.radius + 1e-6;
      const inside = (x: number, y: number) => spec.centers.some(([cx, cy]) => Math.hypot(x - cx, y - cy) < spec.radius);

      // The first frame is the rig's own.
      frame(0, 0);
      expect(Math.max(0, ...moves(sk, pose, setup, before).map((m) => m.moved))).toBe(0);

      // Through two loops: only vertices inside an area move, never a held slot's, never past the limit.
      const dt = 1 / 30;
      let most = 0;
      for (let i = 1; i <= Math.round((anim.duration * 2) / dt); i++) {
        frame(i * dt, dt);
        if (i % 5) continue;
        for (const m of moves(sk, pose, setup, before)) {
          if (m.moved < 1e-6) continue;
          most = Math.max(most, m.moved);
          expect(m.moved).toBeLessThanOrEqual(limit);
          expect(inside(m.x, m.y)).toBe(true);
          expect(hold.has(m.slot)).toBe(false);
        }
      }
      expect(most, "the idle loop moves the chest").toBeGreaterThan(0);

      // With the torso held still, the chest comes to rest.
      for (let i = 0; i < 6 * 30; i++) soft.step(pose, dt);
      pose.deform = new Map(before);
      soft.apply(pose);
      expect(Math.max(0, ...moves(sk, pose, setup, before).map((m) => m.moved))).toBeLessThan(0.02 * limit);
    });
  }
});
