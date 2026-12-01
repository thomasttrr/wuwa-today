import { describe, expect, it } from "vitest";
import reruns from "@/data/reruns.json";
import { backAfter, lastRuns, phaseLabel, phaseNumber, waitingRows, type RerunData, type Run } from "@/lib/reruns";

const data = reruns as RerunData;
const V = data.versions;

// What the page passes in: every 5-star on a banners.json phase, and the
// pick-one pool, by phase number.
const RUNS: Run[] = [
  ...["Hsin", "Iuno", "Chisa"].map((name) => ({ name, phase: 43 })),
  ...["Suoming", "Lynae", "Lucilla"].map((name) => ({ name, phase: 44 })),
  { name: "Lily", phase: 45, element: "Spectro", weapon: "Pistols" },
  ...["Sigrika", "Qiuyuan"].map((name) => ({ name, phase: 45 })),
  ...["Yangyang: Xuanling", "Suisui", "Hiyuki"].map((name) => ({ name, phase: 46 })),
  ...["Camellya", "Roccia", "Phoebe", "Brant"].map((name) => ({ name, phase: 46, pickOne: "3.8" })),
];
const LEAKS = { Aemeath: "4.0 Phase 1", Mornye: "4.0 Phase 1", Qingxiao: "4.0 Phase 2", Denia: "4.0 Phase 2" };

describe("phaseNumber", () => {
  it("counts two phases a version from 1.0 Phase 1", () => {
    expect(phaseNumber("1.0", 1, V)).toBe(1);
    expect(phaseNumber("3.8", 1, V)).toBe(45);
    expect(phaseNumber("3.8", 2, V)).toBe(46);
    expect(phaseNumber("4.0", 1, V)).toBe(47);
  });
  it("is null for a version not in the list", () => {
    expect(phaseNumber("9.9", 1, V)).toBeNull();
  });
});

describe("phaseLabel", () => {
  it("names a phase number", () => {
    expect(phaseLabel(39, V)).toBe("3.5 Phase 1");
    expect(phaseLabel(46, V)).toBe("3.8 Phase 2");
  });
});

describe("backAfter", () => {
  it("is the phases between two runs", () => {
    expect(backAfter(46, 39)).toBe(6);
    expect(backAfter(46, 42)).toBe(3);
    expect(backAfter(46, 45)).toBe(0);
  });
});

describe("lastRuns", () => {
  it("lets a later run beat the file", () => {
    const m = lastRuns(data, RUNS);
    expect(m.get("Sigrika")?.phase).toBe(45);
    expect(m.get("Carlotta")?.phase).toBe(23);
    expect(m.get("Jiyan")).toEqual({ phase: 39, pickOne: "3.5" });
  });
});

describe("waitingRows", () => {
  const rows = waitingRows(data, RUNS, 45, LEAKS);
  it("lists every limited 5-star not on a banner, longest wait first", () => {
    expect(rows).toHaveLength(28);
    expect(rows[0]).toMatchObject({ name: "Carlotta", n: 22, pct: 100 });
    expect(rows[1].name).toBe("Shorekeeper");
  });
  it("says where they last ran", () => {
    expect(rows.find((r) => r.name === "Carlotta")?.sub).toBe("Glacio, Pistols. Last ran in 2.6 Phase 1.");
    expect(rows.find((r) => r.name === "Jiyan")?.sub).toBe("Aero, Broadblade. Last on the 3.5 pick-one banner.");
  });
  it("tags the 4.0 leak", () => {
    expect(rows.find((r) => r.name === "Aemeath")?.leak).toBe("4.0 Phase 1");
    expect(rows.find((r) => r.name === "Zani")?.leak).toBeNull();
  });
  it("leaves out collab characters and whoever is on a banner", () => {
    const names = rows.map((r) => r.name);
    expect(names).not.toContain("Lucy");
    expect(names).not.toContain("Lily");
    expect(names).not.toContain("Yangyang: Xuanling");
    expect(names).not.toContain("Camellya");
  });
  it("keeps every bar visible", () => {
    for (const r of rows) expect(r.pct).toBeGreaterThanOrEqual(4);
  });
  it("adds Phase 1's cast once Phase 2 is current", () => {
    const later = waitingRows(data, RUNS, 46, LEAKS);
    expect(later).toHaveLength(31);
    expect(later.find((r) => r.name === "Lily")).toMatchObject({ n: 1, sub: "Spectro, Pistols. Last ran in 3.8 Phase 1." });
  });
});
