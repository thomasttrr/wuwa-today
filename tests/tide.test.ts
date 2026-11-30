import { describe, expect, it } from "vitest";
import { contours, hashSeed, inside } from "@/lib/contours";
import { buildVersionScale, serverMidnights } from "@/lib/version-scale";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { characters } from "@/lib/characters";
import { FEATURE_OK, LOOKBOOK_PICKS, lookbook, outfitPrice } from "@/lib/lookbook";
import type { Banner } from "@/lib/data";

describe("contours", () => {
  it("are deterministic per seed and differ between seeds", () => {
    expect(contours("lily")).toEqual(contours("lily"));
    expect(contours("lily")[3].d).not.toBe(contours("changli")[3].d);
    expect(hashSeed("lily")).toBe(hashSeed("lily"));
  });

  it("are closed paths with finite numbers and every fifth line marked", () => {
    const c = contours("jinhsi", { lines: 12 });
    expect(c).toHaveLength(12);
    for (const line of c) {
      expect(line.d.startsWith("M")).toBe(true);
      expect(line.d.endsWith("Z")).toBe(true);
      expect(line.d).not.toMatch(/NaN|Infinity/);
    }
    expect(c.map((l) => l.index)).toEqual([false, false, false, false, true, false, false, false, false, true, false, false]);
  });

  it("never cross: every line sits inside the next, for every Resonator", () => {
    for (const { slug } of characters) {
      const c = contours(slug);
      for (let i = 0; i < c.length - 1; i++) {
        const outside = c[i].pts.filter((p) => !inside(p, c[i + 1].pts));
        expect(outside, `${slug} line ${i}`).toHaveLength(0);
      }
    }
  });
});

const banner = (over: Partial<Banner>): Banner =>
  ({ id: "x", version: "3.8", phase: "Phase 1", startsAt: "", endsAt: "", characters: [], weapons: [], ...over }) as Banner;

describe("version scale", () => {
  const list = [
    banner({ id: "p1", phase: "Phase 1", startsAt: "2026-11-12T09:41:00+08:00", endsAt: "2026-12-03T09:59:00+08:00" }),
    banner({ id: "p1w", phase: "Phase 1", startsAt: "2026-11-12T09:41:00+08:00", endsAt: "2026-12-03T09:59:00+08:00" }),
    banner({ id: "p2", phase: "Phase 2", startsAt: "2026-12-03T04:00:00+08:00", endsAt: "2026-12-21T11:59:00+08:00" }),
    banner({ id: "old", version: "3.7", phase: "Phase 2", startsAt: "2026-10-22T10:00:00+08:00", endsAt: "2026-11-11T11:59:00+08:00" }),
  ];

  it("cuts the version into server days", () => {
    const m = serverMidnights(Date.parse("2026-11-12T09:41:00+08:00"), Date.parse("2026-11-14T01:00:00+08:00"));
    expect(m.map((t) => new Date(t).toISOString())).toEqual(["2026-11-12T16:00:00.000Z", "2026-11-13T16:00:00.000Z"]);
  });

  it("spans first start to last end, one segment per day, alternating", () => {
    const s = buildVersionScale(list, "3.8", "Lilies in a Dying Dream", null)!;
    expect(s.start).toBe("2026-11-12T09:41:00+08:00");
    expect(s.end).toBe("2026-12-21T11:59:00+08:00");
    expect(s.days).toBe(39);
    // Nov 12 (partial) … Dec 21 (partial): 40 segments.
    expect(s.segments).toHaveLength(40);
    expect(s.segments[0].from).toBe(0);
    expect(s.segments.at(-1)!.to).toBe(1);
    for (let i = 1; i < s.segments.length; i++) {
      expect(s.segments[i].from).toBeCloseTo(s.segments[i - 1].to, 10);
      expect(s.segments[i].filled).toBe(!s.segments[i - 1].filled);
    }
    // Nov 16, 23, 30 and Dec 7, 14, 21 are Mondays.
    expect(s.segments.filter((x) => x.monday)).toHaveLength(6);
  });

  it("lists each phase once, at its start", () => {
    const s = buildVersionScale(list, "3.8", null, null)!;
    expect(s.phases.map((p) => [p.label, p.id])).toEqual([
      ["Phase 1", "p1"],
      ["Phase 2", "p2"],
    ]);
    expect(s.phases[0].at).toBe(0);
    expect(s.phases[1].at).toBeGreaterThan(0.5);
  });

  it("keeps the next version only when it is a different one", () => {
    const next = { version: "4.0", revealAt: "2026-11-06T19:00:00+08:00", revealLabel: "Nov 6", launchAt: "2026-12-22T00:00:00+08:00", launchLabel: "Dec 22, 2026" };
    expect(buildVersionScale(list, "3.8", null, next)!.next).toEqual({ version: "4.0", launchAt: next.launchAt, launchLabel: next.launchLabel });
    expect(buildVersionScale(list, "3.8", null, { ...next, version: "3.8" })!.next).toBeNull();
    expect(buildVersionScale(list, "9.9", null, null)).toBeNull();
  });
});

describe("lookbook", () => {
  it("features every pick: official art of an allowed Resonator, on disk", () => {
    const items = lookbook();
    expect(items.map((i) => i.id)).toEqual(LOOKBOOK_PICKS.map((p) => p.id));
    for (const i of items) {
      expect(FEATURE_OK.has(i.slug), i.id).toBe(true);
      expect(existsSync(join("public", i.image)), i.image).toBe(true);
      expect(i.alt.length, i.id).toBeGreaterThan(10);
    }
  });

  it("keeps every crop centred on the art and zoomed in, never out", () => {
    for (const p of LOOKBOOK_PICKS) {
      for (const v of [p.fx, p.fy]) expect(v >= 0 && v <= 1, p.id).toBe(true);
      expect(p.z >= 1 && p.z <= 2.5, p.id).toBe(true);
    }
  });

  it("only allows Resonators that exist", () => {
    const slugs = new Set(characters.map((c) => c.slug));
    for (const s of FEATURE_OK) expect(slugs.has(s), s).toBe(true);
  });

  it("reads the store price, or says nothing", () => {
    expect(outfitPrice("Outfit Store (permanent) — 2,480 Lunite; 1,980 during Version 3.8")).toBe("2,480 Lunite");
    expect(outfitPrice("Free with the Version 3.0 login event")).toBe("Free");
    expect(outfitPrice("Old Man and the Whale event (wiki)")).toBeNull();
  });
});
