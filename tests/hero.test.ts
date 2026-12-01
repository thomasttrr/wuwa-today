import { describe, expect, it } from "vitest";
import type { GameCharacter } from "@/lib/data";
import { defaultPick, livePhaseIndex, readPick, serializePick, type HeroPhase } from "@/lib/hero";
import { buildHero, toHeroChar } from "@/lib/hero-data";

const at = (s: string) => Date.parse(s);

describe("buildHero", () => {
  const { phases, cast } = buildHero();

  it("takes the current version's 5-stars in phase and banner order", () => {
    expect(phases.map((p) => p.id)).toEqual(["3.8-phase-1", "3.8-phase-2"]);
    expect(cast.map((c) => c.name)).toEqual(["Lily", "Sigrika", "Qiuyuan", "Xuanling", "Suisui", "Hiyuki"]);
  });

  it("fills each card from the character record and renders", () => {
    expect(cast[0].mates.map((m) => m.slug)).toEqual(["hsin", "suoming"]);
    expect(cast[0].tier).toBe("SS");
    expect(cast[0]).toMatchObject({
      meta: "Spectro, Pistols, new 5★ support",
      pullShort: "If you run Unison or Echo Skill teams, or need a healer",
      isNew: true,
      face: "/images/chars/lily.webp",
    });
    expect(cast[0].art).toMatchObject({ x: -151, y: 50, w: 660, tx: -71, ty: -7, tw: 170 });
    expect(cast[1].meta).toBe("Aero, Gauntlets, 5★ main DPS");
    expect(cast[2].meta).toBe("Aero, Sword, 5★ sub-DPS");
    expect(cast[3]).toMatchObject({
      slug: "yangyang-xuanling",
      meta: "Yangyang: Xuanling, Havoc, Sword",
      color: "#ff7eb3",
      phaseId: "3.8-phase-2",
    });
    expect(cast[4].mates.map((m) => m.slug)).toEqual(["hsin", "electro-rover"]);
  });
});

describe("hero pick", () => {
  const { phases, cast } = buildHero();

  it("defaults to the live phase's first 5-star", () => {
    expect(defaultPick(cast, phases, at("2026-11-30T21:00:00+08:00"))).toBe(0);
    expect(defaultPick(cast, phases, at("2026-12-03T09:58:00+08:00"))).toBe(0);
    expect(defaultPick(cast, phases, at("2026-12-03T10:00:00+08:00"))).toBe(3);
    expect(defaultPick(cast, phases, at("2026-12-04T12:00:00+08:00"))).toBe(3);
  });

  it("remembers a pick only within the phase it was made in", () => {
    const saved = serializePick("Hiyuki", "3.8-phase-1");
    expect(readPick(saved, cast, phases, at("2026-11-30T21:00:00+08:00"))).toBe(5);
    expect(readPick(saved, cast, phases, at("2026-12-04T12:00:00+08:00"))).toBe(3); // older phase: ignored
  });

  it("falls back to the default on anything unreadable", () => {
    const now = at("2026-11-30T21:00:00+08:00");
    expect(readPick("not json", cast, phases, now)).toBe(0);
    expect(readPick('{"name":"Nobody","phase":"3.8-phase-1"}', cast, phases, now)).toBe(0);
    expect(readPick("null", cast, phases, now)).toBe(0);
    expect(readPick("[]", cast, phases, now)).toBe(0);
    expect(readPick(null, cast, phases, now)).toBe(0);
  });
});

describe("livePhaseIndex", () => {
  const phases: HeroPhase[] = [
    { id: "a", label: "Phase 1", startsAt: "2026-11-12T10:00:00+08:00", endsAt: "2026-12-01T04:00:00+08:00" },
    { id: "b", label: "Phase 2", startsAt: "2026-12-03T10:00:00+08:00", endsAt: "2026-12-21T12:00:00+08:00" },
  ];

  it("finds the phase whose window holds now", () => {
    expect(livePhaseIndex(phases, at("2026-11-20T00:00:00+08:00"))).toBe(0);
    expect(livePhaseIndex(phases, at("2026-12-10T00:00:00+08:00"))).toBe(1);
  });

  it("clamps before the first and after the last, and takes the later one in a gap", () => {
    expect(livePhaseIndex(phases, at("2026-10-01T00:00:00+08:00"))).toBe(0);
    expect(livePhaseIndex(phases, at("2027-01-01T00:00:00+08:00"))).toBe(1);
    expect(livePhaseIndex(phases, at("2026-12-02T00:00:00+08:00"))).toBe(1);
  });

  it("returns 0 for no phases", () => {
    expect(livePhaseIndex([], at("2026-12-02T00:00:00+08:00"))).toBe(0);
  });
});

describe("toHeroChar", () => {
  // Review focus 5: missing render, verdict and team
  it("copes with no record and no render", () => {
    const bare = toHeroChar(
      { name: "Test", element: "Aero", rarity: 5, isNew: true, status: "new", weaponType: "Sword" } as GameCharacter,
      "3.8-phase-1",
      undefined,
      null,
    );
    expect(bare).toMatchObject({
      name: "Test",
      slug: "test",
      color: "#4fe3ad",
      art: null,
      pullShort: null,
      tier: null,
      mates: [],
      face: "/images/chars/test.webp",
    });
  });

  it("frames a render with no hero block from its focus point", () => {
    const c = toHeroChar(
      { name: "Test", element: "Aero", rarity: 5, status: "rerun", weaponType: "Sword" } as GameCharacter,
      "3.8-phase-1",
      undefined,
      { src: "/r/t-800.webp", srcSet: "/r/t-800.webp 800w", w: 800, h: 1600, fx: 0.5 },
    );
    expect(c.art).toEqual({ src: "/r/t-800.webp", srcSet: "/r/t-800.webp 800w", x: -115, y: 50, w: 620, tx: -60, ty: 0, tw: 160 });
  });
});
