import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { parseRoster, ROSTER_KEY, serializeRoster, toggled } from "@/lib/roster";

describe("the roster's storage", () => {
  it("keeps its key, so rosters saved before the new look still load", () => {
    expect(ROSTER_KEY).toBe("wuwa-today:roster");
  });
  it("is still what Teams reads", () => {
    expect(readFileSync("components/TeamsExplorer.tsx", "utf8")).toMatch(/useRoster\(\)/);
  });
});

describe("parseRoster", () => {
  it("reads a stored array of slugs", () => {
    expect([...parseRoster('["lily","hsin"]')]).toEqual(["lily", "hsin"]);
  });
  it("is empty for nothing stored", () => {
    expect(parseRoster(null).size).toBe(0);
    expect(parseRoster("").size).toBe(0);
  });
  it("is empty (not a crash, not a set of letters) for values that aren't an array", () => {
    expect(parseRoster("{oops").size).toBe(0);
    expect(parseRoster('"lily"').size).toBe(0);
    expect(parseRoster('{"0":"lily"}').size).toBe(0);
    expect(parseRoster("null").size).toBe(0);
  });
  it("keeps only non-empty strings", () => {
    expect([...parseRoster('["lily", 3, null, "", {"a":1}, "zani"]')]).toEqual(["lily", "zani"]);
  });
});

describe("serializeRoster / toggled", () => {
  it("round-trips, sorted for a stable stored value", () => {
    const s = serializeRoster(new Set(["zani", "lily"]));
    expect(s).toBe('["lily","zani"]');
    expect([...parseRoster(s)]).toEqual(["lily", "zani"]);
  });
  it("toggles without mutating the input", () => {
    const a = new Set(["lily"]);
    expect([...toggled(a, "hsin")]).toEqual(["lily", "hsin"]);
    expect([...toggled(a, "lily")]).toEqual([]);
    expect([...a]).toEqual(["lily"]);
  });
  it("a toggle based on the latest stored roster keeps another tab's change", () => {
    // Tab A loaded [] and B since saved ["lily"]; A now marks hsin.
    const storedByB = serializeRoster(new Set(["lily"]));
    const next = toggled(parseRoster(storedByB), "hsin");
    expect(serializeRoster(next)).toBe('["hsin","lily"]');
  });
});
