/* How sure a leak is: one scale for the Leaks page, News and the 4.0 tab on
   Banners, so a tag changes in one place. */

export type LeakTag = "Datamined" | "Repeated leak" | "Single leak" | "Speculation" | "In-game lore" | "Official";

// Aftermath: tones step down with the evidence instead of a rainbow. Solid
// sources read gold, repeated leaks ivory, single leaks grey, and
// speculation the one muted red (red stays rare on the site).
export const LEAK_TAG_COLORS: Record<LeakTag, string> = {
  Official: "#d9c49b",
  Datamined: "#d9c49b",
  "In-game lore": "#d9c49b",
  "Repeated leak": "#ece6da",
  "Single leak": "#a29c91",
  Speculation: "#c07a82",
};

/** Evidence strength out of 5, drawn as five bars. */
export const LEAK_TAG_STRENGTH: Record<LeakTag, number> = {
  Datamined: 5,
  "In-game lore": 5,
  Official: 5,
  "Repeated leak": 4,
  "Single leak": 2,
  Speculation: 1,
};
