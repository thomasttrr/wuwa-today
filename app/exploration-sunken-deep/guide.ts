import type { Guide } from "@/lib/guide";

/* Sunken Deep 100%. Counts cross-checked Dec 30, 2026: WuWaBuild's Sunken
   Deep guide (Dec 30), GachaCalculator's Sierra Buffalo checklist
   (Dec 28) and a full video route agree on the objective counts below.
   The chest total is GachaCalculator's count only, labelled on the page. */

export const guide: Guide = {
  title: "Sunken Deep exploration",
  sub: "The underwater streets of Old Eden. The shortest bar of the four guides here: 11 objectives, no poster scraps, and one Treasure Spot with no icon.",
  facts: [
    { value: "11", text: "Objectives in total: 3 Neon Beacons, 4 Treasure Spots, 1 Rain Curtain Race, 1 darts match, 1 Trail Erase and 1 Old Vault." },
    { value: "27", text: "Supply Chests on GachaCalculator's count. Single-source and unconfirmed; maps count slightly differently." },
    { value: "0", text: "Poster scraps. Sunken Deep is the one area here with none, so nothing hides behind Bounties and Oddities." },
    { value: "3", text: "Exploration Quests to finish first: the Ballad of Ash and Salt set. Each pays 100 Astrite, and one unlocks Trail Erase." },
  ],
  sections: [
    {
      id: "objectives",
      chip: "Objectives",
      title: "What counts",
      kind: "rows",
      rows: [
        { lead: "Neon Beacons: 3", text: "Light them first; the way down is long and the Old Eden beacon is your start for both the race and the vault. The three beacons together are worth about 9 percent." },
        { lead: "Treasure Spots: 4", text: "In the sea south of South Saltcoral Springs, at Shadowed Alley on the east side of Old Eden, west of Tears Bay in the open sea by Buffalo Rock, and on the south-west coast. Dive in the Mechsuit and break the coral around the chests." },
        { lead: "The hidden spot", text: "The south-west coast spot has no icon: only a yellow target circle shows. Swim inside it and keep searching until the game says the Treasure Spot is discovered, then track it from the progress list." },
        { lead: "Rain Curtain Race: 1", text: "Starts at the north-west edge of Old Eden and is flown in the Mechsuit." },
        { lead: "Buffalo Dartslingers: Bullseye: 1", text: "The Dart Machine at Old Eden. Win the match once for the bar." },
        { lead: "Trail Erase: 1", text: "Archspring Depths, in the round basin. Use the Mechsuit frequency spotter, clear all the Mimetic Noise, then destroy the Mimetic Cores. It pays an Advanced Supply Chest." },
        { lead: "Old Vault: 1", text: "South of Old Eden. Shoot down a wandering Flyer Cascade for a Gift Pass set, insert the passes at the hatch, listen to the Dome Caller, answer the quiz, and open the Premium Supply Chest." },
      ],
    },
    {
      id: "at-a-glance",
      chip: "At a glance",
      title: "The bar at a glance",
      kind: "bars",
      rows: [
        { label: "Neon Beacons", value: 3, max: 11 },
        { label: "Treasure Spots", value: 4, max: 11 },
        { label: "Rain Curtain Race", value: 1, max: 11 },
        { label: "Darts match", value: 1, max: 11 },
        { label: "Trail Erase", value: 1, max: 11 },
        { label: "Old Vault", value: 1, max: 11 },
      ],
      note: "Eleven objectives, and that is the whole bar: no poster scraps, no relics, nothing held back for a second system.",
    },
    {
      id: "before",
      chip: "Before diving",
      title: "Before you dive",
      kind: "rows",
      rows: [
        { lead: "Finish Ballad of Ash and Salt", text: "The three Exploration Quests (The Sea with a Heart at Peace, The Clamor Beneath the Ruins, Before the Storm Season) open this area properly and unlock Trail Erase. A full video route of this area also starts from them." },
        { lead: "Bring the Mechsuit", text: "It dives without using stamina, breaks coral, flies the race and runs the Trail Erase spotter. Without the suit you cannot attack while diving; an Airsphere from the module wheel gives you a pocket to fight and gather in." },
        { lead: "Tidal Heritages", text: "A full video route collects 4 Tidal Heritages and 3 Flyer Cascades alongside the objectives. That collectible count is single-source, from the video route only, so treat it as a lead rather than a checklist." },
      ],
    },
    {
      id: "chests",
      chip: "Chests",
      title: "Chests and Astrite",
      kind: "rows",
      rows: [
        { lead: "27 chests, unconfirmed", text: "GachaCalculator's area count. A video route separately counts 7 standalone Supply Chests plus the chests inside the four Treasure Spots, the Trail Erase chest and the vault's Premium chest; the two counts use different groupings, so this page prints neither as a settled total." },
        { lead: "Astrite", text: "No verified per-area Astrite total exists yet, so this page does not print one. Confirmed: the three prerequisite quests pay 100 Astrite each, chests pay by tier, and 100 percent pays 1 Lustrous Tide. Region context is on the [exploration hub](/exploration)." },
      ],
    },
    {
      id: "vault",
      chip: "Vault quiz",
      title: "Vault quiz and passes",
      kind: "rows",
      rows: [
        { lead: "The answer", text: "The Dome Caller asks for the name of the flagship show. The correct answer is the honest one: I'm not sure. A wrong answer costs nothing either way; you choose again." },
        { lead: "Gift Passes here", text: "Three Flyer Cascades are counted for this area, all above the surface near Buffalo Rock, north of Coastal Bluffs, and in the coastal channel. Collect passes in the air first, then dive: the vault is underground, south of Old Eden." },
        { lead: "What the vault pays", text: "A Premium Supply Chest: 80 Old Bottle Caps, plus Shell Credits and upgrade materials. Its Prize Parade Stamp Card is one of the seven the final vault in Archspring Depths demands." },
      ],
      note: "Quiz answer and cascade spots are from GachaCalculator's Old Vaults guide, single-source; the vault's place and cost agree with WuWaBuild.",
    },
  ],
  sources:
    "Sources: WuWaBuild's Sunken Deep 100% exploration guide, Dec 30, 2026 (objective list, spot locations, hidden fourth spot, vault and race detail); GachaCalculator's Sierra Buffalo checklist, Dec 28, 2026 (same objective counts, 27 chests, milestone rewards, underwater notes); a full Sunken Deep video route on YouTube, Dec 2026 (quest prerequisites, Tidal Heritage and Flyer Cascade counts, chest groupings). Tidal Heritage count and chest total single-source, labelled on the page. Checked Dec 30, 2026.",
};
