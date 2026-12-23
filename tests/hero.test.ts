import { describe, expect, it } from "vitest";
import type { GameCharacter } from "@/lib/data";
import { defaultPick, heroStatus, heroWhen, livePhaseIndex, heroArtSizes, longSpan, readPick, serializePick, staleHeroScript, stripLabel, swipeStep, tiltOffset, wrapIndex, type HeroPhase } from "@/lib/hero";
import { buildHero, tileArtFor, toHeroChar } from "@/lib/hero-data";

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
      color: "#ec73a0",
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
    const saved = serializePick("Sigrika", "3.8-phase-1");
    expect(readPick(saved, cast, phases, at("2026-11-30T21:00:00+08:00"))).toBe(1);
    expect(readPick(saved, cast, phases, at("2026-12-04T12:00:00+08:00"))).toBe(3); // older phase: ignored
  });

  it("never opens on a character off the live banner, even one tapped this phase", () => {
    const now = at("2026-12-09T12:00:00+08:00");
    expect(readPick(serializePick("Lily", "3.8-phase-2"), cast, phases, now)).toBe(3); // ended
    expect(readPick(serializePick("Hiyuki", "3.8-phase-2"), cast, phases, now)).toBe(5); // on now
    const early = at("2026-11-30T21:00:00+08:00");
    expect(readPick(serializePick("Hiyuki", "3.8-phase-1"), cast, phases, early)).toBe(0); // not yet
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

describe("tileArtFor", () => {
  it("uses a render only with a tuned hero frame, else the square portrait", () => {
    expect(tileArtFor("Lily").art?.src).toContain("lily");
    // The 4.0 banner cast carry tuned tile frames, so their faces centre.
    expect(tileArtFor("Aemeath").art).toMatchObject({ tx: -26, ty: -8, tw: 190 });
    expect(tileArtFor("Anna").art).toMatchObject({ tx: -45, ty: -36, tw: 140 });
    expect(tileArtFor("Lucielle").art).toMatchObject({ tx: -24, ty: -20, tw: 130 });
    expect(tileArtFor("Brant")).toEqual({ art: null, face: "/images/chars/brant.webp" });
  });
  it("gives nothing for a name the site has no art for", () => {
    expect(tileArtFor("Nobody Real")).toEqual({ art: null, face: null });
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
      () => true,
    );
    expect(bare).toMatchObject({
      name: "Test",
      slug: "test",
      color: "#47d0a3",
      art: null,
      pullShort: null,
      tier: null,
      mates: [],
      face: "/images/chars/test.webp",
    });
  });

  it("has no face when the face file doesn't exist", () => {
    const c = toHeroChar(
      { name: "Nobody", element: "Aero", rarity: 5, status: "new", weaponType: "Sword" } as GameCharacter,
      "3.8-phase-1",
      undefined,
      null,
      () => false,
    );
    expect(c.face).toBeNull();
  });

  it("frames a render with no hero block from its focus point", () => {
    const c = toHeroChar(
      { name: "Test", element: "Aero", rarity: 5, status: "rerun", weaponType: "Sword" } as GameCharacter,
      "3.8-phase-1",
      undefined,
      { src: "/r/t-800.webp", srcSet: "/r/t-800.webp 800w", thumbSrcSet: "/r/t-800.webp 800w", w: 800, h: 1600, fx: 0.5 },
    );
    // The tile centres on the focus point: tx puts fx at 25px, ty puts the
    // default fy (0.18 of the 320px-tall tile render) at 23px.
    expect(c.art).toEqual({ src: "/r/t-800.webp", srcSet: "/r/t-800.webp 800w", tileSrcSet: "/r/t-800.webp 800w", fx: 0.5, aspect: 0.5, x: -115, y: 50, w: 620, tx: -55, ty: -35, tw: 160, live: null });
  });
});

describe("hero clock copy", () => {
  const p1: HeroPhase = { id: "a", label: "Phase 1", startsAt: "2026-11-12T09:41:00+08:00", endsAt: "2026-12-03T09:59:00+08:00" };
  const p2: HeroPhase = { id: "b", label: "Phase 2", startsAt: "2026-12-03T10:00:00+08:00", endsAt: "2026-12-21T11:59:00+08:00" };

  it("counts down in days, hours, minutes and seconds", () => {
    expect(longSpan(((12 * 24 + 4) * 60 + 3) * 60_000 + 22_000)).toBe("12d 04h 03m 22s");
    expect(longSpan((4 * 60 + 3) * 60_000 + 2_000)).toBe("04h 03m 02s");
    expect(longSpan(0)).toBe("Now");
    expect(longSpan(-5)).toBe("Now");
  });

  it("names a moment in server time with its weekday", () => {
    expect(heroWhen("2026-12-03T10:00:00+08:00")).toBe("Thu Dec 3, 10:00");
    expect(heroWhen("2026-12-03T01:59:00Z")).toBe("Thu Dec 3, 09:59");
  });

  it("says where each phase stands", () => {
    const now = at("2026-11-30T21:00:00+08:00");
    expect(heroStatus(p1, now)).toEqual({
      state: "live",
      tag: "On the banner now",
      timerLabel: "Banner ends in",
      when: "Thu Dec 3, 09:59",
      target: at(p1.endsAt),
      pct: 88,
    });
    expect(heroStatus(p2, now)).toEqual({
      state: "next",
      tag: "Arrives Thu Dec 3, 10:00",
      timerLabel: "Arrives in",
      when: "Thu Dec 3, 10:00",
      target: at(p2.startsAt),
      pct: 0,
    });
    expect(heroStatus(p1, at("2026-12-04T00:00:00+08:00"))).toMatchObject({ state: "past", tag: "Banner ended", target: null, pct: 100 });
  });

  it("labels each group in the strip", () => {
    const now = at("2026-11-30T21:00:00+08:00");
    expect(stripLabel(p1, now)).toBe("On the banner");
    expect(stripLabel(p2, now)).toBe("From Thu Dec 3");
    expect(stripLabel(p1, at("2026-12-04T00:00:00+08:00"))).toBe("Ended");
  });
});

describe("hero gestures", () => {
  it("swaps on a long drag or a quick flick, and not on a nudge", () => {
    expect(swipeStep(-61, 0)).toBe(1);
    expect(swipeStep(61, 0)).toBe(-1);
    expect(swipeStep(-30, 0.5)).toBe(1);
    expect(swipeStep(30, -0.5)).toBe(-1);
    expect(swipeStep(-30, 0.2)).toBe(0);
    expect(swipeStep(-20, 2)).toBe(0);
  });

  it("wraps around both ends", () => {
    expect(wrapIndex(6, 6)).toBe(0);
    expect(wrapIndex(-1, 6)).toBe(5);
    expect(wrapIndex(2, 6)).toBe(2);
  });

  it("turns phone tilt into a parallax offset between -1 and 1", () => {
    expect(tiltOffset(50, 0)).toEqual({ x: 0, y: 0 });
    expect(tiltOffset(61, 11)).toEqual({ x: 0.5, y: 0.5 });
    expect(tiltOffset(0, -90)).toEqual({ x: -1, y: -1 });
  });
});

describe("heroArtSizes", () => {
  it("sizes a render by its design width, capped at the 480px column", () => {
    expect(heroArtSizes(390)).toBe("(min-width: 1024px) calc(390 * (100vh - 64px) / 736), (min-width: 480px) 480px, 100vw");
    expect(heroArtSizes(620)).toBe("(min-width: 1024px) calc(620 * (100vh - 64px) / 736), (min-width: 480px) 763px, 159vw");
  });

  it("scales with the window's height on the desktop split", () => {
    // From 1024px the hero is a sticky half: 736 design units fill the
    // height under the 64px bar.
    expect(heroArtSizes(390).startsWith("(min-width: 1024px) calc(390 * (100vh - 64px) / 736), ")).toBe(true);
  });
});

describe("staleHeroScript", () => {
  const phases: HeroPhase[] = [
    { id: "p1", label: "Phase 1", startsAt: "2026-11-12T10:00:00+08:00", endsAt: "2026-12-03T09:59:00+08:00" },
    { id: "p2", label: "Phase 2", startsAt: "2026-12-03T10:00:00+08:00", endsAt: "2026-12-22T09:59:00+08:00" },
  ];
  // Runs the inline script against a fake <html> and clock.
  const run = (script: string, now: number) => {
    const attrs: Record<string, string> = {};
    const doc = { documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) } };
    new Function("document", "Date", script)(doc, { now: () => now });
    return attrs;
  };

  it("marks the page stale when a phase ended after the build", () => {
    const script = staleHeroScript(phases, at("2026-12-01T12:00:00+08:00"));
    expect(run(script, at("2026-12-03T10:30:00+08:00"))).toEqual({ "data-hero-stale": "" });
  });

  it("leaves a fresh build alone", () => {
    const script = staleHeroScript(phases, at("2026-12-01T12:00:00+08:00"));
    expect(run(script, at("2026-12-02T12:00:00+08:00"))).toEqual({});
  });

  it("leaves the last phase alone after it ends, as livePhaseIndex does", () => {
    const script = staleHeroScript(phases, at("2026-12-10T12:00:00+08:00"));
    expect(run(script, at("2026-12-25T12:00:00+08:00"))).toEqual({});
  });

  it("does nothing with no phases", () => {
    expect(run(staleHeroScript([], 0), 1)).toEqual({});
  });
});
