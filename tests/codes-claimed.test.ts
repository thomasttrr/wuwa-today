import { describe, expect, it } from "vitest";
import { normalizeCode, parseClaimedCodes, partitionLiveCodes, toggleClaimedCode } from "@/lib/codes-claimed";

const NOW = Date.parse("2026-12-11T12:00:00Z");

const SAMPLE = [
  { code: "WUTHERINGGIFT", rewards: "50 Astrite", expiresAt: null, addedAt: "2024-05-23" },
  { code: "STREAM2", rewards: "100 Astrite", expiresAt: "2026-12-13T15:59:00+08:00", addedAt: "2026-12-11" },
  { code: "STREAM1", rewards: "100 Astrite", expiresAt: "2026-12-12T15:59:00+08:00", addedAt: "2026-12-11" },
  { code: "EXPIRED", rewards: "100 Astrite", expiresAt: "2026-12-10T15:59:00+08:00", addedAt: "2026-12-09" },
];

describe("codes-claimed", () => {
  it("normalizes and toggles claimed codes round-trip", () => {
    expect(normalizeCode(" wutheringgift ")).toBe("WUTHERINGGIFT");
    const s1 = toggleClaimedCode(null, "wutheringgift");
    expect(parseClaimedCodes(s1).has("WUTHERINGGIFT")).toBe(true);
    const s2 = toggleClaimedCode(s1, "WUTHERINGGIFT");
    expect(parseClaimedCodes(s2).size).toBe(0);
    expect(parseClaimedCodes("not json").size).toBe(0);
  });

  it("drops expired codes and sorts timed codes soonest-expiry-first above no-expiry codes", () => {
    const { unclaimed, claimedLive } = partitionLiveCodes(SAMPLE, new Set(), NOW);
    expect(unclaimed.map((c) => c.code)).toEqual(["STREAM1", "STREAM2", "WUTHERINGGIFT"]);
    expect(claimedLive).toEqual([]);
  });

  it("partitions claimed live codes separately without resurrecting expired ones", () => {
    const claimed = new Set(["WUTHERINGGIFT", "EXPIRED"]);
    const { unclaimed, claimedLive } = partitionLiveCodes(SAMPLE, claimed, NOW);
    expect(unclaimed.map((c) => c.code)).toEqual(["STREAM1", "STREAM2"]);
    expect(claimedLive.map((c) => c.code)).toEqual(["WUTHERINGGIFT"]);
  });
});
