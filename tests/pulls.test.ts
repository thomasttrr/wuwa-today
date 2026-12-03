import { describe, expect, it } from "vitest";
import {
  DEFAULT_INPUT,
  normalizeInput,
  parsePulls,
  planPulls,
  pullsFor,
  RULES,
  serializePulls,
  sequenceLabel,
  refineLabel,
  type PullInput,
} from "@/lib/pulls";

const input = (over: Partial<PullInput>): PullInput => ({ ...DEFAULT_INPUT, ...over });

describe("the published rules", () => {
  it("are the ones Banners' calculator plans on", () => {
    expect(RULES.astritePerPull).toBe(160);
    expect(RULES.resonator).toMatchObject({ hardPity: 80, featuredChance: 0.5, guaranteeAfterLoss: true });
    expect(RULES.weapon).toMatchObject({ hardPity: 80, featuredChance: 1 });
  });
});

describe("pullsFor (Resonator)", () => {
  const b = RULES.resonator;
  it("from zero pity with no guarantee: 160 worst, 80 if the 50/50 is won", () => {
    expect(pullsFor(1, 0, false, b)).toEqual({ worst: 160, lucky: 80 });
  });
  it("a saved guarantee removes the 50/50 for the first copy", () => {
    expect(pullsFor(1, 30, true, b)).toEqual({ worst: 50, lucky: 50 });
  });
  it("each extra copy can cost a lost 50/50 too", () => {
    // first: 80 - 10 = 70, +80 for a loss; two more copies at up to 160 each.
    expect(pullsFor(3, 10, false, b)).toEqual({ worst: 470, lucky: 230 });
    // With the guarantee only the first copy is safe.
    expect(pullsFor(3, 10, true, b)).toEqual({ worst: 390, lucky: 230 });
  });
  it("S6 from scratch is 1,120 pulls at worst", () => {
    expect(pullsFor(7, 0, false, b).worst).toBe(1120);
  });
  it("wants nothing for zero copies", () => {
    expect(pullsFor(0, 50, false, b)).toEqual({ worst: 0, lucky: 0 });
  });
  it("clamps pity to 0…79 instead of returning zero or negative pulls", () => {
    expect(pullsFor(1, 80, true, b).worst).toBe(1);
    expect(pullsFor(1, 500, true, b).worst).toBe(1);
    expect(pullsFor(1, -5, true, b).worst).toBe(80);
  });
  it("has no ceiling for a 50/50 without a guarantee", () => {
    expect(pullsFor(1, 0, false, { hardPity: 80, featuredChance: 0.5, guaranteeAfterLoss: false }).worst).toBe(Infinity);
  });
});

describe("pullsFor (weapon)", () => {
  it("has no 50/50: worst and lucky match, the guarantee flag is ignored", () => {
    expect(pullsFor(2, 20, false, RULES.weapon)).toEqual({ worst: 140, lucky: 140 });
    expect(pullsFor(1, 0, true, RULES.weapon)).toEqual({ worst: 80, lucky: 80 });
  });
});

describe("planPulls", () => {
  it("counts Astrite at 160 a pull plus both kinds of Tide", () => {
    expect(planPulls(input({ astrite: 1000, radiant: 3, forging: 2 })).pullsOwned).toBe(6 + 3 + 2);
  });

  it("exactly enough: a guaranteed copy with nothing to spare", () => {
    const p = planPulls(input({ astrite: 12_800, radiant: 80, copies: 1 }));
    expect(p.worst.resonatorPulls).toBe(160);
    expect(p.worst.astriteNeeded).toBe(12_800);
    expect(p.worst.verdict).toEqual({ kind: "covered", sparePulls: 0, spareAstrite: 0 });
    // Winning the 50/50: the 80 Tides pay for it all and the Astrite is spare.
    expect(p.lucky.verdict).toEqual({ kind: "covered", sparePulls: 80, spareAstrite: 12_800 });
    expect(p.luckyDiffers).toBe(true);
  });

  it("short: says how many pulls and how much Astrite are missing, rounding pulls up", () => {
    const p = planPulls(input({ astrite: 1000, radiant: 10, copies: 1 }));
    // 160 - 10 Tides = 150 pulls of Astrite = 24,000; has 1,000.
    expect(p.worst.verdict).toEqual({ kind: "short", pulls: 144, astrite: 23_000 });
  });

  it("Forging Tides never pay for Resonator pulls (or Radiant for weapons)", () => {
    const res = planPulls(input({ forging: 500, copies: 1, resonatorPity: 79, guaranteed: true }));
    expect(res.worst.verdict).toEqual({ kind: "short", pulls: 1, astrite: 160 });
    const wpn = planPulls(input({ radiant: 500, copies: 0, weaponCopies: 1, weaponPity: 79 }));
    expect(wpn.worst.verdict).toEqual({ kind: "short", pulls: 1, astrite: 160 });
  });

  it("Resonator and weapon share one Astrite pool", () => {
    // Guaranteed Resonator at pity 40: 40 pulls; R1 at pity 0: 80 pulls. 120 pulls = 19,200.
    const p = planPulls(input({ astrite: 19_200, copies: 1, resonatorPity: 40, guaranteed: true, weaponCopies: 1 }));
    expect(p.worst).toMatchObject({ resonatorPulls: 40, weaponPulls: 80, astriteNeeded: 19_200 });
    expect(p.worst.verdict.kind).toBe("covered");
    expect(planPulls(input({ astrite: 19_199, copies: 1, resonatorPity: 40, guaranteed: true, weaponCopies: 1 })).worst.verdict).toEqual({
      kind: "short",
      pulls: 1,
      astrite: 1,
    });
  });

  it("counts leftover Tides as spare pulls", () => {
    const p = planPulls(input({ radiant: 100, forging: 5, copies: 1, resonatorPity: 0, guaranteed: true }));
    expect(p.worst.verdict).toEqual({ kind: "covered", sparePulls: 20 + 5, spareAstrite: 0 });
  });

  it("says there's nothing to plan when no copies are wanted", () => {
    const p = planPulls(input({ astrite: 5000, copies: 0, weaponCopies: 0 }));
    expect(p.worst.verdict).toEqual({ kind: "nothing" });
    expect(p.luckyDiffers).toBe(false);
  });

  it("doesn't offer a 'lucky' line when there's no 50/50 left", () => {
    expect(planPulls(input({ copies: 1, guaranteed: true, weaponCopies: 2 })).luckyDiffers).toBe(false);
  });
});

describe("normalizeInput / storage", () => {
  it("clamps and floors numbers, and reads numeric strings from form fields", () => {
    expect(normalizeInput({ astrite: "12800", radiant: -4, forging: 2.9, resonatorPity: 99, copies: 12, weaponCopies: 9, weaponPity: "abc" })).toEqual({
      ...DEFAULT_INPUT,
      astrite: 12_800,
      radiant: 0,
      forging: 2,
      resonatorPity: 79,
      copies: 7,
      weaponCopies: 5,
      weaponPity: 0,
    });
  });
  it("falls back to defaults for missing, empty or wrong-typed fields", () => {
    expect(normalizeInput(null)).toEqual(DEFAULT_INPUT);
    expect(normalizeInput("lily")).toEqual(DEFAULT_INPUT);
    expect(normalizeInput({ astrite: "", guaranteed: "yes", copies: null })).toEqual(DEFAULT_INPUT);
    expect(normalizeInput({ astrite: Infinity })).toEqual(DEFAULT_INPUT);
  });
  it("round-trips through storage", () => {
    const v = input({ astrite: 4321, radiant: 7, guaranteed: true, copies: 3, weaponCopies: 1, weaponPity: 12 });
    expect(parsePulls(serializePulls(v))).toEqual(v);
  });
  it("reads anything unreadable as the defaults, not a crash", () => {
    expect(parsePulls(null)).toEqual(DEFAULT_INPUT);
    expect(parsePulls("")).toEqual(DEFAULT_INPUT);
    expect(parsePulls("{oops")).toEqual(DEFAULT_INPUT);
    expect(parsePulls("[1,2]")).toEqual(DEFAULT_INPUT);
  });
});

describe("labels", () => {
  it("names copies as sequences and refinements", () => {
    expect(sequenceLabel(1)).toBe("S0");
    expect(sequenceLabel(7)).toBe("S6");
    expect(refineLabel(1)).toBe("R1");
    expect(refineLabel(5)).toBe("R5");
  });
});
