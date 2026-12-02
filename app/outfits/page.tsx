import type { Metadata } from "next";
import { outfitsMeta, formatServerDate } from "@/lib/data";
import Showroom from "./Wardrobe";
import { buildCatalog, newestVersion } from "./catalog";
import { SHELVES } from "./shelves";
import "../guide-select.css";
import "./outfits-select.css";

export const metadata: Metadata = {
  title: "Wuthering Waves outfits and cosmetics: the complete catalog",
  description:
    "Every outfit, accessory, weapon skin, bike skin and Echo skin in Wuthering Waves, with the official art, who it is for and how to get it.",
  alternates: { canonical: "/outfits" },
};

const items = buildCatalog();
const shelves = SHELVES.filter((s) => items.some((i) => i.shelf === s.key));
const outfitCount = items.filter((i) => i.shelf === "outfits").length;

/* The Showroom: the outfits' art first, newest on top, then the rest of the
   catalog on shelves by kind. The guide's header, chips and sections come
   from app/guide-select.css; outfits-select.css holds the tiles. */
export default function OutfitsPage() {
  return (
    <Showroom
      items={items}
      shelves={shelves}
      newest={newestVersion().toFixed(1)}
      sub={`${outfitCount} outfits, then ${items.length - outfitCount} skins and bits.`}
      stamp={`Catalog verified ${formatServerDate(outfitsMeta.updatedAt)}. Art © Kuro Games. Where no official art exists anywhere, the tile says so instead of guessing.`}
    />
  );
}
