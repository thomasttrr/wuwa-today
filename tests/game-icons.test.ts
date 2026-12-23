import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { characters } from "@/lib/characters";
import { echoSetIcons, materialIcon, setNames, SONATA_SETS, weaponIcon } from "@/lib/game-icons";
import { iconInitials } from "@/lib/resonator-page";
import { buildWeaponSearchItems } from "@/lib/search-index";

const exists = (src: string) => fs.existsSync(path.join(process.cwd(), "public", src));
const built = characters.filter((c) => c.build.ranked_weapons.length > 0);
const materials = [...new Set(built.flatMap((c) => [...(c.materials?.ascension ?? []), ...(c.materials?.forte ?? [])].map((m) => m.name)))];
const topWeapons = [...new Set(built.flatMap((c) => c.build.ranked_weapons.slice(0, 3).map((w) => w.name)))];
const sets = [...new Set(built.flatMap((c) => c.build.echo_sets.filter((e) => e.usage !== "placeholder").map((e) => e.name)))];

/** How much of the band 12 to 16% in from the edge is opaque: about 1 for an
 *  icon drawn inside a rarity frame or card, under 0.5 for a bare one. */
/** An image's alpha channel alone (one byte per pixel), with its size. */
async function alphaOf(file: string) {
  const { data, info } = await sharp(file).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

async function frameBand(src: string): Promise<number> {
  const { data, w, h } = await alphaOf(path.join(process.cwd(), "public", src));
  const lo = Math.round(w * 0.12), hi = Math.round(w * 0.16);
  let band = 0, solid = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const m = Math.min(x, w - 1 - x, y, h - 1 - y);
      if (m < lo || m >= hi) continue;
      band++;
      if (data[y * w + x] > 200) solid++;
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

  it("covers every material a Resonator page lists, but the known icon gaps", () => {
    for (const m of materials) {
      const src = materialIcon(m);
      if (src) expect(exists(src), `${m}: ${src}`).toBe(true);
    }
    expect(materials.filter((m) => !materialIcon(m)).sort()).toEqual(["\"Blood and Marrow\"", "Bloom of Hearkening", "Cagebreaker's Slough", "LF / MF / HF / FF Warborn Core", "Rain-Etched Stone series", "To Tomorrow"].sort());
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

  it("covers every top-three weapon but the five with no file", () => {
    expect(topWeapons.filter((w) => !weaponIcon(w)).sort()).toEqual(["Amity Accord", "Bloodpact's Pledge", "Comet Flare", "Hollow Mirage", "Nightmare's Desire"]);
  });

  it("gives every signature weapon in search an image that exists", () => {
    for (const s of buildWeaponSearchItems()) {
      if (s.label === "Bloodpact's Pledge" || s.label === "Nightmare's Desire") continue;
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

  it("never gives a set an echo's art from the shared folder", () => {
    expect(exists("/images/echoes/glommoth.webp")).toBe(true);
    expect(echoSetIcons("Glommoth")).toEqual([]);
    expect(echoSetIcons("Molten Rift or Glommoth").map((i) => i.name)).toEqual(["Molten Rift"]);
    for (const s of SONATA_SETS) expect(exists(`/images/echoes/${s.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-")}.webp`), s).toBe(true);
  });

  it("keeps a set whose own name holds \"or\" whole", () => {
    const sets = new Set(["Sword or Shield", "Molten Rift"]);
    expect(setNames("Sword or Shield (5pc) + Molten Rift", sets)).toEqual(["Sword or Shield", "Molten Rift"]);
    expect(setNames("Molten Rift or Sword or Shield", sets)).toEqual(["Molten Rift", "Sword or Shield"]);
    expect(setNames("Gusts of Welkin or Windward Pilgrimage", SONATA_SETS)).toEqual(["Gusts of Welkin", "Windward Pilgrimage"]);
  });

  it("finds at least one icon for every set a build names, but Thorns of Ambition", () => {
    for (const s of sets) if (s !== "Thorns of Ambition") expect(echoSetIcons(s).length, s).toBeGreaterThan(0);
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
    const bands = await Promise.all(srcs.map(frameBand));
    expect(srcs.filter((_s, i) => bands[i] > 0.9)).toEqual([]);
  }, 30_000);
});

/** The icons cleaned out of their in-game frames (ebf158c), then defringed. */
const CLEANED = [
  "items/afterlife.png", "items/dreamless-feather.png", "items/ff-exoswarm-core.png", "items/ff-howler-core.png",
  "items/ff-mech-core.png", "items/forged-empyreans-sigh.png", "items/forget-me-not.png", "items/layered-wing-polarizer.png",
  "weapons/lullaby.png", "items/melodic-string.png", "items/miasmic-branch.png", "items/remnant-of-the-wheel.png",
  "items/reverb-combustor.png", "items/reverie-lily.png", "items/rimewisp.png", "items/shell-credit.png",
  "items/suncoveters-reach.png", "items/we-who-question.png",
];

/** Visible pixels in 4-connected islands smaller than 12: the frame's dot texture left behind. */
async function specks(src: string): Promise<number> {
  const { data, w: W, h } = await alphaOf(path.join("public", "images", src));
  const N = W * h;
  const on = (i: number) => data[i] > 24;
  const seen = new Uint8Array(N);
  let n = 0;
  for (let s = 0; s < N; s++) {
    if (!on(s) || seen[s]) continue;
    const comp = [s];
    seen[s] = 1;
    for (let k = 0; k < comp.length; k++) {
      const i = comp[k], x = i % W;
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W])
        if (j >= 0 && j < N && on(j) && !seen[j]) { seen[j] = 1; comp.push(j); }
    }
    if (comp.length < 12) n += comp.length;
  }
  return n;
}

describe("the cleaned item icons", () => {
  it("keep no specks of the frame's dot texture around the art", async () => {
    const counts = await Promise.all(CLEANED.map(specks));
    CLEANED.forEach((src, i) => expect(counts[i], src).toBe(0));
  });
});

/** The visible badge's box in a Sonata set icon: alpha over 24 counts. */
async function badgeBox(src: string) {
  const { data, w, h } = await alphaOf(path.join("public", src));
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (data[y * w + x] <= 24) continue;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return { w, h, x0, y0, x1, y1 };
}

describe("the Sonata set icons", () => {
  // They came from three batches (158px full-bleed, 128px with a margin, 76px),
  // so in the 40px tile some badges touched its edges and others didn't.
  // A new set icon that fails this: run node scripts/make-set-icons.mjs.
  it("share one frame: 128px square, the badge centred with a 4px margin", async () => {
    const icons = [...SONATA_SETS].flatMap((name) => echoSetIcons(name));
    expect(icons.length).toBeGreaterThan(30);
    const boxes = await Promise.all(icons.map(({ src }) => badgeBox(src)));
    for (const [i, { src }] of icons.entries()) {
      const b = boxes[i];
      expect([b.w, b.h], src).toEqual([128, 128]);
      for (const m of [b.x0, b.y0, 127 - b.x1, 127 - b.y1]) {
        expect(m, `${src} margin`).toBeGreaterThanOrEqual(3);
        expect(m, `${src} margin`).toBeLessThanOrEqual(5);
      }
    }
  });
});
