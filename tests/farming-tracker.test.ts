import { describe, expect, it } from "vitest";
import {
  farmingItemKey,
  MAX_PINNED,
  parseFarming,
  setWeeklyHave,
  toggleFarmItem,
  togglePinned,
  weeklyBossNeed,
  weeklyBossRemaining,
} from "@/lib/farming-tracker";
import { buildFarmingIndex } from "@/lib/farming-index";

describe("farming-tracker", () => {
  it("matches Weekly boss rows (with or without comma) and never matches World boss rows", () => {
    expect(weeklyBossNeed("Weekly boss, Hecate", "26")).toBe(26);
    expect(weeklyBossNeed("Weekly boss Sigillum, Gate of the Lost Star, Tidelost Forest", "26")).toBe(26);
    expect(weeklyBossNeed("Weekly boss Fleurdelys, Avinoleum", "26")).toBe(26);
    expect(weeklyBossNeed("World boss, Sentry Construct", "46")).toBeNull();
    expect(weeklyBossNeed("World boss Nightmare: Hecate", "46")).toBeNull();
    expect(weeklyBossNeed("Weekly boss, Hecate", "4 / 12 / 12 / 4")).toBeNull();
  });

  it("pins up to MAX_PINNED characters and cycles out the oldest on a 4th pin", () => {
    let raw: string | null = null;
    raw = togglePinned(raw, "a");
    raw = togglePinned(raw, "b");
    raw = togglePinned(raw, "c");
    expect(parseFarming(raw).pinned).toEqual(["a", "b", "c"]);
    raw = togglePinned(raw, "d");
    expect(parseFarming(raw).pinned).toHaveLength(MAX_PINNED);
    expect(parseFarming(raw).pinned).toEqual(["b", "c", "d"]);
    raw = togglePinned(raw, "c");
    expect(parseFarming(raw).pinned).toEqual(["b", "d"]);
  });

  it("toggles material keys and auto-marks weekly boss done at need", () => {
    const key = farmingItemKey("Forte", "Skyward Glazed Heart");
    let raw = toggleFarmItem(null, "lily", "Ascension:Boss Drop");
    expect(parseFarming(raw).done.lily).toEqual(["Ascension:Boss Drop"]);

    raw = setWeeklyHave(raw, "lily", 12, 26, key);
    expect(parseFarming(raw).weeklyHave.lily).toBe(12);
    expect(parseFarming(raw).done.lily).not.toContain(key);

    raw = setWeeklyHave(raw, "lily", 30, 26, key);
    expect(parseFarming(raw).weeklyHave.lily).toBe(26);
    expect(parseFarming(raw).done.lily).toContain(key);

    raw = setWeeklyHave(raw, "lily", 25, 26, key);
    expect(parseFarming(raw).done.lily).not.toContain(key);
  });

  it("estimates remaining weekly boss claims with explicit estimated wording", () => {
    const r = weeklyBossRemaining(10, 26, 2);
    expect(r.remaining).toBe(16);
    expect(r.claimsNeeded).toBe(6);
    expect(r.weeksNeeded).toBe(2);
    expect(r.label).toContain("estimated");

    const done = weeklyBossRemaining(26, 26, 3);
    expect(done.remaining).toBe(0);
    expect(done.weeksNeeded).toBe(0);
  });

  it("builds a non-empty static farming index with weekly boss detection on real characters and none on World boss rows", () => {
    const index = buildFarmingIndex();
    expect(index.length).toBeGreaterThan(20);
    for (const c of index) {
      const keys = new Set(c.items.map((i) => i.key));
      expect(keys.size).toBe(c.items.length);
      for (const item of c.items) {
        if (/^World boss/i.test(item.where)) expect(item.weeklyMax).toBeNull();
      }
    }
    const lily = index.find((c) => c.slug === "lily");
    expect(lily?.items.some((i) => i.weeklyMax === 26)).toBe(true);
    const chisa = index.find((c) => c.slug === "chisa");
    expect(chisa?.items.some((i) => i.weeklyMax === 26)).toBe(true);
  });

  it("ignores unsafe prototype keys and malformed shapes when parsing storage", () => {
    const poisoned = '{"pinned":["lily"],"done":{"__proto__":["x"],"constructor":["y"],"lily":["ok"]},"weeklyHave":{"prototype":5,"lily":3}}';
    const parsed = parseFarming(poisoned);
    expect(parsed.done).toEqual({ lily: ["ok"] });
    expect(parsed.weeklyHave).toEqual({ lily: 3 });
    expect(Object.prototype.hasOwnProperty.call(parsed.done, "__proto__")).toBe(false);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(parseFarming("[]")).toEqual({ pinned: [], done: {}, weeklyHave: {} });
  });
});
