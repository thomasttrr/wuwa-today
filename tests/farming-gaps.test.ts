import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { materialIcon } from "@/lib/game-icons";
import { resonatorProps } from "@/lib/resonator-props";

/* Improvement #7 (Dec 2026): Qingxiao and Electro Rover had no Farming
   section. Muse researched both (two sources per number, data/SOURCES.md
   2026-12-03); every Rover shares ascension, so Electro Rover's comes from
   Spectro Rover's verified list. */

const record = (slug: string) => JSON.parse(fs.readFileSync(`data/characters/${slug}.json`, "utf8"));

describe("farming for Qingxiao and Electro Rover", () => {
  it.each(["qingxiao", "electro-rover"])("%s shows ascension and Forte, with an icon on every material", (slug) => {
    const farming = resonatorProps(slug)!.farming;
    expect(farming.map((f) => f.head)).toEqual(["Ascension", "Forte"]);
    const missing = farming.flatMap((f) => f.items).filter((i) => !i.icon).map((i) => i.name);
    expect(missing).toEqual([]);
  });

  it("gives Qingxiao the Calamity Effigy drop and Blade Blossom", () => {
    const names = record("qingxiao").materials.ascension.map((m: { name: string }) => m.name);
    expect(names).toContain("Forged Empyrean's Sigh");
    expect(names).toContain("Blade Blossom");
    expect(materialIcon("Blade Blossom")).toBe("/images/items/blade-blossom.png");
  });

  it("gives Electro Rover the Rovers' shared ascension and her own Forte", () => {
    const electro = record("electro-rover").materials;
    expect(electro.ascension).toEqual(record("spectro-rover").materials.ascension);
    expect(electro.forte.map((m: { name: string }) => m.name)).toContain("Broken / Monowing / Polywing / Layered Wing Polarizer");
  });
});
