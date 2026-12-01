/** Resonance element palette (Option A). Bright, saturated tones that read on
 * pure black: they drive the site-wide `--el` accent (Home's hero pick sets it
 * on <html>, character pages override it via <ElementTheme>), and dots, rings
 * and pills read it directly. */
export const ELEMENT_COLORS: Record<string, string> = {
  Spectro: "#ffd23d",
  Havoc: "#ff7eb3",
  Aero: "#4fe3ad",
  Fusion: "#ff9a5c",
  Glacio: "#8fd4ff",
  Electro: "#c9a8ff",
};

export const ELEMENT_FALLBACK = "#a7a9b4";

/** Element color for a tile/hero, falling back to neutral gray. */
export function elementColor(element: string): string {
  return ELEMENT_COLORS[element] ?? ELEMENT_FALLBACK;
}
