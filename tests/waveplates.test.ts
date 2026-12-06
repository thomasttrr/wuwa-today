import { describe, expect, it } from "vitest";
import {
  MAX_WAVEPLATES,
  parseWaveplates,
  REGEN_MS,
  serializeWaveplates,
  spendWaveplates,
  waveplateState,
} from "@/lib/waveplates";

describe("waveplates", () => {
  it("regenerates +1 per 6 minutes and reaches 240 from 0 in exactly 24 hours", () => {
    const t0 = Date.parse("2026-12-06T12:00:00Z");
    const saved = { base: 0, savedAt: t0 };

    expect(waveplateState(saved, t0)).toMatchObject({ current: 0, msToCap: 24 * 3_600_000, capped: false });
    expect(waveplateState(saved, t0 + 10 * REGEN_MS)).toMatchObject({ current: 10, capped: false });
    expect(waveplateState(saved, t0 + 24 * 3_600_000)).toMatchObject({ current: MAX_WAVEPLATES, msToCap: 0, capped: true });
    expect(waveplateState(saved, t0 + 48 * 3_600_000)).toMatchObject({ current: MAX_WAVEPLATES, msToCap: 0, capped: true });
  });

  it("spends Waveplates while preserving fractional regen progress when uncapped", () => {
    const t0 = Date.parse("2026-12-06T12:00:00Z");
    const saved = { base: 100, savedAt: t0 };
    // 3 minutes past t0 -> still 100, with 3 minutes toward the next point
    const afterSpend = spendWaveplates(saved, 40, t0 + 3 * 60_000);
    expect(afterSpend.base).toBe(60);
    // 3 more minutes later -> hits 61!
    expect(waveplateState(afterSpend, t0 + 6 * 60_000).current).toBe(61);
  });

  it("round-trips and clamps stored JSON safely", () => {
    const raw = serializeWaveplates({ base: 999, savedAt: 1_700_000_000_000 });
    expect(parseWaveplates(raw)).toEqual({ base: 240, savedAt: 1_700_000_000_000 });
    expect(parseWaveplates("bad json")).toBeNull();
    expect(parseWaveplates(null)).toBeNull();
  });
});
