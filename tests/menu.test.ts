import { describe, expect, it } from "vitest";
import { menuGroups, menuOnPage, menuSearch } from "@/lib/menu";
import { NAV_ITEMS, navLabel } from "@/lib/nav";
import { buildSearchIndex } from "@/lib/search-index";
import type { SearchItem } from "@/lib/search";

// What the menu searches: the pages, plus /search-index.json.
const items: SearchItem[] = [
  ...NAV_ITEMS.map((i) => ({ kind: "page" as const, label: navLabel(i, "3.8"), href: i.href, hint: i.hint })),
  ...buildSearchIndex(),
];

describe("menuSearch", () => {
  it("puts the best match on top", () => {
    expect(menuSearch(items, "astrite").top?.href).toBe("/save-for-40");
    expect(menuSearch(items, "lil").top?.label).toBe("Lily");
    expect(menuSearch(items, "tier").top?.href).toBe("/characters#tiers");
  });

  it("finds the version page by its number", () => {
    expect(menuSearch(items, "3.8").top?.href).toBe("/version");
  });

  it("says what to try when nothing matches", () => {
    const r = menuSearch(items, "zzz");
    expect(r).toEqual({ groups: [], top: null, empty: 'Nothing called "zzz". Try one word, like tier or Lily.' });
  });

  it("shows nothing for an empty query", () => {
    expect(menuSearch(items, "   ")).toEqual({ groups: [], top: null, empty: null });
  });
});

describe("menuGroups", () => {
  it("lists every page under its group", () => {
    const g = menuGroups("3.8");
    expect(g.map((x) => x.group)).toEqual(["Live", "Characters & builds", "Plan", "Learn"]);
    expect(g[0].items.map((i) => i.label)).toContain("Version 3.8");
    expect(g.flatMap((x) => x.items)).toHaveLength(NAV_ITEMS.length);
  });
});

describe("menuOnPage", () => {
  it("closes a menu opened on another page", () => {
    // Opened on /events, then the browser's Back went Home: tapping Events
    // again must not reopen it.
    expect(menuOnPage({ open: true, search: false, path: "/events" }, "/").open).toBe(false);
  });

  it("leaves the menu alone on its own page, or when it's closed", () => {
    const open = { open: true, search: true, path: "/events" };
    expect(menuOnPage(open, "/events")).toBe(open);
    const shut = { open: false, search: false, path: "/events" };
    expect(menuOnPage(shut, "/")).toBe(shut);
  });
});
