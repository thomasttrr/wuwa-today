import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { guide as beginner } from "@/app/beginner/guide";
import { guide as effigy } from "@/app/calamity-effigy/guide";
import { guide as echoSets } from "@/app/echo-sets/guide";
import { guide as glossary } from "@/app/glossary/guide";
import { guide as graphics } from "@/app/graphics-settings/guide";
import { guide as matrix } from "@/app/endstate-matrix/guide";
import { guide as lahai } from "@/app/lahai-roi-blocks/guide";
import { guide as leaks } from "@/app/leaks/guide";
import { guide as solaris } from "@/app/solaris-endings/guide";
import { description as wastesDescription, guide as wastes } from "@/app/whimpering-wastes/guide";
import { characterSlugs } from "@/lib/characters";
import { eventById, questEvents } from "@/lib/data";
import { ECHO_SETS } from "@/lib/echo-sets";
import { GLOSSARY, termSlug } from "@/lib/glossary";
import { formatServerDate, formatServerDay } from "@/lib/dates";
import { buildLayout, checkGuide, chipGroups, groupAstrite, groupSub, guideFaceSlugs, type Guide, type GuideSection } from "@/lib/guide";
import { buildTeamsModel } from "@/lib/teams";
import { resolves } from "./resolves";
import { GUIDES_BY_ROUTE } from "./all-guides";

/* The guides' content (app/<guide>/guide.ts), checked against the data:
   every face a character, every tick a quest event, every link a page. */

const routes = new Set<string>();
(function walk(dir: string, route: string) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!ent.isDirectory()) {
      if (ent.name === "page.tsx") routes.add(route || "/");
      continue;
    }
    if (ent.name.startsWith("[") || ent.name.startsWith("(") || ent.name.startsWith("_")) continue;
    walk(path.join(dir, ent.name), `${route}/${ent.name}`);
  }
})(path.resolve("app"), "");
for (const slug of characterSlugs()) routes.add(`/characters/${slug}`);

const known = {
  faces: new Set(characterSlugs()),
  quests: new Set(questEvents().map((e) => e.id)),
  routes,
  files: (src: string) => fs.existsSync(path.join("public", src)),
  lands: resolves,
};

/* Derived from the guide files under app/ (tests/all-guides.ts), never listed by hand:
   a guide that exists is checked, Tower included. */
const GUIDES: Record<string, Guide> = Object.fromEntries(GUIDES_BY_ROUTE);

function section<K extends GuideSection["kind"]>(g: Guide, id: string, kind: K): Extract<GuideSection, { kind: K }> {
  const s = g.sections.find((x) => x.id === id);
  if (!s || s.kind !== kind) throw new Error(`no ${kind} section ${id}`);
  return s as Extract<GuideSection, { kind: K }>;
}
const chips = (g: Guide) => g.sections.map((s) => s.chip);

describe("every guide", () => {
  it("is derived from the filesystem, Tower included, and its anchors resolve", () => {
    expect(GUIDES_BY_ROUTE.has("/tower-of-adversity")).toBe(true);
    expect(resolves("/tower-of-adversity#cycle")).toBe(true);
    expect(resolves("/tower-of-adversity#no-such-section")).toBe(false);
    for (const [route, g] of GUIDES_BY_ROUTE)
      for (const sec of g.sections) expect(resolves(`${route}#${sec.id}`), `${route}#${sec.id}`).toBe(true);
  });
  for (const [name, g] of Object.entries(GUIDES)) {
    it(`${name} passes the checker`, () => {
      expect(checkGuide(g, known)).toEqual([]);
    });
    it(`${name}'s faces all have an icon in public/`, () => {
      for (const slug of guideFaceSlugs(g)) expect(fs.existsSync(`public/images/chars/${slug}.webp`), slug).toBe(true);
    });
  }
});

describe("the Endstate Matrix guide", () => {
  it("has the board's chips, with the cycle bonuses in place of the leak", () => {
    expect(chips(matrix)).toEqual(["How it works", "Rewards", "Circuits", "Bosses", "Teams", "Bonuses"]);
  });

  it("pays 400 Astrite a phase, as its first fact says", () => {
    const rewards = section(matrix, "rewards", "rewards");
    // Settled Dec 29: eight 50-Astrite tasks, three in Stability Accords
    // and five in Singularity Expansion.
    expect(rewards.groups.map(groupAstrite)).toEqual([150, 250, 0]);
    expect(matrix.facts[0].value).toBe("400");
    expect(groupSub(rewards.groups[2])).toBe("Wiped when the cycle ends");
  });

  it("lists Phase I's bosses in order", () => {
    expect(section(matrix, "bosses", "list").rows.map((r) => r.lead)).toEqual([
      "Impermanence Heron",
      "Hyvatia",
      "Feilian Beringal",
      "Suhsin the Inevitable",
      "Matrix Mimic",
    ]);
  });

  it("has the Phase I teams, by circuit", () => {
    const teams = section(matrix, "teams", "teams");
    expect(teams.groups.map((g) => g.head)).toEqual([
      "General Enhancement",
      "Enhancement: Negative Status",
      "Basic DMG Enhancement",
      "Enhancement: Tune Break",
    ]);
    expect(teams.groups.map((g) => g.rows.length)).toEqual([4, 3, 2, 1]);
  });

  it("ticks the Matrix's own event, by phase", () => {
    expect(matrix.quest).toEqual({ id: "endstate-matrix-nightmares-end", period: "phase" });
  });

  it("dates Phase I from the new cycle event's start", () => {
    expect(matrix.facts[1].value).toBe(formatServerDay(eventById("endstate-matrix-nightmares-end").startsAt));
  });
});

describe("the Beginner guide", () => {
  it("folds its sections into four chips", () => {
    const groups = chipGroups(beginner.sections);
    expect(groups.map((c) => c.chip)).toEqual(["First week", "Convene", "First teams", "Mistakes"]);
    expect(groups.map((c) => c.id)).toEqual(["first-week", "convene", "first-teams", "mistakes"]);
  });

  it("keeps every anchor the four old pages had", () => {
    const ids = new Set(beginner.sections.flatMap((s) => [s.id, ...(s.aliases ?? [])]));
    for (const a of ["roster", "milestones", "echoes", "flow", "new-voyage", "pity", "spend", "teams", "rules"]) expect(ids, a).toContain(a);
  });

  it("lists the Union Level milestones as a reward table", () => {
    const m = section(beginner, "milestones", "rewards");
    expect(m.groups[0].rows.map((r) => r.value)).toEqual(["UL 5", "UL 15", "UL 25", "UL 35", "UL 45"]);
    expect(groupAstrite(m.groups[0])).toBe(1600);
  });

  it("has three starter teams, Baizhi healing all three", () => {
    const t = section(beginner, "first-teams", "teams");
    expect(t.groups.flatMap((g) => g.rows.map((r) => r.faces[2]))).toEqual(["baizhi", "baizhi", "baizhi"]);
  });
});

describe("the Glossary", () => {
  it("has one section per group, its chip the group's title", () => {
    expect(chips(glossary)).toEqual(GLOSSARY.map((g) => g.title));
  });
  it("gives every term a row at #term-<slug>", () => {
    glossary.sections.forEach((s, i) => {
      if (s.kind !== "rows") throw new Error(`${s.id} is not rows`);
      expect(s.rows.map((r) => r.id)).toEqual(GLOSSARY[i].terms.map(([t]) => `term-${termSlug(t)}`));
      expect(s.rows.map((r) => r.lead)).toEqual(GLOSSARY[i].terms.map(([t]) => t));
    });
  });
  it("keeps the old page's #glossary", () => {
    expect(glossary.sections[0].aliases).toContain("glossary");
  });
});

describe("the Echo sets guide", () => {
  it("draws the five sets as cards, in order, with their old ids", () => {
    const s = section(echoSets, "sets", "sets");
    expect(s.sets.map((c) => c.id)).toEqual(ECHO_SETS.map((x) => x.id));
    for (const c of s.sets) expect(c.faces.length, c.id).toBeGreaterThan(0);
  });
  it("names who wears each set", () => {
    expect(ECHO_SETS.find((x) => x.id === "sworn-vigil")?.faces).toEqual(["hsin", "suoming"]);
  });
  it("follows the sets with the new echoes and the farming plan", () => {
    expect(echoSets.sections.map((s) => s.id)).toEqual(["sets", "new-echoes", "farming"]);
    expect(echoSets.sections.map((s) => s.title)).toEqual(["The sets to farm", "The 3.7 echoes, still farmed", "The farming plan"]);
  });
  it("counts set faces among the guide's faces", () => {
    expect(guideFaceSlugs(echoSets)).toEqual(expect.arrayContaining(["hsin", "suoming", "hiyuki"]));
  });
  it("gives every set a build of five slots within the 12 cost cap", () => {
    for (const c of section(echoSets, "sets", "sets").sets) {
      expect(c.builds?.length, c.id).toBeGreaterThan(0);
      for (const b of c.builds ?? []) {
        expect(b.slots, c.id).toHaveLength(5);
        expect(b.slots.reduce((n, x) => n + x.cost, 0), c.id).toBe(12);
      }
    }
  });
  it("puts a member of the set in each build's main slot, its cost first", () => {
    for (const c of section(echoSets, "sets", "sets").sets) {
      for (const b of c.builds ?? []) {
        const group = c.members?.find((m) => m.echoes.some((e) => e.name === b.main));
        expect(group, `${c.id}: ${b.main}`).toBeDefined();
        expect(`${b.slots[0].cost}-cost`, c.id).toBe(group?.cost);
        expect(b.mainIcon, c.id).toBe(group?.echoes.find((e) => e.name === b.main)?.icon);
      }
    }
  });
  it("writes each layout main slot first, with two builds for Feathered Trace", () => {
    const sets = section(echoSets, "sets", "sets").sets;
    const layouts = (id: string) => sets.find((c) => c.id === id)?.builds?.map(buildLayout);
    expect(layouts("sworn-vigil")).toEqual(["4-3-3-1-1"]);
    expect(layouts("tinged-yearning")).toEqual(["3-4-3-1-1"]);
    expect(layouts("feathered-trace")).toEqual(["4-3-3-1-1", "3-4-3-1-1"]);
    expect(sets.find((c) => c.id === "feathered-trace")?.builds?.map((b) => b.label)).toEqual(["Xuanling, damage", "Suisui, buffer"]);
  });
  it("shows every member echo with an icon from public/", () => {
    for (const c of section(echoSets, "sets", "sets").sets) {
      expect(c.members?.map((m) => m.cost), c.id).toEqual(["4-cost", "3-cost", "1-cost"]);
      for (const e of (c.members ?? []).flatMap((m) => m.echoes)) {
        expect(e.icon, e.name).toBeTruthy();
        expect(fs.existsSync(path.join("public", e.icon ?? "")), e.icon).toBe(true);
      }
    }
  });
  it("keeps only the farm route as prose on a set card", () => {
    for (const c of section(echoSets, "sets", "sets").sets) expect(c.details?.map((d) => d.label), c.id).toEqual(["Where to farm"]);
  });
  it("shows each new echo's icon", () => {
    for (const r of section(echoSets, "new-echoes", "rows").rows) {
      expect(r.icon, r.lead).toBeTruthy();
      expect(fs.existsSync(path.join("public", r.icon ?? "")), r.icon).toBe(true);
    }
  });
  it("is held to the copy rules on every set", () => {
    const bad: Guide = { ...echoSets, sections: [{ ...section(echoSets, "sets", "sets"), sets: [{ ...section(echoSets, "sets", "sets").sets[0], text: "a — b", faces: ["nobody"] }] }] };
    const errs = checkGuide(bad, known);
    expect(errs.some((e) => e.includes("em dash"))).toBe(true);
    expect(errs.some((e) => e.includes("nobody"))).toBe(true);
  });
});

describe("the Leaks guide", () => {
  it("runs the timeline, Anna, Lucielle, the region, the wider cast and the sources, on their old ids", () => {
    expect(leaks.sections.map((s) => [s.id, s.kind])).toEqual([
      ["timeline", "rows"],
      ["anna", "claims"],
      ["lucielle", "claims"],
      ["region", "claims"],
      ["wider-cast", "cards"],
      ["cast-claims", "claims"],
      ["sources", "rows"],
    ]);
  });
  it("keeps only the claims launch did not settle: 24 section claims and 28 cast rows", () => {
    const n = (id: string) => section(leaks, id, "claims").claims.length;
    expect([n("anna"), n("lucielle"), n("region")]).toEqual([1, 18, 5]);
    expect(n("anna") + n("lucielle") + n("region")).toBe(24);
    expect(n("cast-claims")).toBe(28);
  });
  it("keeps the fan illustration behind its spoiler cover and the official art uncovered", () => {
    const media = leaks.sections.flatMap((s) => (s.kind === "claims" ? s.claims : [])).flatMap((c) => (c.media ? [c.media] : []));
    expect(media.map((m) => [m.src, m.spoiler])).toEqual([
      ["/images/leaks/official-drip-anna.webp", false],
      ["/images/leaks/official-drip-lucielle.webp", false],
      ["/images/leaks/vfx-skins-fanart.webp", true],
    ]);
  });
  it("shows the cast as cards, official art where Kuro published one", () => {
    const cards = section(leaks, "wider-cast", "cards").cards;
    expect(cards.map((c) => c.name)).toEqual(["Anna", "Lucielle", "April", "Cairn", "Gordia", "Iya", "Simulsys", "Amethyst"]);
    expect(cards.filter((c) => c.art === null).map((c) => c.name)).toEqual(["Amethyst"]);
  });
  it("fills each card's sheet with that Resonator's claims, evidence tag and all", () => {
    const cards = section(leaks, "wider-cast", "cards").cards;
    for (const c of cards) {
      expect(c.lines.length, c.name).toBeGreaterThan(0);
      for (const l of c.lines) expect(l.tag, `${c.name}: ${l.label}`).toBeDefined();
    }
    const leads = (id: string) => section(leaks, id, "claims").claims.map((c) => c.lead);
    expect(cards[0].lines.map((l) => l.label)).toEqual(expect.arrayContaining(leads("anna")));
    expect(cards[1].lines.map((l) => l.label)).toEqual(expect.arrayContaining(leads("lucielle")));
    expect(cards.find((c) => c.name === "Simulsys")?.lines.map((l) => l.label)).toContain("Simulsys");
  });
});

describe("the Graphics settings guide", () => {
  it("runs the big options, Kuro's advice, then the four-way pick", () => {
    expect(graphics.sections.map((s) => s.title)).toEqual(["The big options", "What Kuro advises", "What to pick"]);
    const pick = section(graphics, "our-picks", "switch");
    expect(pick.options.map((o) => o.label)).toEqual(["High-end PC", "Mid-range PC", "Older PC and phones", "Console"]);
  });
  it("keeps the old page's anchors", () => {
    const ids = graphics.sections.flatMap((s) => [s.id, ...(s.aliases ?? [])]);
    expect(ids).toEqual(expect.arrayContaining(["options", "kuro-advice", "our-picks"]));
  });
  it("names its sources", () => {
    expect(graphics.sources).toMatch(/Kuro Games patch notes/);
  });
});

describe("the Lahai-Roi Blocks guide", () => {
  it("has its four chips", () => {
    expect(chips(lahai)).toEqual(["How it plays", "Tips", "Rewards", "Unconfirmed"]);
  });

  it("walks a stage in its four steps, in order", () => {
    expect(section(lahai, "how", "list").rows.map((r) => r.lead)).toEqual([
      "You get a random set of blocks",
      "Complete a line to break it",
      "Place the whole set to draw the next one",
      "Hit the target before the board jams",
    ]);
  });

  it("ticks the event itself", () => {
    expect(lahai.quest).toEqual({ id: "lahai-roi-blocks-turnabout", period: "event" });
  });

  it("leads with the 400 Astrite", () => {
    expect(lahai.facts[0].value).toBe("400");
  });
});

describe("the Unwritten Dreams guide", () => {
  it("has its eight chips", () => {
    expect(chips(solaris)).toEqual(["How it works", "Endings", "Run 1", "Run 2", "Great Rover", "Rewards", "Mistakes", "To confirm"]);
  });

  it("lists all 12 endings", () => {
    expect(section(solaris, "endings", "rows").rows).toHaveLength(12);
  });

  it("dates run 2's steps on the school calendar, in order", () => {
    expect(section(solaris, "run2", "list").rows.map((r) => r.tag)).toEqual(["Mar 16", "Mar 18", "May 23", "Jul 6", "Dec 1", "Dec 2"]);
  });

  it("ticks the event itself", () => {
    expect(solaris.quest).toEqual({ id: "second-coming-solaris-unwritten-dreams", period: "event" });
  });

  it("leads with the 1,200 Astrite", () => {
    expect(solaris.facts[0].value).toBe("1,200");
  });
});

describe("the Calamity Effigy guide", () => {
  it("has its six chips", () => {
    expect(chips(effigy)).toEqual(["Unlock", "The boss", "Mechanism", "Stages", "Who to bring", "Tips"]);
  });

  it("pays 120 Astrite for first clears and 25 for trophies", () => {
    expect(section(effigy, "stages", "rewards").groups.map(groupAstrite)).toEqual([120, 25]);
  });

  it("has no tick, as it isn't an event", () => {
    expect(effigy.quest).toBeUndefined();
  });
});

describe("the Whimpering Wastes guide", () => {
  const model = buildTeamsModel().wastes;

  it("has its five chips", () => {
    expect(chips(wastes)).toEqual(["This cycle", "How it works", "Rewards", "Tokens", "Teams"]);
  });

  it("pays 800 Astrite every cycle and 800 once", () => {
    expect(section(wastes, "rewards", "rewards").groups.map(groupAstrite)).toEqual([800, 800]);
  });

  it("lists each half's teams, one row a team, faces from its members", () => {
    const teams = section(wastes, "teams", "teams");
    expect(teams.groups.map((g) => g.head)).toEqual(model.halves.map((h) => h.name));
    expect(teams.groups.map((g) => g.rows.map((r) => r.faces))).toEqual(model.halves.map((h) => h.teams.map((t) => t.members.map((m) => m.slug))));
  });

  it("dates the cycle's end from the data", () => {
    expect(wastes.facts[1].value).toBe(formatServerDay(model.resetEnd));
  });

  it("has no tick, as it isn't an event", () => {
    expect(wastes.quest).toBeUndefined();
  });
});

describe("links shared before the new layout", () => {
  // Every section id each guide's old page had (f0ed68d).
  const OLD: Record<string, string[]> = {
    "/endstate-matrix": ["phase", "how", "rewards", "circuits", "board", "teams", "bonuses"],
    "/lahai-roi-blocks": ["how", "new", "tips", "rewards", "unknowns"],
    "/solaris-endings": ["how", "endings", "run1", "run2", "great-rover", "rewards", "mistakes", "unknowns"],
    "/calamity-effigy": ["unlock", "boss", "mechanism", "stages", "teams", "tips", "unknowns"],
    "/whimpering-wastes": ["cycle", "how", "rewards", "tokens", "teams"],
  };
  for (const [name, old] of Object.entries(OLD)) {
    it(`${name} still answers every id its old page had`, () => {
      const ids = GUIDES[name].sections.flatMap((s) => [s.id, ...(s.aliases ?? [])]);
      expect(old.filter((id) => !ids.includes(id))).toEqual([]);
    });
  }
});

describe("facts kept from the old pages", () => {
  it("the Matrix says when Nightmare's End Phase I opened", () => {
    const text = JSON.stringify(matrix);
    expect(text).toContain("Nightmare's End Phase I opened December 29");
    expect(text).toContain("five phases across Versions 4.0 to 4.4");
  });

  it("Lahai-Roi gives the event's official name", () => {
    expect(lahai.sub).toContain(eventById("lahai-roi-blocks-turnabout").name);
  });

  it("the Matrix names Yangyang Xuanling the way her face tile does", () => {
    expect(JSON.stringify(matrix)).not.toContain("Yangyang: Xuanling");
  });

  it("the Whimpering Wastes description dates the cycle from the data", () => {
    const w = buildTeamsModel().wastes;
    expect(wastesDescription).toContain(`(${formatServerDay(w.resetStart)} to ${formatServerDate(w.resetEnd)})`);
  });
});

describe("the exploration guides", () => {
  it("draw their objective bars to the totals their facts state", () => {
    const totals: Record<string, number> = {
      "/exploration-saltcoral-springs": 20,
      "/exploration-lawless-zone": 17,
      "/exploration-dust-plains": 22,
      "/exploration-sunken-deep": 11,
    };
    for (const [route, total] of Object.entries(totals)) {
      const g = GUIDES[route];
      const bars = section(g, "at-a-glance", "bars");
      expect(bars.rows.reduce((n, r) => n + r.value, 0), route).toBe(total);
      for (const r of bars.rows) expect(r.max, route).toBe(total);
    }
  });

  it("the hub compares all seven areas on one scale", () => {
    const bars = section(GUIDES["/exploration"], "at-a-glance", "bars");
    expect(bars.rows.map((r) => r.value)).toEqual([28, 27, 27, 13, 11, 7, 5]);
  });
});
