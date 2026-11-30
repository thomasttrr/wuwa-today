import { outfits } from "./data";

/*
 * lookbook.ts — the outfit art featured on the home page. Official art only
 * (data/outfits.json), adult-presenting characters only (DESIGN.md, Images),
 * each cropped to a 3:4 portrait of the 16:9 key art around her: `fx`/`fy`
 * are her centre as fractions of the art, `z` how far the crop zooms in
 * (1 = the art's full height). Crops checked by eye; the frame never shows
 * an empty edge (app/home.css clamps it).
 */

/** Characters who may be featured in glamour placements. tests/tide.test.ts enforces it. */
export const FEATURE_OK = new Set([
  "hiyuki",
  "mornye",
  "zani",
  "changli",
  "carlotta",
  "jinhsi",
  "sanhua",
  "spectro-rover",
  "camellya",
  "shorekeeper",
  "cantarella",
  "phrolova",
  "augusta",
  "galbrena",
  "ciaccona",
  "hsin",
  "yinlin",
  "zhezhi",
  "cartethyia",
  "lucilla",
]);

export interface Crop {
  fx: number;
  fy: number;
  z: number;
}

export const LOOKBOOK_PICKS: ({ id: string } & Crop)[] = [
  { id: "lune-noire", fx: 0.62, fy: 0.5, z: 1.35 },
  { id: "laurel-nymph", fx: 0.56, fy: 0.5, z: 1.8 },
  { id: "downtown-repose", fx: 0.65, fy: 0.4, z: 1.3 },
  { id: "peach-blossom", fx: 0.62, fy: 0.55, z: 1.4 },
  { id: "splashing-summer", fx: 0.6, fy: 0.35, z: 1.4 },
  { id: "exorcistic-adjuration", fx: 0.86, fy: 0.5, z: 1.15 },
  { id: "plush-dream", fx: 0.74, fy: 0.55, z: 1.5 },
  { id: "perpetual-spark", fx: 0.28, fy: 0.38, z: 1.45 },
];

export interface LookbookItem {
  id: string;
  name: string;
  character: string;
  slug: string;
  kind: string;
  image: string;
  alt: string;
  crop: Crop;
  /** "2,480 Lunite", or "Free" — from the outfit's availability line. */
  price: string | null;
  version: string;
}

/** Price as the store lists it: the first Lunite figure, or "Free". */
export function outfitPrice(availability: string): string | null {
  if (/^free\b/i.test(availability.trim())) return "Free";
  const m = availability.match(/([\d,]+)\s+Lunite/);
  return m ? `${m[1]} Lunite` : null;
}

export function lookbook(): LookbookItem[] {
  const byId = new Map(outfits.map((o) => [o.id, o]));
  return LOOKBOOK_PICKS.flatMap(({ id, ...crop }) => {
    const o = byId.get(id);
    if (!o || !o.image || !o.characterSlug || !FEATURE_OK.has(o.characterSlug)) return [];
    return [
      {
        id,
        name: o.name,
        character: o.character ?? "",
        slug: o.characterSlug,
        kind: o.kind,
        image: o.image,
        alt: o.imageAlt ?? `Official art for ${o.name}`,
        crop,
        price: outfitPrice(o.availability ?? ""),
        version: o.version,
      },
    ];
  });
}
