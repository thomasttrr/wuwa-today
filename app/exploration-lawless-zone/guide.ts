import type { Guide } from "@/lib/guide";

/* The Lawless Zone 100%. Counts cross-checked Dec 30, 2026: WuWaBuild's
   Lawless Zone guide (Dec 30) and GachaCalculator's Sierra Buffalo
   checklist (Dec 28) agree on every objective count below. The chest
   total is GachaCalculator's count only and is labelled on the page. */

export const guide: Guide = {
  title: "The Lawless Zone exploration",
  sub: "Bounty country around Hawks' Roost. The listed objectives reach about 97 percent; the Bounties and Oddities poster scraps close the rest.",
  facts: [
    { value: "17", text: "Listed objectives before scraps: 4 Neon Beacons, 4 Treasure Spots, 3 Rain Curtain Races, 1 darts match, 3 Exile Bases and 2 Old Vaults." },
    { value: "4 of 10", text: "Poster scraps are enough for the last 3 percent. All ten still pay toward the bounty reward from Maggie Siringo." },
    { value: "67", text: "Supply Chests on GachaCalculator's count, second most in Sierra Buffalo. Single-source and unconfirmed; maps count slightly differently." },
    { value: "2", text: "Old Vaults, the most of any single area here. Each costs three Gift Passes, so six passes land in this zone." },
  ],
  sections: [
    {
      id: "objectives",
      chip: "Objectives",
      title: "What counts",
      kind: "rows",
      rows: [
        { lead: "Neon Beacons: 4", text: "Light them on the way through; the Treasure Spot route passes most of them." },
        { lead: "Treasure Spots: 4", text: "Crevice of the Sea near Tridacna Pass, Lantern Grotto on the underground map layer, north of Mount Promeus, and one more tracked from the progress list. Mechsuit attacks break the coral around the chests." },
        { lead: "Rain Curtain Races: 3", text: "Mount Promeus, Bronze Spine Trail, and west of Dreamcatcher Settlement; the third course crosses over Dust Plains and Battlefield Ruins." },
        { lead: "Buffalo Dartslingers: Bullseye: 1", text: "Win the area's darts match at its Dart Machine. It counts once for this bar." },
        { lead: "Exile Bases: 3", text: "Between Tridacna Pass and Bronze Spine Trail, above North Saltcoral Springs, and east of Sunken Deep. Beat the guards, destroy the base in the Mechsuit, and loot the chests inside." },
        { lead: "Old Vaults: 2", text: "Each opens with three Gift Passes from Flyer Cascades and ends with the Dome Caller quiz and a Premium Supply Chest. Cascades fly over South Saltcoral Springs, the west coast of Saltcoral Springs and Tridacna Pass." },
        { lead: "Poster scraps: 4 of 10", text: "Ten Bounties and Oddities scraps hide here, the most of any area. Four close the bar; the rest finish posters for Maggie Siringo's reward. Each scrap is a glowing paper pickup, no puzzle or key." },
      ],
    },
    {
      id: "at-a-glance",
      chip: "At a glance",
      title: "The bar at a glance",
      kind: "bars",
      rows: [
        { label: "Neon Beacons", value: 4, max: 17 },
        { label: "Treasure Spots", value: 4, max: 17 },
        { label: "Rain Curtain Races", value: 3, max: 17 },
        { label: "Darts match", value: 1, max: 17 },
        { label: "Exile Bases", value: 3, max: 17 },
        { label: "Old Vaults", value: 2, max: 17 },
      ],
      note: "Seventeen listed objectives take the bar to about 97 percent. Four of the ten poster scraps, which are not on this chart, earn the rest.",
    },
    {
      id: "route",
      chip: "Route",
      title: "A route that works",
      kind: "rows",
      rows: [
        { lead: "Treasure Spots", text: "The four spots, beacons lit on the way: about 43 percent." },
        { lead: "Races and darts", text: "The three Rain Curtain Races, then the Bullseye match: about 62 percent." },
        { lead: "Exile Bases", text: "The three bases: about 85 percent." },
        { lead: "Vaults, then scraps", text: "A Flyer Cascade loop for passes, both vaults: about 97 percent. Four poster scraps close it." },
      ],
      note: "Stuck at 97 percent means the scraps, not a missed chest: loose chests never counted for this bar. Compare your per-kind count in Exploration Progress first.",
    },
    {
      id: "chests",
      chip: "Chests",
      title: "Chests and Astrite",
      kind: "rows",
      rows: [
        { lead: "67 chests, unconfirmed", text: "GachaCalculator's area count. No second source publishes the same per-area split yet, and region totals differ by a few chests between maps, so treat 67 as a guide." },
        { lead: "Hidden spots", text: "The easy misses are the Lantern Grotto Treasure Spot, which sits on the underground layer, and scraps above buildings and watchtowers. The bounty board for Bounties and Oddities is at Hawks' Roost." },
        { lead: "Astrite", text: "No verified per-area Astrite total exists yet, so this page does not print one. Confirmed income here is chest Astrite by tier plus the 100 percent milestone's Lustrous Tide. Region context is on the [exploration hub](/exploration)." },
      ],
    },
    {
      id: "vault",
      chip: "Vault quiz",
      title: "Vault quiz and passes",
      kind: "rows",
      rows: [
        { lead: "West vault answer", text: "The vault at Bronze Spine Trail, by the large lake, asks why people still subscribe. Answer: CoLynch subscribers have impeccable taste." },
        { lead: "East vault answer", text: "The vault at Mount Promeus asks what the corporation does. Any answer counts there. At both vaults a wrong pick costs nothing; you choose again right away." },
        { lead: "Gift Passes here", text: "Six Flyer Cascades are counted in this area on GachaCalculator's map: the oval pond on the high ground, the pond below the ruins, the Crevice of the Sea channel and west of it, the bend in the waterway, and west of the long lake. Two vaults need six passes, so this area funds its own vaults." },
        { lead: "What the vaults pay", text: "A Premium Supply Chest each: 80 Old Bottle Caps apiece, 160 for the pair, toward the 1,200 that open the second stock of the shop in Old Eden." },
      ],
      note: "Quiz answers and cascade spots are from GachaCalculator's Old Vaults guide, single-source; vault places and costs agree with WuWaBuild.",
    },
  ],
  sources:
    "Sources: WuWaBuild's Lawless Zone 100% exploration guide, Dec 30, 2026 (objective list, locations, about 97 percent plus four scraps, route percentages); GachaCalculator's Sierra Buffalo checklist, Dec 28, 2026 (same objective counts including ten poster scraps and the darts match, 67 chests, milestone rewards), its Bounty Poster Scrap locations and its Old Vaults guide. Chest total single-source, labelled on the page. Checked Dec 30, 2026.",
};
