import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { characters } from "@/lib/characters";
import { echoSetIcons, materialIcon, weaponIcon } from "@/lib/game-icons";
import { iconInitials } from "@/lib/resonator-page";
import { buildWeaponSearchItems } from "@/lib/search-index";

const exists = (src: string) => fs.existsSync(path.join(process.cwd(), "public", src));
const built = characters.filter((c) => c.build.ranked_weapons.length > 0);
const materials = [...new Set(built.flatMap((c) => [...(c.materials?.ascension ?? []), ...(c.materials?.forte ?? [])].map((m) => m.name)))];
const topWeapons = [...new Set(built.flatMap((c) => c.build.ranked_weapons.slice(0, 3).map((w) => w.name)))];
const sets = [...new Set(built.flatMap((c) => c.build.echo_sets.filter((e) => e.usage !== "placeholder").map((e) => e.name)))];

/** How much of the band 12 to 16% in from the edge is opaque: about 1 for an
 *  icon drawn inside a rarity frame or card, under 0.5 for a bare one. */
async function frameBand(src: string): Promise<number> {
  const { data, info } = await sharp(path.join(process.cwd(), "public", src)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const lo = Math.round(w * 0.12), hi = Math.round(w * 0.16);
  let band = 0, solid = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const m = Math.min(x, w - 1 - x, y, h - 1 - y);
      if (m < lo || m >= hi) continue;
      band++;
      if (data[(y * w + x) * 4 + 3] > 200) solid++;
    }
  }
  return solid / band;
}

describe("materialIcon", () => {
  it("finds a tiered material by its base name", () => {
    expect(materialIcon("LF / MF / HF / FF Exoswarm Core")).toBe("/images/items/ff-exoswarm-core.png");
    expect(materialIcon("Broken / Monowing / Polywing / Layered Wing Polarizer")).toBe("/images/items/layered-wing-polarizer.png");
    expect(materialIcon("Crude / Basic / Improved / Tailored Ring")).toBe("/images/items/tailored-ring.png");
    expect(materialIcon("Waveworn Residue 210 / 226 / 235 / 239")).toBe("/images/items/waveworn-residue-239.png");
    expect(materialIcon("Shell Credits")).toBe("/images/items/shell-credit.png");
    expect(materialIcon("Nothing we know")).toBeNull();
  });

  it("has no icon for Bloom of Hearkening, whose file held Bloodleaf Viburnum's art", () => {
    expect(materialIcon("Bloom of Hearkening")).toBeNull();
    expect(exists("/images/items/bloom-of-hearkening.png")).toBe(false);
    expect(materialIcon("Bloodleaf Viburnum")).toBe("/images/items/bloodleaf-viburnum.png");
  });

  it("covers every material a Resonator page lists, but Bloom of Hearkening", () => {
    for (const m of materials) {
      const src = materialIcon(m);
      if (src) expect(exists(src), `${m}: ${src}`).toBe(true);
    }
    expect(materials.filter((m) => !materialIcon(m))).toEqual(["Bloom of Hearkening"]);
  });
});

describe("weaponIcon", () => {
  it("finds a weapon's icon from its name", () => {
    expect(weaponIcon("Frostburn")).toBe("/images/weapons/frostburn.png");
    expect(weaponIcon("Daybreaker's Spine")).toBe("/images/weapons/daybreakers-spine.png");
    expect(weaponIcon("Lux & Umbra")).toBe("/images/weapons/lux-umbra.png");
    expect(weaponIcon("Rectifier#25")).toBe("/images/weapons/rectifier-25.png");
    expect(weaponIcon("Bloodpact's Pledge")).toBeNull();
  });

  it("covers every top-three weapon but the four with no file", () => {
    expect(topWeapons.filter((w) => !weaponIcon(w)).sort()).toEqual(["Amity Accord", "Bloodpact's Pledge", "Comet Flare", "Hollow Mirage"]);
  });

  it("gives every signature weapon in search an image that exists", () => {
    for (const s of buildWeaponSearchItems()) {
      if (s.label === "Bloodpact's Pledge") continue;
      expect(s.image, s.label).toBeTruthy();
      expect(exists(s.image!), s.label).toBe(true);
    }
  });
});

describe("echoSetIcons", () => {
  it("gives a pair of sets one icon each, and skips a part that is not a set", () => {
    expect(echoSetIcons("Crown of Valor + Lamp of Nether Road")).toEqual([
      { name: "Crown of Valor", src: "/images/echoes/crown-of-valor.webp" },
      { name: "Lamp of Nether Road", src: "/images/echoes/lamp-of-nether-road.webp" },
    ]);
    expect(echoSetIcons("Gusts of Welkin or Windward Pilgrimage").map((i) => i.src)).toEqual([
      "/images/echoes/gusts-of-welkin.webp",
      "/images/echoes/windward-pilgrimage.webp",
    ]);
    expect(echoSetIcons("Law of Harmony (3pc) + Energy Regen (2pc)").map((i) => i.name)).toEqual(["Law of Harmony"]);
    expect(echoSetIcons("Flamewing's Shadow + Molten Rift").map((i) => i.src)).toEqual([
      "/images/echoes/flamewings-shadow.webp",
      "/images/echoes/molten-rift.webp",
    ]);
  });

  it("finds at least one icon for every set a build names", () => {
    for (const s of sets) expect(echoSetIcons(s).length, s).toBeGreaterThan(0);
  });
});

describe("iconInitials", () => {
  it("takes the first letters of the first two words that count", () => {
    expect(iconInitials("Bloom of Hearkening")).toBe("BH");
    expect(iconInitials("Bloodpact's Pledge")).toBe("BP");
    expect(iconInitials("Stonard")).toBe("S");
  });
});

describe("the icons a Resonator page shows", () => {
  it("draws none inside a rarity frame or card, so every tile matches", async () => {
    const srcs = [...new Set([...materials.map(materialIcon), ...topWeapons.map(weaponIcon)].filter((s): s is string => !!s))];
    const framed: string[] = [];
    for (const s of srcs) if ((await frameBand(s)) > 0.9) framed.push(s);
    expect(framed).toEqual([]);
  }, 30_000);
});
