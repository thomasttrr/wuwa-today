import { describe, expect, it } from "vitest";
import { DOCK, NAV_GROUPS, NAV_ITEMS, dockSlot, hasBand, navLabel, pageName } from "@/lib/nav";

describe("dock", () => {
  it("has the five dock pages in order", () => {
    expect(DOCK.map((d) => d.label)).toEqual(["Home", "Banners", "Events", "News", "Characters"]);
    expect(DOCK.map((d) => d.dock)).toEqual(["home", "banners", "events", "news", "characters"]);
  });

  it("lights the dock tab a page belongs to, or Menu", () => {
    expect(dockSlot("/")).toBe("/");
    expect(dockSlot("/news")).toBe("/news");
    expect(dockSlot("/characters/hsin")).toBe("/characters");
    expect(dockSlot("/leaks")).toBe("menu");
    expect(dockSlot("/endstate-matrix")).toBe("menu");
    expect(dockSlot("/bannersx")).toBe("menu");
  });
});

describe("NAV_ITEMS", () => {
  it("names pages the new way", () => {
    const label = (href: string) => NAV_ITEMS.find((i) => i.href === href)?.label;
    expect(label("/")).toBe("Home");
    expect(label("/outfits")).toBe("Outfits");
    expect(NAV_ITEMS.find((i) => i.href === "/news")).toMatchObject({ label: "News", group: "Live", dock: "news" });
  });

  it("has no Plan group: the Pull planner, Save for 4.0 and Pre-farm live on Banners", () => {
    expect(NAV_GROUPS).toEqual(["Live", "Characters & builds", "Learn"]);
    for (const href of ["/pull-planner", "/save-for-40", "/pre-farm"]) expect(NAV_ITEMS.some((i) => i.href === href), href).toBe(false);
  });

  it("folds the Tier list into Characters", () => {
    expect(NAV_ITEMS.some((i) => i.href === "/tier-list")).toBe(false);
    expect(NAV_ITEMS.find((i) => i.label === "Tier list")).toMatchObject({ href: "/characters#tiers", hint: "Every Resonator by tier, on Characters" });
  });

  it("fills the version into a label", () => {
    expect(navLabel(NAV_ITEMS.find((i) => i.href === "/version")!, "3.8")).toBe("Version 3.8");
    expect(navLabel(NAV_ITEMS.find((i) => i.href === "/news")!, "3.8")).toBe("News");
  });
});

describe("pageName", () => {
  it("names nav pages, with the version filled in", () => {
    expect(pageName("/", "3.8")).toBe("Home");
    expect(pageName("/version", "3.8")).toBe("Version 3.8");
    expect(pageName("/tier-list", "3.8")).toBeNull();
  });

  it("has no name for pages outside the nav", () => {
    expect(pageName("/characters/lily", "3.8")).toBeNull();
  });
});

describe("hasBand", () => {
  it("puts the colour band under the phone bar on News", () => {
    expect(hasBand("/news")).toBe(true);
    expect(hasBand("/news/")).toBe(true);
  });
  it("puts it on Banners too", () => {
    expect(hasBand("/banners")).toBe(true);
  });
  it("and on Version, whose header is its tab's lead", () => {
    expect(hasBand("/version")).toBe(true);
  });
  it("and on Teams, whose header is the Home pick's colour", () => {
    expect(hasBand("/teams")).toBe(true);
  });
  it("and on the Glossary and Echo sets guides", () => {
    expect(hasBand("/glossary")).toBe(true);
    expect(hasBand("/echo-sets")).toBe(true);
    expect(hasBand("/graphics-settings")).toBe(true);
    expect(hasBand("/leaks")).toBe(true);
  });
  it("and on the Outfits Showroom", () => {
    expect(hasBand("/outfits")).toBe(true);
  });
  it("and on the Beginner guide", () => {
    expect(hasBand("/beginner")).toBe(true);
  });
  it("and on Events", () => {
    expect(hasBand("/events")).toBe(true);
  });
  it("and on the guides, whose headers are the character's colour", () => {
    for (const p of ["/endstate-matrix", "/lahai-roi-blocks", "/solaris-endings", "/calamity-effigy", "/whimpering-wastes"]) {
      expect(hasBand(p)).toBe(true);
    }
  });
  it("and on Characters and every Resonator page", () => {
    expect(hasBand("/characters")).toBe(true);
    expect(hasBand("/characters/hsin")).toBe(true);
    expect(hasBand("/characters/hsin/")).toBe(true);
    expect(hasBand("/charactersx")).toBe(false);
  });
  it("leaves it off elsewhere", () => {
    expect(hasBand("/")).toBe(false);
    expect(hasBand("/banners/2")).toBe(false);
    expect(hasBand("/newsletter")).toBe(false);
  });
});
