import { describe, expect, it } from "vitest";
import { DEFAULT_INPUT } from "@/lib/pulls";
import {
  affordOutcome,
  affordTargets,
  estimatedAveragePulls,
  parseAffordPlan,
  projectedIncome,
  serializeAffordPlan,
  type AffordPlan,
} from "@/lib/pull-projection";
import { EMPTY_RECURRING, toggleRecurringItem, parseRecurring } from "@/lib/recurring";
import type { HeroPhase } from "@/lib/hero";

const PHASES: HeroPhase[] = [
  { id: "3.8-phase-1", label: "Phase 1", startsAt: "2026-11-12T10:00:00+08:00", endsAt: "2026-12-03T09:59:00+08:00" },
  { id: "3.8-phase-2", label: "Phase 2", startsAt: "2026-12-03T10:00:00+08:00", endsAt: "2026-12-21T11:59:00+08:00" },
];
const NEXT = { version: "4.0", launchAt: "2026-12-22T10:00:00+08:00" };
const CYCLES = { towerResetEnd: "2026-12-07", wastesResetEnd: "2026-12-21" };
const NOW = Date.parse("2026-12-06T12:00:00+08:00");

const basePlan = (over: Partial<AffordPlan> = {}): AffordPlan => ({
  input: { ...DEFAULT_INPUT, copies: 1, weaponCopies: 0 },
  addEvents: false,
  targetId: "now",
  addRecurring: true,
  lunite: false,
  ...over,
});

describe("pull-projection", () => {
  it("lists Right now, un-ended phases, and announced next launch", () => {
    const targets = affordTargets(PHASES, NEXT, NOW);
    expect(targets.map((t) => t.id)).toEqual(["now", "3.8-phase-2", "next-launch"]);
    expect(targets[1].label).toBe("End of 3.8 Phase 2 (Dec 21)");
    expect(targets[2].label).toBe("4.0 launch (Dec 22)");
  });

  it("round-trips AffordPlan while staying backwards-compatible with legacy saves", () => {
    const legacy = parseAffordPlan('{"astrite":1600,"copies":2,"addEvents":true}');
    expect(legacy).toMatchObject({ targetId: "now", addRecurring: true, lunite: false, addEvents: true });

    const plan = basePlan({ targetId: "3.8-phase-2", lunite: true, addRecurring: true });
    expect(parseAffordPlan(serializeAffordPlan(plan))).toEqual(plan);
  });

  it("projects dailies, Lunite, Weekly Activity, Tower, and Wastes up to a target date and respects already-ticked resets", () => {
    const targets = affordTargets(PHASES, NEXT, NOW);
    const endP2 = targets[1]; // Dec 21 11:59 +08

    // Dec 6 12:00+08 -> Dec 21 11:59+08 crosses 15 daily resets (Dec 7..Dec 21 04:00+08)
    // Crosses 3 weekly resets (Dec 7, Dec 14, Dec 21 04:00+08) + current undone week = 4 x 160 = 640
    // Tower: current undone (800) + Dec 7 reset starts a new cycle (800) = 1600
    // Wastes: current undone (800) + Dec 21 04:00+08 reset starts a new cycle before 11:59+08 (800) = 1600
    const inc = projectedIncome({
      plan: basePlan({ targetId: endP2.id, addRecurring: true, lunite: true }),
      target: endP2,
      quests: [],
      questTicks: new Set(),
      recurring: EMPTY_RECURRING,
      cycles: CYCLES,
      offsetHours: 8,
      now: NOW,
    });
    expect(inc.dailyResets).toBe(15);
    expect(inc.dailies).toBe(15 * 60);
    expect(inc.lunite).toBe(15 * 90);
    expect(inc.weeklyActivity).toBe(4 * 160);
    expect(inc.tower).toBe(2 * 800);
    expect(inc.wastes).toBe(2 * 800);

    // Tick off this week's Weekly Activity and current Tower -> drops by 960
    let raw = toggleRecurringItem(null, "weekly-activity", CYCLES, NOW, 8);
    raw = toggleRecurringItem(raw, "tower", CYCLES, NOW, 8);
    const incAfterTick = projectedIncome({
      plan: basePlan({ targetId: endP2.id, addRecurring: true, lunite: true }),
      target: endP2,
      quests: [],
      questTicks: new Set(),
      recurring: parseRecurring(raw),
      cycles: CYCLES,
      offsetHours: 8,
      now: NOW,
    });
    expect(incAfterTick.total).toBe(inc.total - 160 - 800);
  });

  it("derives about 84 pulls per featured 5-star from Kuro's 1.8% consolidated rate and exposes 50/50 lucky line", () => {
    const p = basePlan();
    expect(estimatedAveragePulls(p)).toBe(84);

    const out = affordOutcome(p, 0, false);
    expect(out.title).toBe("Short by 160 pulls");
    expect(out.luckyLine).toBe("Win every 50/50: 80 pulls at most (short by 80 pulls)");
    expect(out.averageLine).toContain("1.8% consolidated rate");
    expect(out.averageLine).toContain("84 pulls");

    const guaranteed = basePlan({ input: { ...DEFAULT_INPUT, copies: 1, guaranteed: true, weaponCopies: 0 } });
    expect(estimatedAveragePulls(guaranteed)).toBe(56);
    expect(affordOutcome(guaranteed, 0, false).luckyLine).toBeNull();
  });

  it("never invents a weapon consolidated rate when signature weapon is enabled", () => {
    const withWeapon = basePlan({ input: { ...DEFAULT_INPUT, copies: 1, weaponCopies: 1 } });
    // Average stays strictly the Resonator 1.8% rate (~84), not a fabricated weapon average.
    expect(estimatedAveragePulls(withWeapon)).toBe(84);
    const out = affordOutcome(withWeapon, 0, false);
    expect(out.averageLine).toContain("about 84 pulls");
    expect(out.averageLine).toContain("signature weapon up to 80 pulls more, no published average");
  });

  it("labels projected verdicts explicitly as estimated", () => {
    const p = basePlan({ input: { ...DEFAULT_INPUT, copies: 1, guaranteed: true, astrite: 12_800, weaponCopies: 0 } });
    expect(affordOutcome(p, 1600, true).title).toBe("Covered, with 10 pulls to spare (estimated)");
    expect(affordOutcome(p, 0, false).title).toBe("Covered, exactly");
  });
});
