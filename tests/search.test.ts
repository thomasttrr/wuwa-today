import { describe, expect, it } from "vitest";
import { defaultGroups, normalize, scoreItem, searchGrouped, type SearchItem } from "@/lib/search";
import { buildEventSearchItems, buildSearchIndex } from "@/lib/search-index";
import { NAV_ITEMS } from "@/lib/nav";
import { GUIDE_PAGES } from "@/lib/site-pages";
import { LIVE_INDEX, versionCodes } from "@/app/version/live-data";
import { buildTeamsModel } from "@/lib/teams";
import { appRoutes, resolves, UTILITY_ROUTES } from "./resolves";
import { ECHO_SETS } from "@/lib/echo-sets";
import { ECHO_GUIDE_ANCHORS, echoGuideHref } from "@/lib/echo-guide";
import { GLOSSARY, termSlug } from "@/lib/glossary";
import { characters } from "@/lib/characters";
import { outfits, type GameEvent } from "@/lib/data";

const item = (label: string, over: Partial<SearchItem> = {}): SearchItem => ({ kind: "character", label, href: `/x/${label}`, hint: "", ...over });

describe("normalize", () => {
  it("ignores case, accents and punctuation", () => {
    expect(normalize("Yangyang: Xuanling")).toBe("yangyang xuanling");
    expect(normalize("  Pokémon—Café  ")).toBe("pokemon cafe");
    expect(normalize("Sub-DPS")).toBe("sub dps");
    expect(normalize("???")).toBe("");
  });
});

describe("scoreItem", () => {
  const lily = item("Lily", { hint: "Spectro · Pistols", keywords: "Support" });
  it("ranks exact < prefix < word starts < substring < hint words < anywhere", () => {
    expect(scoreItem(lily, "lily")).toBe(0);
    expect(scoreItem(lily, "li")).toBe(1);
    expect(scoreItem(item("Yangyang: Xuanling"), "xuan")).toBe(2);
    expect(scoreItem(item("Yangyang: Xuanling"), "yang xuan")).toBe(2);
    expect(scoreItem(item("Shorekeeper"), "keeper")).toBe(3);
    expect(scoreItem(lily, "spectro")).toBe(4);
    expect(scoreItem(lily, "support pist")).toBe(4);
    expect(scoreItem(lily, "ectr")).toBe(5);
  });
  it("needs every word to match", () => {
    expect(scoreItem(lily, "lily glacio")).toBeNull();
  });
  it("matches typed accents and punctuation loosely", () => {
    expect(scoreItem(item("Lune Noire"), "lune-noire")).toBe(0.5);
    expect(scoreItem(item("Café"), "cafe")).toBe(0.5);
  });
  it("puts the exact label as typed first when symbols are all that differ", () => {
    const g = searchGrouped([item("ATK", { kind: "term" }), item("ATK%", { kind: "term" })], "atk%");
    expect(g[0].items.map((i) => i.label)).toEqual(["ATK%", "ATK"]);
  });
  it("never matches an empty query", () => {
    expect(scoreItem(lily, "   ")).toBeNull();
    expect(scoreItem(lily, "!!")).toBeNull();
  });
});

describe("searchGrouped", () => {
  const items = [
    item("Lullaby", { kind: "weapon" }),
    item("Lily", { kind: "character" }),
    item("Lily's Gown", { kind: "outfit" }),
    item("Lilac One", { kind: "outfit" }),
    item("Lilac Two", { kind: "outfit" }),
  ];
  it("puts the group with the best match first, and orders inside groups by score", () => {
    const g = searchGrouped(items, "lily");
    expect(g.map((x) => x.kind)).toEqual(["character", "outfit"]);
    expect(g[0].title).toBe("Resonators");
    expect(g[1].items.map((x) => x.label)).toEqual(["Lily's Gown"]);
  });
  it("caps each group and the total", () => {
    const g = searchGrouped(items, "li", { perKind: 2 });
    expect(g.find((x) => x.kind === "outfit")!.items).toHaveLength(2);
    expect(searchGrouped(items, "li", { limit: 3 }).flatMap((x) => x.items)).toHaveLength(3);
  });
  it("returns nothing for no match", () => {
    expect(searchGrouped(items, "zzz")).toEqual([]);
  });
  it("shows pages, a few Resonators and actions before anything is typed", () => {
    const all = [item("A", { kind: "page" }), ...Array.from({ length: 9 }, (_, i) => item(`C${i}`)), item("Theme", { kind: "action" }), item("E", { kind: "event" })];
    const g = defaultGroups(all);
    expect(g.map((x) => [x.kind, x.items.length])).toEqual([
      ["page", 1],
      ["character", 6],
      ["action", 1],
    ]);
  });
});

describe("the search index", () => {
  const index = buildSearchIndex();

  it("finds the 4.0 preview on Version, and the old Version anchors land", () => {
    expect(GUIDE_PAGES).toContainEqual(expect.objectContaining({ href: "/version#4-0", label: "Version 4.0" }));
    for (const h of ["/version#3-8", "/version#4-0", "/version#vo-new", "/version#trailer", "/version#seven"]) expect(resolves(h), h).toBe(true);
  });

  it("lands a Version section's link only when the live tab draws that section", () => {
    const drawn = new Set(LIVE_INDEX.map((r) => r.id));
    for (const id of ["launch", "new", "banners", "changes", "events", "codes", "cosmetics"]) {
      expect(resolves(`/version#${id}`), id).toBe(drawn.has(id));
      expect(resolves(`/version#vo-${id}`), `vo-${id}`).toBe(drawn.has(id));
    }
    expect(drawn.has("codes")).toBe(versionCodes.length > 0);
  });

  it("lands Teams' modes, sections and team rows, and nothing else", () => {
    const m = buildTeamsModel();
    for (const h of ["best", "variants", "tower", "keep-out", "wastes", "buffs", "half-1", "budget", "index", `tower-${m.tower.towers[0].id}`, `team-${m.general[0].id}`])
      expect(resolves(`/teams#${h}`), h).toBe(true);
    for (const h of ["nope", "team-nope", "tower-nope", `tw-${m.tower.towers[0].id}x`]) expect(resolves(`/teams#${h}`), h).toBe(false);
    expect(resolves("/version-4-0")).toBe(false);
  });

  it("lands Banners' phase links and keeps the retired Plan pages out", () => {
    for (const h of ["/banners#phase-1", "/banners#phase-2", "/banners#afford"]) expect(resolves(h), h).toBe(true);
    for (const old of ["/phase-2", "/save-for-40", "/pre-farm"]) {
      expect(resolves(old), old).toBe(false);
      expect(GUIDE_PAGES.some((g) => g.href === old), old).toBe(false);
    }
  });

  it("finds the four Beginner parts on the one Beginner guide", () => {
    for (const [href, label] of [
      ["/beginner#first-week", "Start here"],
      ["/beginner#convene", "Beginner Convene guide"],
      ["/beginner#first-teams", "Your first teams"],
      ["/beginner#mistakes", "Beginner mistakes"],
    ]) {
      expect(GUIDE_PAGES).toContainEqual(expect.objectContaining({ href, label }));
      expect(resolves(href), href).toBe(true);
    }
    for (const h of ["/beginner#pity", "/beginner#roster", "/beginner#rules"]) expect(resolves(h), h).toBe(true);
    for (const old of ["/beginner/start-here", "/beginner/convene-guide", "/beginner/first-teams", "/beginner/mistakes"]) expect(resolves(old), old).toBe(false);
  });

  it("covers every kind of thing on the site", () => {
    const kinds = new Set(index.map((i) => i.kind));
    for (const k of ["character", "guide", "weapon", "echo-set", "outfit", "term"] as const) expect(kinds, k).toContain(k);
    expect(index.filter((i) => i.kind === "character")).toHaveLength(characters.length);
    expect(index.filter((i) => i.kind === "outfit")).toHaveLength(outfits.length);
    expect(index.filter((i) => i.kind === "echo-set")).toHaveLength(ECHO_SETS.length);
  });

  it("links only to pages and anchors that exist", () => {
    const broken = [...index, ...NAV_ITEMS.map((n) => ({ href: n.href }))].map((i) => i.href).filter((h) => !resolves(h));
    expect(broken).toEqual([]);
  });

  it("has no duplicate entries", () => {
    const keys = index.map((i) => `${i.kind}|${i.href}|${i.label}`);
    expect(keys.length - new Set(keys).size).toBe(0);
  });

  it("makes every page findable: each page.tsx is in the nav or the guide list", () => {
    const listed = new Set([...NAV_ITEMS.map((n) => n.href), ...GUIDE_PAGES.map((g) => g.href.split("#")[0])]);
    const missing = [...appRoutes].filter((r) => !listed.has(r) && !UTILITY_ROUTES.has(r));
    expect(missing).toEqual([]);
  });

  it("finds things by name, by hint and by hidden keywords", () => {
    const top = (q: string) => searchGrouped(index, q)[0]?.items[0];
    expect(top("lullaby")).toMatchObject({ kind: "weapon", href: "/characters/lily#build" });
    expect(top("sworn vigil")).toMatchObject({ kind: "echo-set", href: "/echo-sets#set-sworn-vigil" });
    expect(searchGrouped(index, "fog lionarch").flatMap((g) => g.items)[0]).toMatchObject({ kind: "echo-set" });
    expect(top("xuanling")).toMatchObject({ kind: "character", href: "/characters/yangyang-xuanling" });
    expect(top("pull calculator")).toMatchObject({ kind: "guide", href: "/banners#afford" });
    expect(searchGrouped(index, "sub dps").flatMap((g) => g.items).some((i) => i.kind === "term" && i.label === "Sub-DPS")).toBe(true);
  });
});

describe("event results", () => {
  const ev = (over: Partial<GameEvent>): GameEvent => ({
    id: "x",
    name: "X",
    type: "limited",
    status: "active",
    startsAt: "2026-11-01T04:00:00+08:00",
    endsAt: "2026-11-20T03:59:00+08:00",
    description: "",
    rewards: "Astrite",
    ...over,
  });
  const quest = { reward: "100", more: "Astrite", todo: "Play it.", rewards: "100 Astrite" };
  const live = { endsAt: "2026-12-21T11:59:00+08:00" };
  it("links a quest event to its row on Events, or to its own guide, and leaves out the rest", () => {
    const now = Date.parse("2026-11-25T00:00:00+08:00");
    const out = buildEventSearchItems(
      [
        ev({ id: "ended", quest }),
        ev({ id: "live", ...live, quest }),
        ev({ id: "guided", ...live, quest, href: "/solaris-endings" }),
        ev({ id: "plain", endsAt: null, href: "/calamity-effigy" }),
        ev({ id: "rowless", ...live }),
      ],
      now,
    );
    expect(out.map((i) => i.href)).toEqual(["/events#live", "/solaris-endings", "/calamity-effigy"]);
    expect(out[0].hint).toBe("Event · until Dec 21, 2026");
    expect(out[2].hint).toBe("Event · no end date");
  });
});

describe("echo guide links", () => {
  it("cover every set on /echo-sets (the map used to list 3 of 5)", () => {
    expect(Object.keys(ECHO_GUIDE_ANCHORS)).toHaveLength(ECHO_SETS.length);
    for (const s of ECHO_SETS) expect(echoGuideHref(s.name)).toBe(`/echo-sets#set-${s.id}`);
    expect(echoGuideHref("Not A Set")).toBeNull();
  });
});

describe("glossary anchors", () => {
  it("keep percent stats apart from flat ones", () => {
    expect(termSlug("ATK")).toBe("atk");
    expect(termSlug("ATK%")).toBe("atk-pct");
    expect(termSlug("Crit DMG")).toBe("crit-dmg");
  });
  it("are unique and non-empty", () => {
    const all = GLOSSARY.flatMap((g) => g.terms.map(([t]) => termSlug(t)));
    expect(all.every(Boolean)).toBe(true);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("the guide pages' search copy", () => {
  it("keeps the copy rules: no em dashes in a label or hint", () => {
    for (const p of GUIDE_PAGES) expect(`${p.label} ${p.hint ?? ""}`, p.href).not.toMatch(/—/);
  });
});
