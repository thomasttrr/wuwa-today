import { describe, expect, it } from "vitest";
import { footerGroups, NAV_GROUPS, NAV_ITEMS } from "../lib/nav";

describe("footerGroups", () => {
  it("lists every nav page under its group, in menu order, with the version filled in", () => {
    const g = footerGroups("3.8");
    expect(g.map((x) => x.group)).toEqual(NAV_GROUPS.filter((n) => NAV_ITEMS.some((i) => i.group === n)));
    expect(g.flatMap((x) => x.items.map((i) => i.href))).toEqual(
      NAV_GROUPS.flatMap((n) => NAV_ITEMS.filter((i) => i.group === n).map((i) => i.href)),
    );
    expect(g[0].items.find((i) => i.href === "/version")?.label).toBe("Version 3.8");
  });
});
