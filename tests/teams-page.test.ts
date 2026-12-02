import { describe, expect, it } from "vitest";
import { buildTeamsModel } from "../lib/teams";
import { formatServerWeekday } from "../lib/dates";
import { modeForHash, modeTabs } from "../lib/teams-page";

const m = buildTeamsModel();

describe("modeTabs", () => {
  it("names the four modes with their counts and resets", () => {
    expect(modeTabs(m).map((t) => t.id)).toEqual(["best", "tower", "wastes", "budget"]);
    expect(modeTabs(m)[0].line).toBe(`${m.general.length} teams`);
    expect(modeTabs(m)[1].line).toBe(`Resets ${formatServerWeekday(m.tower.nextReset)}`);
    expect(modeTabs(m)[2].line).toBe(`Resets ${formatServerWeekday(m.wastes.nextReset)}`);
    expect(modeTabs(m)[3].line).toBe(`${m.budget.length} free to build`);
  });

  it("reads Mon Dec 7 for the Dec 7 tower reset", () => {
    expect(modeTabs({ ...m, tower: { ...m.tower, nextReset: "2026-12-07T04:00:00-05:00" } })[1].line).toBe("Resets Mon Dec 7");
  });

  it("says 1 team, not 1 teams", () => {
    expect(modeTabs({ ...m, general: m.general.slice(0, 1) })[0].line).toBe("1 team");
  });
});

describe("modeForHash", () => {
  it("opens the right mode from today's anchors and team links", () => {
    expect(modeForHash("best", m)).toBe("best");
    expect(modeForHash("variants", m)).toBe("best");
    expect(modeForHash("tower", m)).toBe("tower");
    expect(modeForHash("wastes", m)).toBe("wastes");
    expect(modeForHash("budget", m)).toBe("budget");
    expect(modeForHash(`team-${m.general[0].id}`, m)).toBe("best");
    expect(modeForHash(`team-${m.tower.towers[0].teams[0].id}`, m)).toBe("tower");
    expect(modeForHash(`team-${m.wastes.halves[0].teams[0].id}`, m)).toBe("wastes");
    expect(modeForHash(`team-${m.budget[0].id}`, m)).toBe("budget");
    expect(modeForHash("index", m)).toBeNull();
    expect(modeForHash("team-nope", m)).toBeNull();
    expect(modeForHash("", m)).toBeNull();
  });
});
