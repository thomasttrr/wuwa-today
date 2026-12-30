/**
 * glossary.ts — the plain-words glossary, by group.
 *
 * Rendered by /glossary (each term at #term-<slug>) and indexed by the
 * search palette.
 */
export interface GlossaryGroup {
  title: string;
  /** [term, plain-words definition] */
  terms: [string, string][];
}

export const GLOSSARY: GlossaryGroup[] = [
  {
    title: "Jobs in a team",
    terms: [
      ["Main DPS", "The main damage dealer. This is the character who stays in the fight and does most of the damage."],
      ["Sub-DPS", "The second damage dealer. They come in, help out, and step back so the main damage dealer can return."],
      ["Support", "The helper. They heal the team, shield it, or make the rest of the team stronger."],
      ["Unison", "A special swap state (a golden glow on the character's icon). Switching a Unison character out fires their farewell skill and the next character's entry skill at the same time, without spending the team's swap meter. Partners who answer the swap build Unison Boon: +3% team damage per stack. Hsin, Suoming, Jinhsi, and Lily play around it."],
    ],
  },
  {
    title: "The numbers",
    terms: [
      ["ATK", "Attack power. Bigger hits start here."],
      ["ATK%", "Attack power as a percentage boost, added on top of what the character already has."],
      ["HP", "Health. How much damage a character can take before falling."],
      ["HP%", "Health as a percentage boost, added on top of what the character already has."],
      ["DEF", "Defense. It lowers the damage a character takes."],
      ["Crit Rate", "How often hits land as extra-strong hits. Higher means it happens more often."],
      ["Crit DMG", "How much harder those extra-strong hits land."],
      ["Healing Bonus", "Makes healing stronger."],
      ["Energy Regen", "How fast a character gets their biggest special attack back."],
    ],
  },
  {
    title: "Damage words",
    terms: [
      ["Elemental DMG Bonus", "Extra damage for attacks of one element. Havoc DMG Bonus means extra damage for Havoc attacks, Glacio DMG Bonus for Glacio attacks, and so on."],
      ["Basic ATK DMG Bonus", "Extra damage for normal attacks."],
      ["Heavy ATK DMG Bonus", "Extra damage for heavy attacks."],
      ["Resonance Skill DMG", "Extra damage for the character's skill attack."],
      ["Resonance Liberation DMG", "Extra damage for the character's biggest special attack."],
      ["Negative Status", "A weakening effect that certain attacks stick on an enemy. Four elements have one so far (below). They also chew through a boss's Vibration Strength fast, which is why the Calamity Effigy fight rewards bringing them."],
      ["Electro Flare", "Electro's Negative Status. Stacks up to 10 and weakens the enemy's attack power (up to −10%). Applied by Hsin, Electro Rover, and Buling."],
      ["Havoc Bane", "Havoc's Negative Status. Its stacks build up on their own; at full stacks it bursts for Havoc damage and spreads to nearby enemies. Yangyang: Xuanling's whole kit is built on it."],
      ["Glacio Chafe", "Glacio's Negative Status. Each stack deals Glacio damage and slows the enemy; at 10 stacks the target freezes solid. Applied by Suisui, Lucilla, and Hiyuki."],
      ["Tune Break", "Breaking an enemy's Off-Tune meter. Tune Break Boost makes that break hit harder and feeds buffs that scale with it."],
      ["Tune Rupture", "A Tune mode built around applying Tune Rupture Shifting, then cashing it in for amplified damage. Aemeath and Anna (in Rupture mode) play around it."],
      ["Tune Concord", "The Tune mode added in Version 4.0: inflict Tune Concord Shifting, or respond to Tune Concord Interfered, to deal extra damage over time that ignores enemy DEF. Anna buffs Basic Attack carries in Concord mode; Lucielle answers both modes. Full guide: [Tune Concord](/tune-concord)."],
      ["Tune Strain", "A Tune mode built around Tune Strain Shifting and sustained pressure. Anna has no Strain mode, so Strain teams are not her home."],
      ["Spectro Frazzle", "Spectro's Negative Status. It deals Spectro damage over time and burns one of its own stacks away with each tick. Applied by Spectro Rover, Phoebe, and Zani."],
    ],
  },
  {
    title: "Echoes",
    terms: [
      ["Echo", "A creature you collect and equip. Each character wears five echoes."],
      ["Echo set", "A matching group of echoes. Wearing a full set gives a bonus."],
      ["Main Echo", "The first echo in the set. It gives you an extra skill to use in a fight."],
      ["Cost", "The size of an echo. Bigger echoes go in bigger slots. A full set is usually one 4-cost, two 3-cost, and two 1-cost echoes."],
      ["pc", "Short for pieces. A 5-pc set means five matching echoes."],
    ],
  },
  {
    title: "Other words",
    terms: [
      ["BiS", "Short for best in slot. It means the best choice for that spot."],
      ["Signature weapon", "The weapon made for that character. It usually fits them best."],
      ["Forte", "A character's skill tree. You spend materials to make their skills stronger."],
      ["Resonance Chain", "Extra copies of a character (S1 to S6). Each copy unlocks a new passive or skill upgrade."],
      ["Intro", "What happens when a character enters the fight."],
      ["Outro", "What happens when a character leaves the fight and the next one comes in. Some characters give the next one a boost as they leave."],
    ],
  },
];

/** "Crit Rate" → "crit-rate", "ATK%" → "atk-pct" (so it differs from "ATK"); the anchor is #term-<slug>. */
export function termSlug(term: string): string {
  return term
    .replace(/%/g, " pct")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
