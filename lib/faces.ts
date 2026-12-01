/* A character's face for a team row: name, element stripe, the square icon
   (cropped by CSS to the face) and the link to their page. Server-side: it
   reads the character data, so pages resolve faces and pass them down. */

import { getCharacter } from "@/lib/characters";
import { elementColor } from "@/lib/elements";

export interface Face {
  slug: string;
  name: string;
  element: string;
  /** The element's colour, for the stripe. */
  color: string;
  /** The 500px icon in public/images/chars. */
  src: string;
  href: string;
}

export function faceFor(slug: string): Face | null {
  const c = getCharacter(slug);
  if (!c) return null;
  const element = c.profile.element;
  return {
    slug,
    name: c.name,
    element,
    color: elementColor(element),
    src: `/images/chars/${slug}.webp`,
    href: `/characters/${slug}`,
  };
}

/** Faces by slug, for the slugs the data knows. */
export function facesFor(slugs: readonly string[]): Record<string, Face> {
  const out: Record<string, Face> = {};
  for (const slug of slugs) {
    if (out[slug]) continue;
    const face = faceFor(slug);
    if (face) out[slug] = face;
  }
  return out;
}
