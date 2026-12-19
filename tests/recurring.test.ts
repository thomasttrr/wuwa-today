import { describe, expect, it } from "vitest";
import {
  CYCLE_MS,
  cycleBoundary,
  isRecurringDone,
  parseRecurring,
  parseResetAnchor,
  recurringAstriteLeft,
  stepWeeklyBosses,
  toggleRecurringItem,
  weeklyBossesUsed,
} from "@/lib/recurring";

const CYCLES = { towerResetEnd: "2026-12-07", wastesResetEnd: "2026-12-21" };

describe("recurring resets", () => {
  it("resolves confirmed anchor dates as non-estimated before reset and flags stepped-forward 28d cycles as estimated", () => {
    const beforeTower = Date.parse("2026-12-06T12:00:00Z");
    const b1 = cycleBoundary("tower", CYCLES, beforeTower, 8);
    expect(b1.estimated).toBe(false);
    expect(b1.until).toBe(parseResetAnchor("2026-12-07", 8));

    const afterTower = parseResetAnchor("2026-12-07", 8) + 60_000;
    const b2 = cycleBoundary("tower", CYCLES, afterTower, 8);
    expect(b2.estimated).toBe(true);
    expect(b2.until).toBe(parseResetAnchor("2026-12-07", 8) + CYCLE_MS);
  });

  it("respects server offset differences (NA -5, EU +1, Asia +8) for Monday 04:00 reset", () => {
    // Sunday Dec 6, 2026 22:00 UTC:
    // Asia (+8): Mon Dec 7 06:00 (already past Mon 04:00 -> next reset Mon Dec 14 04:00+08)
    // America (-5): Sun Dec 6 17:00 (before Mon 04:00 -> next reset Mon Dec 7 04:00-05)
    const now = Date.parse("2026-12-06T22:00:00Z");
    const asia = cycleBoundary("weekly-activity", CYCLES, now, 8);
    const na = cycleBoundary("weekly-activity", CYCLES, now, -5);
    expect(asia.estimated).toBe(false);
    expect(na.estimated).toBe(false);
    expect(asia.until).toBe(Date.parse("2026-12-14T04:00:00+08:00"));
    expect(na.until).toBe(Date.parse("2026-12-07T04:00:00-05:00"));
  });

  it("auto-clears ticks once the reset boundary passes", () => {
    const beforeReset = Date.parse("2026-12-06T12:00:00Z");
    const saved = toggleRecurringItem(null, "weekly-activity", CYCLES, beforeReset, 8);
    expect(isRecurringDone(parseRecurring(saved), "weekly-activity", CYCLES, beforeReset, 8)).toBe(true);
    expect(recurringAstriteLeft(parseRecurring(saved), CYCLES, beforeReset, 8)).toBe(1600);

    // After Monday Dec 7 04:00+08 (2026-12-06T20:00:00Z):
    const afterReset = Date.parse("2026-12-06T20:01:00Z");
    expect(isRecurringDone(parseRecurring(saved), "weekly-activity", CYCLES, afterReset, 8)).toBe(false);
    expect(recurringAstriteLeft(parseRecurring(saved), CYCLES, afterReset, 8)).toBe(1760);
  });

  it("preserves completed ticks and weekly boss claims when switching server regions within the same cycle", () => {
    // Sun Dec 6 2026 12:00 UTC: before Monday Dec 7 04:00 on America (-5), Europe (+1), and Asia (+8).
    const now = Date.parse("2026-12-06T12:00:00Z");
    let raw: string | null = null;
    raw = toggleRecurringItem(raw, "weekly-activity", CYCLES, now, -5);
    raw = toggleRecurringItem(raw, "tower", CYCLES, now, -5);
    raw = stepWeeklyBosses(raw, 2, CYCLES, now, -5, false);

    // Switching from NA (-5) to EU (+1) or Asia (+8) keeps every tick intact.
    const state = parseRecurring(raw);
    for (const offset of [-5, 1, 8]) {
      expect(isRecurringDone(state, "weekly-activity", CYCLES, now, offset)).toBe(true);
      expect(isRecurringDone(state, "tower", CYCLES, now, offset)).toBe(true);
      expect(weeklyBossesUsed(state, CYCLES, now, offset)).toBe(2);
    }
  });

  it("steps weekly bosses 0 -> 1 -> 2 -> 3 -> 0 and resets after Monday 04:00", () => {
    const before = Date.parse("2026-12-06T12:00:00Z");
    let raw: string | null = null;
    raw = stepWeeklyBosses(raw, 1, CYCLES, before, 8);
    expect(weeklyBossesUsed(parseRecurring(raw), CYCLES, before, 8)).toBe(1);
    raw = stepWeeklyBosses(raw, 1, CYCLES, before, 8);
    raw = stepWeeklyBosses(raw, 1, CYCLES, before, 8);
    expect(weeklyBossesUsed(parseRecurring(raw), CYCLES, before, 8)).toBe(3);
    expect(isRecurringDone(parseRecurring(raw), "weekly-bosses", CYCLES, before, 8)).toBe(true);

    // After weekly reset:
    const after = Date.parse("2026-12-06T20:05:00Z");
    expect(weeklyBossesUsed(parseRecurring(raw), CYCLES, after, 8)).toBe(0);

    // Wrap on 4th tap:
    raw = stepWeeklyBosses(raw, 1, CYCLES, before, 8);
    expect(weeklyBossesUsed(parseRecurring(raw), CYCLES, before, 8)).toBe(0);
  });

  it("ignores unsafe prototype keys and malformed shapes when parsing storage", () => {
    const poisoned =
      '{"doneKey":{"__proto__":"bad","constructor":"bad","tower":"2026-12-07"},"doneUntil":{"prototype":999,"tower":1234},"bosses":{"key":"2026-12-07","used":2}}';
    const parsed = parseRecurring(poisoned);
    expect(parsed.doneKey).toEqual({ tower: "2026-12-07" });
    expect(parsed.doneUntil).toEqual({ tower: 1234 });
    expect(Object.prototype.hasOwnProperty.call(parsed.doneKey, "__proto__")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(parsed.doneUntil, "prototype")).toBe(false);
    expect(parsed.bosses).toEqual({ key: "2026-12-07", used: 2 });
    expect(parseRecurring("[]")).toEqual({ doneKey: {}, doneUntil: {}, bosses: null });
  });
});
