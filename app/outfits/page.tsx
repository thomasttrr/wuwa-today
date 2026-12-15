import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { outfitsMeta, formatServerDate } from "@/lib/data";
import Showroom from "./Wardrobe";
import { buildCatalog, newestVersion } from "./catalog";
import { SHELVES } from "./shelves";
import "../guide-select.css";
import "./outfits-select.css";

export const metadata: Metadata = pageMeta({
  path: "/outfits",
  title: "Wuthering Waves outfits and cosmetics catalog",
  description: "The outfits, accessories, weapon skins, bike skins and Echo skins in Wuthering Waves, with the official art, who each is for and how to get it.",
});

const items = buildCatalog();
const shelves = SHELVES.filter((s) => items.some((i) => i.shelf === s.key));
const outfitCount = items.filter((i) => i.shelf === "outfits").length;

/* The Showroom: the outfits' art first, newest on top, then the rest of the
   catalog on shelves by kind. The guide's header, chips and sections come
   from app/guide-select.css; outfits-select.css holds the tiles. */
export default function OutfitsPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Outfits", path: "/outfits" }])} />
      <Showroom
        items={items}
        shelves={shelves}
        newest={newestVersion().toFixed(1)}
        sub={`${outfitCount} outfits, then ${items.length - outfitCount} skins, accessories and more.`}
        stamp={`Catalog verified ${formatServerDate(outfitsMeta.updatedAt)}. Art © Kuro Games. Where no official art exists anywhere, the tile says so instead of guessing.`}
      />
    </>
  );
}
