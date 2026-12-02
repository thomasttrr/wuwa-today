/** Resonance element palette (Option A). Tones halfway between candy and the
 * game's own hues, each at 6.5:1 or more on the slate ink: they drive the site-wide `--el` accent (Home's hero pick sets it
 * on <html>, character pages override it via <ElementTheme>), and dots, rings
 * and pills read it directly. */
export const ELEMENT_COLORS: Record<string, string> = {
  Spectro: "#efc84d",
  Havoc: "#ec73a0",
  Aero: "#47d0a3",
  Fusion: "#f58d56",
  Glacio: "#7ec5f1",
  Electro: "#bb9bf2",
};

export const ELEMENT_FALLBACK = "#a7a9b4";

/** Element color for a tile/hero, falling back to neutral gray. */
export function elementColor(element: string): string {
  return ELEMENT_COLORS[element] ?? ELEMENT_FALLBACK;
}
