import { describe, expect, it } from "vitest";
import editorial from "@/data/tier-list.json";
import {
  bannerState,
  countLine,
  faceLabel,
  filterGroups,
  tierId,
  tierLabel,
  tintAfter,
  washRadius,
  type PhaseWindow,
  type RosterFace,
} from "@/lib/characters-page";
import { rosterProps } from "@/lib/characters-props";
import { buildTierModel } from "@/lib/tiers";

const P1: PhaseWindow = { startsAt: "2026-11-12T09:41:00+08:00", endsAt: "2026-12-03T09:59:00+08:00", number: 45 };
const P2: PhaseWindow = { startsAt: "2026-12-03T10:00:00+08:00", endsAt: "2026-12-21T11:59:00+08:00", number: 46 };
const PHASES = [P1, P2];
const at = (iso: string) => Date.parse(iso);

describe("bannerState", () => {
  const lily = [P1];
  const xuanling = [P2];

  it("is now for the running phase and next for the one about to start", () => {
    const t = at("2026-12-03T09:58:00+08:00");
    expect(bannerState(lily, PHASES, t)).toBe("now");
    expect(bannerState(xuanling, PHASES, t)).toBe("next");
  });

  it("drops the ended phase at its last minute, before the next one opens", () => {
    const t = at("2026-12-03T09:59:00+08:00");
    expect(bannerState(lily, PHASES, t)).toBeNull();
    expect(bannerState(xuanling, PHASES, t)).toBe("next");
  });

  it("flips the next phase to now when it opens", () => {
    const t = at("2026-12-03T10:00:00+08:00");
    expect(bannerState(lily, PHASES, t)).toBeNull();
    expect(bannerState(xuanling, PHASES, t)).toBe("now");
  });

  it("is null once every phase has ended, and for a Resonator with no runs", () => {
    const t = at("2026-12-21T11:59:00+08:00");
    expect(bannerState(lily, PHASES, t)).toBeNull();
    expect(bannerState(xuanling, PHASES, t)).toBeNull();
    expect(bannerState([], PHASES, at("2026-12-01T12:00:00+08:00"))).toBeNull();
  });
});

describe("tierId", () => {
  it("makes an anchor id from a tier", () => {
    expect(tierId("SS")).toBe("tier-ss");
    expect(tierId("S+")).toBe("tier-s-plus");
    expect(tierId("S")).toBe("tier-s");
    expect(tierId("C")).toBe("tier-c");
    expect(tierId(null)).toBe("tier-new");
  });

  it("gives every tier in the data a heading Characters draws", () => {
    const ids = new Set(rosterProps().groups.map((g) => g.id));
    for (const t of editorial.tiers) expect(ids.has(tierId(t.tier)), t.tier).toBe(true);
  });
});

describe("tierLabel and countLine", () => {
  it("writes the tier labels in sentence case without a slash", () => {
    expect(tierLabel("Niche / Outclassed")).toBe("Niche or outclassed");
    expect(tierLabel("Top-tier")).toBe("Top-tier");
    expect(tierLabel("Meta-defining")).toBe("Meta-defining");
  });

  it("counts Resonators", () => {
    expect(countLine(1)).toBe("1 Resonator");
    expect(countLine(15)).toBe("15 Resonators");
  });
});

describe("rosterProps", () => {
  const props = rosterProps();

  it("has seven tier groups in order, ranked faces in the tier list's order", () => {
    expect(props.groups.map((g) => [g.tier, g.label, g.faces.length])).toEqual([
      ["SS", "Meta-defining", 15],
      ["S+", "Top-tier", 11],
      ["S", "Excellent", 11],
      ["A", "Strong", 11],
      ["B", "Situational", 7],
      ["C", "Niche or outclassed", 6],
      ["4.0", "Not ranked yet", 2],
    ]);
    expect(props.groups[0].faces[0].slug).toBe("denia");
    expect(props.groups[6].faces.map((f) => f.slug)).toEqual(["anna", "lucielle"]);
    for (const [i, t] of editorial.tiers.entries()) {
      expect(props.groups[i].faces.map((f) => f.slug)).toEqual(t.members.map((m) => m.slug));
    }
  });

  it("holds all 63 Resonators once each", () => {
    const slugs = props.groups.flatMap((g) => g.faces.map((f) => f.slug));
    expect(slugs).toHaveLength(63);
    expect(new Set(slugs).size).toBe(63);
  });

  it("counts each element on the chips, in the board's order", () => {
    expect(props.chips.map((c) => [c.label, c.n])).toEqual([
      ["All", 63],
      ["Spectro", 11],
      ["Aero", 11],
      ["Glacio", 9],
      ["Havoc", 9],
      ["Fusion", 12],
      ["Electro", 11],
    ]);
    expect(props.chips[0].color).toBeNull();
    expect(props.chips[1].color).toMatch(/^#/);
  });

  it("says when the list was ranked, and how to read it", () => {
    expect(props.sub).toBe("Ranked for 3.8 and checked Dec 4. Tap a face for the build.");
    expect(props.note).toBe(
      `${editorial.note} Within a tier, the order is the ranking. Community rankings by game mode are on [Prydwen](${buildTierModel().meta.sourceUrl}).`,
    );
  });

  it("shows Yangyang Xuanling as Xuanling, with her face and element", () => {
    const f = props.groups.flatMap((g) => g.faces).find((x) => x.slug === "yangyang-xuanling");
    expect(f).toMatchObject({ name: "Xuanling", element: "Havoc", face: "/images/chars/yangyang-xuanling.webp", tier: "SS" });
  });

  it("knows who is on the 3.8 banners", () => {
    const runs = (slug: string) => props.groups.flatMap((g) => g.faces).find((x) => x.slug === slug)!.runs;
    expect(runs("lily").map((r) => r.number)).toEqual([45]);
    expect(runs("yangyang-xuanling").map((r) => r.number)).toEqual([46]);
    expect(runs("denia")).toEqual([]);
    expect(props.phases.slice(0, 2).map((p) => p.number)).toEqual([45, 46]);
  });
});

describe("filterGroups", () => {
  const groups = rosterProps().groups;

  it("keeps one element's faces and drops the tiers left empty", () => {
    const glacio = filterGroups(groups, "Glacio");
    expect(glacio.length).toBeGreaterThan(0);
    for (const g of glacio) {
      expect(g.faces.length).toBeGreaterThan(0);
      for (const f of g.faces) expect(f.element).toBe("Glacio");
    }
    expect(glacio.flatMap((g) => g.faces)).toHaveLength(9);
    expect(glacio.some((g) => g.id === "tier-new")).toBe(false);
  });

  it("leaves the groups it was given alone, and keeps every group for all", () => {
    const before = JSON.stringify(groups);
    filterGroups(groups, "Aero");
    expect(JSON.stringify(groups)).toBe(before);
    expect(filterGroups(groups, "all")).toEqual(groups);
  });
});

describe("faceLabel", () => {
  const face = (over: Partial<RosterFace>): RosterFace => ({
    slug: "lily",
    name: "Lily",
    element: "Spectro",
    color: "#fff",
    rarity: 5,
    tier: "SS",
    face: "/images/chars/lily.webp",
    runs: [],
    ...over,
  });

  it("reads the face for a screen reader", () => {
    expect(faceLabel(face({}), "now")).toBe("Lily, Spectro, 5★, SS tier, on the banner now");
    expect(faceLabel(face({}), "next")).toBe("Lily, Spectro, 5★, SS tier, on the banner next");
    expect(faceLabel(face({ slug: "anna", name: "Anna", element: "Fusion", tier: null }), null)).toBe(
      "Anna, Fusion, 5★, not ranked yet",
    );
  });
});

describe("the header tint", () => {
  it("follows the last element picked, goes back to the site colour on All, and stays on Owned", () => {
    expect(tintAfter(null, "Glacio")).toBe("Glacio");
    expect(tintAfter("Glacio", "Fusion")).toBe("Fusion");
    expect(tintAfter("Fusion", "owned")).toBe("Fusion");
    expect(tintAfter(null, "owned")).toBeNull();
    expect(tintAfter("Fusion", "all")).toBeNull();
  });

  it("grows the wash to the header's farthest corner", () => {
    expect(washRadius(0, 0, 3, 4)).toBe(5);
    expect(washRadius(3, 4, 3, 4)).toBe(5);
    expect(washRadius(1, 1, 4, 5)).toBe(5);
  });
});
