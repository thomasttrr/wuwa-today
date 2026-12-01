import { describe, expect, it } from "vitest";
import { LEAK_TAG_COLORS, LEAK_TAG_STRENGTH } from "@/lib/leak-tags";
import { NEWS_TAGS } from "@/lib/news";
import { V4_PHASES, V4_WEAPONS, v4LeakFor } from "@/lib/v4-banners";

describe("v4LeakFor", () => {
  it("names the leaked 4.0 phase for a rerun", () => {
    expect(v4LeakFor("Aemeath")).toBe("4.0 Phase 1");
    expect(v4LeakFor("Mornye")).toBe("4.0 Phase 1");
    expect(v4LeakFor("Qingxiao")).toBe("4.0 Phase 2");
    expect(v4LeakFor("Denia")).toBe("4.0 Phase 2");
  });
  it("is null for anyone not in the leak, and for the new characters", () => {
    expect(v4LeakFor("Lily")).toBeNull();
    expect(v4LeakFor("Anna")).toBeNull();
  });
});

describe("the 4.0 lineup", () => {
  it("grades every phase and the weapons with a known tag", () => {
    for (const p of V4_PHASES) expect(LEAK_TAG_STRENGTH[p.tag]).toBeGreaterThan(0);
    expect(LEAK_TAG_STRENGTH[V4_WEAPONS.tag]).toBeGreaterThan(0);
  });
  it("keeps the Leaks page's scale", () => {
    expect(LEAK_TAG_STRENGTH["Repeated leak"]).toBe(4);
    expect(LEAK_TAG_STRENGTH.Datamined).toBe(5);
    expect(LEAK_TAG_COLORS.Speculation).toBe("#c07a82");
  });
  it("gives News the same strengths", () => {
    for (const [tag, n] of Object.entries(LEAK_TAG_STRENGTH)) expect(NEWS_TAGS[tag as keyof typeof NEWS_TAGS].bars).toBe(n);
  });
  it("has three 5-stars a phase, one of them new", () => {
    for (const p of V4_PHASES) {
      expect(p.five).toHaveLength(3);
      expect(p.five.filter((c) => c.isNew)).toHaveLength(1);
    }
  });
});
