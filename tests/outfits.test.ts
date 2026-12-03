/* The Outfits Showroom: shelves, order and anchors (app/outfits). */
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { outfits } from "@/lib/data";
import { SHELVES, shelfFor, showroomOrder } from "@/app/outfits/shelves";
import { buildCatalog } from "@/app/outfits/catalog";
import type { Cosmetic } from "@/app/outfits/types";

describe("the Outfits Showroom", () => {
  it("puts display themes and the collection item on the last shelf", () => {
    expect(shelfFor("Display Theme")).toBe("other");
    expect(shelfFor("Collection Item")).toBe("other");
    expect(SHELVES.at(-1)?.key).toBe("other");
    expect(SHELVES.at(-1)?.title).toBe("Everything else");
    expect(SHELVES.map((s) => s.key)).not.toContain("themes");
    expect(SHELVES.map((s) => s.key)).not.toContain("collection");
  });

  it("orders outfits newest first and keeps data order inside a version", () => {
    const o = (id: string, version: string) => ({ id, version }) as Cosmetic;
    expect(showroomOrder([o("a", "3.6"), o("b", "3.8"), o("c", "3.8"), o("d", "Launch")]).map((x) => x.id)).toEqual(["b", "c", "a", "d"]);
  });

  it("keeps every outfit id as an anchor the search can land on", () => {
    expect(
      buildCatalog()
        .map((i) => i.id)
        .sort(),
    ).toEqual(outfits.map((o) => o.id).sort());
  });

  it("folds the long shelves to two or three rows until opened", () => {
    // Bikes are wide cases, two across: 4 is two rows. Echo skins are four across: 12 is three.
    expect(SHELVES.find((s) => s.key === "bikes")?.preview).toBe(4);
    expect(SHELVES.find((s) => s.key === "echoes")?.preview).toBe(12);
  });

  it("never gives a shelf the id of a piece, so #id always means one thing", () => {
    const ids = new Set(outfits.map((o) => o.id));
    for (const s of SHELVES) expect(ids.has(s.key), s.key).toBe(false);
  });

  it("drops the gold: no piece or shelf carries its own colour", () => {
    for (const s of SHELVES) expect(s).not.toHaveProperty("color");
    for (const i of buildCatalog()) expect(i).not.toHaveProperty("color");
  });

  it("retires the Wardrobe's sheet", () => {
    expect(existsSync("app/outfits/outfits.css")).toBe(false);
  });
});
