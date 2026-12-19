/* The Showroom's items, built from data/outfits.json at build time.
   Server-only: reads the file system for generated thumbnails. */
import { existsSync } from "node:fs";
import path from "node:path";
import { outfits } from "@/lib/data";
import { getCharacter } from "@/lib/characters";
import { isHttpsUrl, sourceHost } from "@/lib/url";
import { shelfFor, versionNum } from "./shelves";
import type { Cosmetic } from "./types";

/** A generated "-w480" sibling, when scripts/make-outfit-thumbs.mjs made one. */
function thumbOf(image: string | null): string | null {
  if (!image) return null;
  const thumb = image.replace(/\.webp$/, "-w480.webp");
  return thumb !== image && existsSync(path.join(process.cwd(), "public", thumb)) ? thumb : null;
}

/** The newest numbered version in the catalog, e.g. 3.8. */
export function newestVersion(): number {
  return Math.max(...outfits.map((o) => versionNum(o.version)));
}

/** Every piece, in the data's order, mapped for the Showroom. */
export function buildCatalog(): Cosmetic[] {
  const newest = newestVersion();
  return outfits.map((o) => {
    const char = o.characterSlug ? getCharacter(o.characterSlug) : undefined;
    const image = o.image || null;
    return {
      id: o.id,
      name: o.name,
      character: o.character,
      characterSlug: o.characterSlug && char ? o.characterSlug : null,
      kind: o.kind,
      version: o.version,
      versionShort: /^\d+\.\d+$/.test(o.version) ? o.version : null,
      isNew: versionNum(o.version) === newest,
      availability: o.availability,
      description: o.description,
      image,
      thumb: thumbOf(image),
      imageAlt: o.imageAlt,
      imageCredit: o.imageCredit,
      sources: (o.sources ?? []).filter(isHttpsUrl).map((url) => ({ url, host: sourceHost(url) })),
      shelf: shelfFor(o.kind),
    };
  });
}
