/** Shapes shared by the outfits page (server) and the Showroom (client).
 *  No JSON imports here, so nothing from data/ leaks into the client bundle. */

export type ShelfKey = "outfits" | "accessories" | "weapons" | "bikes" | "echoes" | "flight" | "other";

export interface Shelf {
  key: ShelfKey;
  title: string;
  /** One line under the shelf title. */
  blurb: string;
  /** "wide" = 4:3 tiles two across for landscape art, "square" = 1:1 tiles four across. */
  shape: "wide" | "square";
  /** Show this many and an "All <n>" button that opens the shelf in place. */
  preview?: number;
}

export interface Cosmetic {
  id: string;
  name: string;
  character: string;
  characterSlug: string | null;
  kind: string;
  /** Raw version string from the data, shown as-is in the quick look. */
  version: string;
  /** "3.8" when the version is a plain number, else null (tag hidden). */
  versionShort: string | null;
  isNew: boolean;
  availability: string;
  description: string;
  image: string | null;
  /** Smaller variant for tiles and phones, when one was generated. */
  thumb: string | null;
  imageAlt: string;
  imageCredit: string;
  sources: { url: string; host: string }[];
  shelf: ShelfKey;
}
