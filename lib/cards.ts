/* Official character cards in a strip (Version's seven, Leaks' cast). A
   Resonator with no published card gets a plain card in their colour. */

import { elementColor } from "./elements";
import type { LeakTag } from "./leak-tags";

export interface StripCard {
  name: string;
  /** The official card under public/, or null when none is out. */
  art: string | null;
  alt: string;
  element: string | null;
  /** What the sheet shows when the card is tapped. */
  lines: { label: string; text: string; tag?: LeakTag }[];
}

export type CardFace = { kind: "art"; src: string; alt: string } | { kind: "plain"; color: string; name: string };

export function cardFace(c: StripCard): CardFace {
  if (c.art) return { kind: "art", src: c.art, alt: c.alt };
  return { kind: "plain", color: elementColor(c.element ?? ""), name: c.name };
}
