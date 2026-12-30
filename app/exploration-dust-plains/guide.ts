import type { Guide } from "@/lib/guide";

/* Dust Plains 100%. Counts cross-checked Dec 30, 2026: WuWaBuild's Dust
   Plains guide (Dec 30) and GachaCalculator's Sierra Buffalo checklist
   (Dec 28) agree on every objective count below. The chest total is
   GachaCalculator's count only and is labelled on the page. */

export const guide: Guide = {
  title: "Dust Plains exploration",
  sub: "The Dreamcatcher Settlement plains. The only one of these four areas where the poster scraps are pure bonus: the listed objectives reach 100 percent on their own.",
  facts: [
    { value: "22", text: "Objectives to 100 percent: 5 Neon Beacons, 1 Treasure Spot, 1 Rain Curtain Race, 2 Trail Erase, 5 Exile Bases, 1 Old Vault and 7 Dream Pathway Relics." },
    { value: "7", text: "Dream Pathway Relics, all of them in this area. Talk to the Dreamcatcher Anzeni to start the relic task." },
    { value: "51", text: "Supply Chests on GachaCalculator's count. Single-source and unconfirmed; maps count slightly differently." },
    { value: "0", text: "Poster scraps needed. The five Bounties and Oddities scraps here pay toward Maggie Siringo's reward only." },
  ],
  sections: [
    {
      id: "objectives",
      chip: "Objectives",
      title: "What counts",
      kind: "rows",
      rows: [
        { lead: "Neon Beacons: 5", text: "Connett Bridge, Scarp Drive-In, Battlefield Ruins and Dreamcatcher Settlement are the named ones; light them first, this area is wide." },
        { lead: "Treasure Spot: 1", text: "Battlefield Ruins. One spot only, and worth doing first: the Mechsuit breaks the coral, and the game confirms when its chests are all found." },
        { lead: "Rain Curtain Race: 1", text: "One flight course in the Mechsuit." },
        { lead: "Trail Erase: 2", text: "North of Mount Archspring, and near Dreamcatcher Settlement. Locked until The Sea with a Heart at Peace is done; then shoot the same-colour Mimetic Noise groups and destroy the cores." },
        { lead: "Exile Bases: 5", text: "The most of any area. WuWaBuild notes two of the five are already cleared by the quest What Remains of Them, so most players start at 2 of 5 and hunt three. That detail is single-source." },
        { lead: "Old Vault: 1", text: "Between Battlefield Ruins and Scarp Drive-In. Three Gift Passes from Flyer Cascades, then the Dome Caller quiz for the Premium Supply Chest." },
        { lead: "Dream Pathway Relics: 7", text: "Each relic opens a small dreamscape task: find the unusual object, talk to the black cat, investigate the strange fire hydrant, follow the umbrella's trail or the floatie's trail, and similar. They are the long tail of this bar." },
        { lead: "Exploration Quest", text: "The Clamor Beneath the Ruins counts for this area's bar and pays 100 Astrite. It starts by a waterfall in the Lawless Zone, so do not look for its start here." },
      ],
    },
    {
      id: "at-a-glance",
      chip: "At a glance",
      title: "The bar at a glance",
      kind: "bars",
      rows: [
        { label: "Neon Beacons", value: 5, max: 22 },
        { label: "Treasure Spot", value: 1, max: 22 },
        { label: "Rain Curtain Race", value: 1, max: 22 },
        { label: "Trail Erase", value: 2, max: 22 },
        { label: "Exile Bases", value: 5, max: 22 },
        { label: "Old Vault", value: 1, max: 22 },
        { label: "Dream Pathway Relics", value: 7, max: 22 },
      ],
      note: "All 22 objectives are on this chart and they reach 100 percent on their own. The Exploration Quest also counts for this bar on GachaCalculator's checklist, which is why its region total for Dust Plains reads 28 with the poster scraps included.",
    },
    {
      id: "route",
      chip: "Route",
      title: "A route that works",
      kind: "rows",
      rows: [
        { lead: "Spot and race", text: "The Battlefield Ruins Treasure Spot, then the Rain Curtain Race: about 45 percent with beacons lit on the way." },
        { lead: "Trail Erase", text: "Both challenges: about 51 percent." },
        { lead: "Exile Bases", text: "The three bases left to find: about 68 percent." },
        { lead: "Vault", text: "The last beacons, a Flyer Cascade loop, then the Old Vault: about 76 percent." },
        { lead: "Relics last", text: "The seven Dream Pathway Relics close the bar to 100 percent. Save them for one dedicated pass with the Anzeni task active." },
      ],
      note: "If your count sits in the 70s with everything else done, the relics are the gap, not chests: loose chests never counted for this bar.",
    },
    {
      id: "chests",
      chip: "Chests",
      title: "Chests and Astrite",
      kind: "rows",
      rows: [
        { lead: "51 chests, unconfirmed", text: "GachaCalculator's area count, with no matching per-area split from a second source yet. Treat it as a guide when you sweep, not as the finish line." },
        { lead: "Hidden spots", text: "The easy misses sit around Battlefield Ruins and the Dreamcatcher Settlement edges, plus the five poster scraps if you are finishing bounties: they are extra here, not part of the 100 percent." },
        { lead: "Astrite", text: "No verified per-area Astrite total exists yet, so this page does not print one. Confirmed: The Clamor Beneath the Ruins pays 100 Astrite, chests pay by tier, and 100 percent pays 1 Lustrous Tide. Region context is on the [exploration hub](/exploration)." },
      ],
    },
    {
      id: "vault",
      chip: "Vault quiz",
      title: "Vault quiz and passes",
      kind: "rows",
      rows: [
        { lead: "The answer", text: "The Dome Caller asks about the division with the mascot Mr. Fingersnap. Answer: the Life, Take Two service. A wrong answer costs nothing; you choose again." },
        { lead: "Gift Passes here", text: "Three Flyer Cascades are counted in this area: north and south of Connett Bridge, and at Battlefield Ruins. Three passes are exactly what this area's one vault costs." },
        { lead: "What the vault pays", text: "A Premium Supply Chest: 80 Old Bottle Caps, plus Shell Credits and upgrade materials, toward the 1,200 that open the second stock of the shop in Old Eden." },
      ],
      note: "Quiz answer and cascade spots are from GachaCalculator's Old Vaults guide, single-source; the vault's place and cost agree with WuWaBuild.",
    },
  ],
  sources:
    "Sources: WuWaBuild's Dust Plains 100% exploration guide, Dec 30, 2026 (objective list, beacon names, relic tasks, route percentages, scraps not needed); GachaCalculator's Sierra Buffalo checklist, Dec 28, 2026 (same objective counts, The Clamor Beneath the Ruins counting for Dust Plains, Trail Erase locations, 51 chests), its quest walkthrough for The Clamor Beneath the Ruins (100 Astrite) and its Old Vaults guide. The two-free-Exile-Bases detail is WuWaBuild only, labelled on the page; chest total single-source. Checked Dec 30, 2026.",
};
