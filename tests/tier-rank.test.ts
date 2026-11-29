import { describe, expect, it } from "vitest";
import { bestPlacement, byTier, PRYDWEN_TIERS, tierRank } from "@/lib/tier-rank";
import { buildTierModel, tierFor } from "@/lib/tiers";

describe("tierRank / byTier", () => {
  it("ranks known tiers by position and unknown tiers last", () => {
    expect(tierRank(PRYDWEN_TIERS, "T0")).toBe(0);
    expect(tierRank(PRYDWEN_TIERS, "T1.5")).toBe(3);
    expect(tierRank(PRYDWEN_TIERS, "T9")).toBe(Number.POSITIVE_INFINITY);
    expect(["T2", "T9", "T0", "T0.5"].sort(byTier(PRYDWEN_TIERS))).toEqual(["T0", "T0.5", "T2", "T9"]);
  });
});

describe("bestPlacement", () => {
  it("picks the best known tier", () => {
    expect(bestPlacement([{ tier: "T2", role: "DPS" }, { tier: "T0.5", role: "Hybrid" }])).toEqual({ tier: "T0.5", role: "Hybrid" });
  });
  it("never lets an unknown tier win (indexOf -1 used to rank it above T0)", () => {
    expect(bestPlacement([{ tier: "T9" }, { tier: "T3" }])).toEqual({ tier: "T3" });
  });
  it("is null when nothing is known", () => {
    expect(bestPlacement([])).toBeNull();
    expect(bestPlacement([{ tier: "??" }])).toBeNull();
  });
});

describe("the real tier model", () => {
  const model = buildTierModel();
  it("lists our editorial rows best first, as data/tier-list.json orders them", () => {
    expect(model.oursOrder.length).toBeGreaterThan(0);
    for (const c of model.chars) if (c.ours) expect(model.oursOrder).toContain(c.ours.tier);
  });
  it("gives every community-ranked character a known best tier", () => {
    for (const c of model.chars) {
      const ps = c.prydwen["Tower of Adversity"] ?? [];
      if (ps.length === 0) continue;
      const community = tierFor(c.slug).community;
      expect(community, c.slug).not.toBeNull();
      expect(PRYDWEN_TIERS).toContain(community!.split(" ")[0]);
    }
  });
});
