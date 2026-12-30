import type { Guide } from "@/lib/guide";

/* Sierra Buffalo exploration hub. Objective counts cross-checked Dec 30,
   2026 against WuWaBuild's four 100% area guides (Dec 30) and
   GachaCalculator's Sierra Buffalo checklist (Dec 28). Chest totals are
   GachaCalculator's count only and are labelled as such on the page. */

export const guide: Guide = {
  title: "Sierra Buffalo exploration",
  sub: "Version 4.0's new region has seven areas, each with its own exploration bar. Guides for the four biggest areas are here; every count is checked, and the few single-source numbers say so.",
  facts: [
    { value: "7", text: "Areas in Sierra Buffalo, each with its own exploration bar and its own milestone rewards." },
    { value: "118", text: "Objectives across the region on GachaCalculator's checklist count: beacons, bases, Treasure Spots, races, vaults, scraps and more." },
    { value: "100%", text: "Pays 1 Lustrous Tide per area. Rewards also land at 25, 50 and 75 percent of each bar." },
    { value: "4", text: "Area guides on this page so far: Saltcoral Springs, the Lawless Zone, Dust Plains and Sunken Deep." },
  ],
  sections: [
    {
      id: "areas",
      chip: "The areas",
      title: "The four guides",
      kind: "rows",
      rows: [
        { lead: "Saltcoral Springs", text: "The biggest chest field in the region and the first area most players finish. 20 listed objectives, then one poster scrap closes the bar. Full guide: [Saltcoral Springs exploration](/exploration-saltcoral-springs)." },
        { lead: "The Lawless Zone", text: "Poster country: the listed objectives reach about 97 percent, and four of the ten Bounties and Oddities scraps close it. Full guide: [Lawless Zone exploration](/exploration-lawless-zone)." },
        { lead: "Dust Plains", text: "The Dreamcatcher Settlement area. Seven Dream Pathway Relics are the long tail, and the poster scraps are not needed at all. Full guide: [Dust Plains exploration](/exploration-dust-plains)." },
        { lead: "Sunken Deep", text: "Underwater, around Old Eden. The shortest guide here: 11 objectives, no poster scraps, one hidden Treasure Spot. Full guide: [Sunken Deep exploration](/exploration-sunken-deep)." },
        { lead: "Not covered yet", text: "South Sierra Buffalo, Archspring Depths and Abyssal Sands have no guide here yet. Archspring Depths holds the last Old Vault, which needs a stamp card from each of the other seven vaults, so it is the natural last area either way." },
      ],
    },
    {
      id: "at-a-glance",
      chip: "At a glance",
      title: "The region at a glance",
      intro: "Objective totals per area on GachaCalculator's checklist count, which includes poster scraps and Exploration Quests. The four guided areas are the four longest bars.",
      kind: "bars",
      rows: [
        { label: "Dust Plains", value: 28, max: 28, unit: "objectives", text: "The longest bar: five Exile Bases and all seven Dream Pathway Relics. [Guide](/exploration-dust-plains)." },
        { label: "Saltcoral Springs", value: 27, max: 28, unit: "objectives", text: "Five Treasure Spots and the region's biggest chest field. [Guide](/exploration-saltcoral-springs)." },
        { label: "The Lawless Zone", value: 27, max: 28, unit: "objectives", text: "Ten poster scraps and two Old Vaults. [Guide](/exploration-lawless-zone)." },
        { label: "South Sierra Buffalo", value: 13, max: 28, unit: "objectives", text: "The starter area around Old Eden. No guide here yet." },
        { label: "Sunken Deep", value: 11, max: 28, unit: "objectives", text: "Underwater, and the shortest of the four guided areas. [Guide](/exploration-sunken-deep)." },
        { label: "Archspring Depths", value: 7, max: 28, unit: "objectives", text: "Underwater. Holds the last Old Vault, so it finishes last either way." },
        { label: "Abyssal Sands", value: 5, max: 28, unit: "objectives", text: "Underwater, the shortest bar in the region." },
      ],
      note: "Chest counts tell a different story: Saltcoral Springs 93, the Lawless Zone 67, Dust Plains 51, South Sierra Buffalo 30, Sunken Deep 27, Abyssal Sands 16, Archspring Depths 13, for 297 in total. Those numbers are GachaCalculator's count only and are labelled unconfirmed wherever this site prints them.",
    },
    {
      id: "events",
      chip: "Events",
      title: "Exploration events",
      intro: "Two permanent events pay on top of the area bars, with official art from Kuro. Tap a card for what it pays.",
      kind: "cards",
      cards: [
        {
          name: "Beyond the Waves: Sierra Buffalo",
          art: "/images/events/beyond-the-waves-sierra-buffalo.webp",
          alt: "Official art for Beyond the Waves: Sierra Buffalo",
          element: null,
          lines: [
            { label: "Pays", text: "400 Astrite, 5 Lustrous Tide, Crystal Solvent and upgrade materials." },
            { label: "How", text: "Work through the Sierra Buffalo exploration objectives. Listed on this site's Events page with no end date, so it reads as open-ended until Kuro's notice says otherwise." },
          ],
        },
        {
          name: "Buffalo Gold Rush",
          art: "/images/events/buffalo-gold-rush.webp",
          alt: "Official art for Buffalo Gold Rush",
          element: null,
          lines: [
            { label: "Pays", text: "500 Astrite, the Sigil: Goldrunner Legend, and upgrade materials." },
            { label: "How", text: "Levels rise as you explore Sierra Buffalo and hand in bounties, so it fills in while you work the area bars." },
          ],
        },
      ],
    },
    {
      id: "how",
      chip: "How 100% works",
      title: "How 100 percent works",
      kind: "rows",
      rows: [
        { lead: "Objectives, not chests", text: "The bar counts listed objectives: Neon Beacons, Exile Bases, Treasure Spots, Rain Curtain Races, Trail Erase, Old Vaults, poster scraps, Dream Pathway Relics, darts matches and Exploration Quests. Ordinary Supply Chests do not move the bar, except the ones inside Treasure Spots and Exile Bases, which belong to those objectives." },
        { lead: "Chests still pay", text: "Loose chests give Astrite and Old Bottle Caps, so a 100 percent run and a full chest run are two different jobs. GachaCalculator counts 297 chests in the region; that total is single-source and unconfirmed, and the interactive maps count slightly differently." },
        { lead: "Milestone rewards", text: "Each area pays at 25, 50, 75 and 100 percent. GachaCalculator lists upgrade items at 25, 50 Premium Tuners at 50, 10 Module Update Protocols at 75 and 1 Lustrous Tide at 100; the milestone points agree across sources, the item list is theirs." },
        { lead: "Track from the map", text: "Open Exploration Progress on the map to see your count per objective kind, and track a single missing objective from that list instead of rewalking the area." },
      ],
    },
    {
      id: "blockers",
      chip: "Blockers",
      title: "What blocks you",
      kind: "rows",
      rows: [
        { lead: "The Strider Mechsuit", text: "Most objectives need it: its attacks break the coral around Treasure Spot chests and destroy Exile Bases, and it flies the Rain Curtain Races and dives without stamina. It comes from the main quest, Rustbone's Plaint." },
        { lead: "Gift Passes", text: "Every Old Vault costs three Gift Passes. Shoot down Flyer Cascades, the flying billboards, to collect them; the region holds exactly enough for all eight vaults. Cascades themselves do not count for the bar." },
        { lead: "Trail Erase lock", text: "Trail Erase objectives stay locked until the Exploration Quest The Sea with a Heart at Peace is done. The three Exploration Quests pay 100 Astrite each and count for their own areas." },
        { lead: "Seasons", text: "Some spots only exist in one season. Switch season from the map once the main quest opens it, and recheck an empty spot in another season before calling it missing." },
      ],
      note: "Order that works everywhere: beacons first for fast travel, then Treasure Spots and Exile Bases, races and Trail Erase next, vaults once you hold passes, and poster scraps or relics last.",
    },
  ],
  sources:
    "Sources: WuWaBuild's 100% exploration guides for Saltcoral Springs, the Lawless Zone, Dust Plains and Sunken Deep, published Dec 30, 2026 (objective lists, routes, what blocks you); GachaCalculator's Sierra Buffalo 100% exploration checklist, Dec 28, 2026 (objective table for all seven areas, chest counts, milestone rewards, seasons), and its Old Vaults guide (three Gift Passes per vault, 24 passes). Objective counts below agree across both unless a row says single-source. Checked Dec 30, 2026.",
};
