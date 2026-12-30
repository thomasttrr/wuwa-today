import type { Guide } from "@/lib/guide";

/* Saltcoral Springs 100%. Counts cross-checked Dec 30, 2026: WuWaBuild's
   Saltcoral Springs guide (Dec 30) and GachaCalculator's Sierra Buffalo
   checklist (Dec 28) agree on every objective count below. The chest
   total is GachaCalculator's count only and is labelled on the page. */

export const guide: Guide = {
  title: "Saltcoral Springs exploration",
  sub: "The first big area of Sierra Buffalo and its richest chest field. The listed objectives reach 99 percent; one poster scrap closes the bar.",
  facts: [
    { value: "20", text: "Listed objectives: 4 Neon Beacons, 5 Treasure Spots, 3 Rain Curtain Races, 3 Trail Erase, 4 Exile Bases and 1 Old Vault." },
    { value: "99%", text: "Where the listed objectives leave you. One of the six Bounties and Oddities poster scraps in the area earns the last point." },
    { value: "93", text: "Supply Chests on GachaCalculator's count, the most of any Sierra Buffalo area. Single-source and unconfirmed; maps count slightly differently." },
    { value: "1", text: "Exploration Quest counts for this bar: Before the Storm Season, which starts here with Lucielle and pays 100 Astrite." },
  ],
  sections: [
    {
      id: "objectives",
      chip: "Objectives",
      title: "What counts",
      kind: "rows",
      rows: [
        { lead: "Neon Beacons: 4", text: "Light these first; they are your fast travel for everything else. The Resonance Nexus in North Saltcoral Springs sits beside a Treasure Spot, a Trail Erase and an Exile Base, so that corner pays off early." },
        { lead: "Treasure Spots: 5", text: "Westbank Cemetery coast, Coral Oasis, North Saltcoral Springs, South Saltcoral Springs, and south of Ground Zero. Bring the Strider Mechsuit: only its attacks break the coral around the chests, and the game confirms when a spot is fully looted." },
        { lead: "Rain Curtain Races: 3", text: "Flight courses through the rain curtains, flown in the Mechsuit. Each finished race also pays its trophy." },
        { lead: "Trail Erase: 3", text: "Between Deepwater Bay and Saltcoral Springs. Shoot groups of at least three same-colour Mimetic Noise cubes with the Mechsuit spotter, expose the Mimetic Cores, then destroy them before time runs out. Locked until The Sea with a Heart at Peace is done." },
        { lead: "Exile Bases: 4", text: "North Saltcoral Springs, north of Mount Archspring, between the two springs, and Wreck Bay. Beat the guarding Tacet Discords, destroy the base with the Mechsuit, and stay for the Supply Chests that open inside." },
        { lead: "Old Vault: 1", text: "In the south, west of the crescent-shaped pool. Three Gift Passes from Flyer Cascades open the hatch; answer the Dome Caller quiz inside for the Premium Supply Chest." },
        { lead: "Poster scrap: 1 of 6", text: "Six Bounties and Oddities scraps hide in this area, but one earns the last exploration point. The other five still pay toward Maggie Siringo's bounty reward, so they are worth finishing on a chest run." },
      ],
    },
    {
      id: "at-a-glance",
      chip: "At a glance",
      title: "The bar at a glance",
      kind: "bars",
      rows: [
        { label: "Neon Beacons", value: 4, max: 20 },
        { label: "Treasure Spots", value: 5, max: 20 },
        { label: "Rain Curtain Races", value: 3, max: 20 },
        { label: "Trail Erase", value: 3, max: 20 },
        { label: "Exile Bases", value: 4, max: 20 },
        { label: "Old Vault", value: 1, max: 20 },
      ],
      note: "Twenty listed objectives take the bar to 99 percent. One poster scrap, which is not on this chart, earns the last point.",
    },
    {
      id: "route",
      chip: "Route",
      title: "A route that works",
      kind: "rows",
      rows: [
        { lead: "Treasure Spots first", text: "Clear the five spots, lighting beacons on the way: about half the bar." },
        { lead: "Races and Trail Erase", text: "The three races, then the three Trail Erase: the bar passes two thirds." },
        { lead: "Exile Bases", text: "All four bases take you to about 95 percent, vault included if your passes are ready." },
        { lead: "One scrap", text: "Pick up any one poster scrap for 100 percent, then decide whether the other five scraps and the loose chests are worth a second pass." },
      ],
      note: "Stuck at 99 percent is normal here, not a bug: the bar is built to need one scrap. Check your count per kind in Exploration Progress before rewalking the coast.",
    },
    {
      id: "chests",
      chip: "Chests",
      title: "Chests and Astrite",
      kind: "rows",
      rows: [
        { lead: "93 chests, unconfirmed", text: "GachaCalculator's area count is 93, the highest in Sierra Buffalo. Treat it as a guide, not a promise: the interactive maps put the region total a few chests apart from each other, and no second source publishes the same per-area split yet." },
        { lead: "Hidden and coral chests", text: "The easy misses are the coral-covered chests at Treasure Spots, which only the Mechsuit opens, and chests in the underground layer around Coral Oasis. If a spot will not confirm complete, circle it in the suit before moving on." },
        { lead: "Astrite", text: "No verified per-area Astrite total exists yet, so this page does not print one. What is confirmed: chests pay Astrite by tier, the Exploration Quest here pays 100, and the area milestone at 100 percent pays 1 Lustrous Tide. Region context is on the [exploration hub](/exploration)." },
      ],
    },
    {
      id: "vault",
      chip: "Vault quiz",
      title: "Vault quiz and passes",
      kind: "rows",
      rows: [
        { lead: "The answer", text: "The Dome Caller asks about the drink from Rise to Stardom. Answer: Dr. Pudder. A wrong answer costs nothing and you simply choose again, so there is no fail state." },
        { lead: "Gift Passes here", text: "Three Flyer Cascades are counted in this area: off the eastern cliffs, at Bronze Spine Trail, and at the inland pools. Each drops one Gift Pass when shot down from the Mechsuit. Other lists recount the cascades above the surface and place more of them over this area, so sweep the coast as well." },
        { lead: "What the vault pays", text: "A Premium Supply Chest: 80 Old Bottle Caps, plus Shell Credits and upgrade materials. All eight vaults together pay 640 caps, more than half of the 1,200 that open the second stock of the shop in Old Eden." },
      ],
      note: "Quiz answer and cascade spots are from GachaCalculator's Old Vaults guide, single-source; the vault's place and cost agree with WuWaBuild.",
    },
  ],
  sources:
    "Sources: WuWaBuild's Saltcoral Springs 100% exploration guide, Dec 30, 2026 (objective list, Treasure Spot and Exile Base locations, 99 percent plus one scrap, route); GachaCalculator's Sierra Buffalo checklist, Dec 28, 2026 (same objective counts, Before the Storm Season counting for this area, 93 chests, milestone rewards), its Bounty Poster Scrap locations (six scraps in this area) and its Old Vaults guide (vault position and quiz). Chest total single-source, labelled on the page. Checked Dec 30, 2026.",
};
