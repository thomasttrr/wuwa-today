import { describe, expect, it } from "vitest";
import { arriveTrail, backFor, onNavigate, parseHomeY, parseTrail, popTrail, type TrailEntry } from "@/lib/trail";

describe("back trail", () => {
  it("walks Events, into the Matrix guide, into Hsin from a team row", () => {
    let t = onNavigate([], { href: "/events", label: "Events", scrollY: 900 }, "/endstate-matrix");
    t = onNavigate(t, { href: "/endstate-matrix", label: "Endstate Matrix", scrollY: 1400 }, "/characters/hsin");
    expect(backFor(t)).toEqual({ href: "/endstate-matrix", label: "Endstate Matrix", scrollY: 1400 });
    expect(backFor(popTrail(t)).label).toBe("Events");
    expect(onNavigate(t, { href: "/characters/hsin", label: "Hsin", scrollY: 0 }, "/banners")).toEqual([]); // dock tab clears
    expect(onNavigate(t, { href: "/characters/hsin", label: "Hsin", scrollY: 0 }, "/")).toEqual([]);
  });

  it("goes Home when there's no trail (arrived from outside)", () => {
    expect(backFor([])).toEqual({ href: "/", label: "Home", scrollY: 0 });
    expect(popTrail([])).toEqual([]);
  });

  it("keeps the last 10 steps", () => {
    const ten: TrailEntry[] = Array(10).fill({ href: "/a", label: "A", scrollY: 0 });
    const t = onNavigate(ten, { href: "/b", label: "B", scrollY: 0 }, "/c");
    expect(t).toHaveLength(10);
    expect(t.at(-1)?.href).toBe("/b");
  });
});

// Review focus 1: broken storage
describe("parseTrail", () => {
  it("reads a saved trail", () => {
    const t = [{ href: "/events", label: "Events", scrollY: 900 }];
    expect(parseTrail(JSON.stringify(t))).toEqual(t);
  });

  it("drops anything that isn't a trail entry", () => {
    expect(parseTrail("nope")).toEqual([]);
    expect(parseTrail(null)).toEqual([]);
    expect(parseTrail('{"href":"/a"}')).toEqual([]);
    expect(
      parseTrail(
        JSON.stringify([
          { href: "/a", label: "A", scrollY: 1 },
          { href: 5, label: "B", scrollY: 0 },
          null,
          { href: "https://evil.example", label: "X", scrollY: 0 },
          { href: "//evil.example", label: "Y", scrollY: 0 },
          { href: "/\\evil.example", label: "Z", scrollY: 0 },
        ]),
      ),
    ).toEqual([{ href: "/a", label: "A", scrollY: 1 }]);
  });
});

describe("home scroll memory", () => {
  it("reads a saved position", () => {
    expect(parseHomeY("1400")).toBe(1400);
    expect(parseHomeY("812.6")).toBe(813);
    expect(parseHomeY("0")).toBe(0);
  });

  it("ignores anything else", () => {
    for (const raw of [null, "", "abc", "-5", "Infinity", "NaN"]) expect(parseHomeY(raw)).toBeNull();
  });
});

describe("arriveTrail", () => {
  const home = { href: "/", label: "Home", scrollY: 0 };
  const tier = { href: "/tier-list", label: "Tier list", scrollY: 300 };
  const hsin = { href: "/characters/hsin", label: "Hsin", scrollY: 0 };

  it("takes a step off when the browser's Back lands where the pill points", () => {
    // Home -> Tier list -> Hsin, then the system Back gesture.
    const t = onNavigate(onNavigate([], home, "/tier-list"), tier, "/characters/hsin");
    const back = arriveTrail(t, hsin, "/tier-list");
    expect(back).toEqual([home]);
    expect(backFor(back).label).toBe("Home");
  });

  it("adds a step on any other arrival", () => {
    const t = onNavigate([], home, "/tier-list");
    expect(arriveTrail(t, tier, "/characters/hsin")).toEqual([home, tier]);
    expect(arriveTrail([], home, "/tier-list")).toEqual([home]);
  });
});
