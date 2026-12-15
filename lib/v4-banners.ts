/* The leaked 4.0 banner order, as the Leaks page reports it: the 4.0 tab on
   Banners and the rerun tracker read it from here. Kuro hasn't announced
   the order; when it does, the phases go into banners.json and this file
   goes. */

import type { LeakTag } from "./leak-tags";

export interface V4Five {
  name: string;
  element: string;
  weapon: string;
  isNew: boolean;
  /** Extra line after the kit, for the new characters. */
  note?: string;
}

export interface V4Phase {
  /** "Phase 1, from Tue Dec 22". */
  label: string;
  /** "4.0 Phase 1": the rerun tracker's tag text. */
  short: string;
  tag: LeakTag;
  sub?: string;
  five: V4Five[];
  four: string[];
}

/** The version the leaked lineup below is for. */
export const V4_VERSION = "4.0";

export const V4_PHASES: V4Phase[] = [
  {
    label: "Phase 1, from Tue Dec 22",
    short: "4.0 Phase 1",
    tag: "Repeated leak",
    sub: "Confirmed at the December 11 preview broadcast.",
    five: [
      { name: "Anna", element: "Fusion", weapon: "Rectifier", isNew: true, note: "Kuro showed her full kit at the Dec 11 broadcast." },
      { name: "Aemeath", element: "Fusion", weapon: "Sword", isNew: false },
      { name: "Mornye", element: "Fusion", weapon: "Broadblade", isNew: false },
    ],
    four: ["Chixia", "Mortefi", "Lumi"],
  },
  {
    label: "Phase 2, from Thu Jan 14",
    short: "4.0 Phase 2",
    tag: "Repeated leak",
    five: [
      { name: "Lucielle", element: "Spectro", weapon: "Pistols", isNew: true, note: "Kuro showed her full kit at the Dec 11 broadcast." },
      { name: "Qingxiao", element: "Aero", weapon: "Sword", isNew: false },
      { name: "Denia", element: "Fusion", weapon: "Rectifier", isNew: false },
    ],
    four: ["Aalto", "Yangyang", "Buling"],
  },
];

export const V4_WEAPONS: { tag: LeakTag; sub: string; rows: { name: string; meta: string }[] } = {
  tag: "Datamined",
  sub: "From the 4.0 beta, so numbers can change.",
  rows: [
    { name: "Nightmare’s Desire", meta: "5★ Rectifier, for Anna. 588 ATK, 24.3% Crit Rate." },
    { name: "Meow", meta: "5★ Pistols, for Lucielle. 413 ATK, 77.04% Energy Regen." },
  ],
};

/** "4.0 Phase 1" for a rerun the leak puts on a 4.0 banner, else null. */
export function v4LeakFor(name: string): string | null {
  for (const p of V4_PHASES) if (p.five.some((c) => c.name === name && !c.isNew)) return p.short;
  return null;
}

/** Rerun name → leaked phase, for the rerun tracker. */
export const v4Leaks = (): Record<string, string> =>
  Object.fromEntries(V4_PHASES.flatMap((p) => p.five.filter((c) => !c.isNew).map((c) => [c.name, p.short])));
