/* The Showroom's shelves and order. Client-safe: no data imports. */
import type { Cosmetic, Shelf, ShelfKey } from "./types";

/** Shelf order and copy. Outfits first; the odd kinds share the last shelf. */
export const SHELVES: Shelf[] = [
  { key: "outfits", title: "Outfits", blurb: "Full costume changes for Resonators, deluxe and signature.", shape: "wide" },
  { key: "accessories", title: "Accessories", blurb: "Hats, ribbons and trinkets made for one Resonator, worn on top of their outfit.", shape: "square" },
  { key: "weapons", title: "Weapon skins", blurb: "New looks for a Resonator's weapon. Stats stay the same.", shape: "square" },
  { key: "flight", title: "Gliders and wings", blurb: "Traversal cosmetics for gliding and flight.", shape: "square" },
  { key: "echoes", title: "Echo skins", blurb: "Alternate looks for the Echoes you summon in combat.", shape: "square", preview: 12 },
  { key: "bikes", title: "Bike skins", blurb: "Liveries for the Expedition Motorbike.", shape: "wide", preview: 4 },
  { key: "other", title: "Everything else", blurb: "Display themes, keepsakes and one-offs.", shape: "square" },
];

/** Which shelf a data `kind` sits on. */
export function shelfFor(kind: string): ShelfKey {
  if (kind.endsWith("Outfit")) return "outfits";
  switch (kind) {
    case "Accessory":
      return "accessories";
    case "Weapon Skin":
      return "weapons";
    case "Bike Skin":
      return "bikes";
    case "Phantom Echo Skin":
      return "echoes";
    case "Glider Skin":
    case "Wing Skin":
      return "flight";
    default:
      return "other";
  }
}

/** "3.8" as 3.8; anything else ("Launch") sorts after every numbered version. */
export const versionNum = (v: string) => (/^\d+\.\d+$/.test(v) ? parseFloat(v) : -1);

/** Newest version first; pieces from one version keep the data's order. */
export function showroomOrder(items: readonly Cosmetic[]): Cosmetic[] {
  return items
    .map((item, i) => ({ item, i, v: versionNum(item.version) }))
    .sort((a, b) => b.v - a.v || a.i - b.i)
    .map((x) => x.item);
}
