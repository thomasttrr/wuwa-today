/**
 * site-pages.ts — pages that aren't in the nav (lib/nav.ts) but should be
 * findable: game-mode guides, version pages, beginner guides and in-page
 * tools. The search palette indexes them; tests/search.test.ts fails when a
 * new page.tsx is in neither list.
 */
export interface SitePage {
  href: string;
  label: string;
  hint: string;
  /** Extra search words that aren't shown. */
  keywords?: string;
}

export const GUIDE_PAGES: SitePage[] = [
  { href: "/banners#afford", label: "Pull calculator", hint: "Can you afford it? Astrite, Tides, pity, 50/50", keywords: "gacha convene guarantee worst case budget pull planner save for 4.0 skip" },
  { href: "/banners#who", label: "Who to pull", hint: "One pick per kind of account, new to veteran", keywords: "pull planner f2p low spend veteran recommendation" },
  { href: "/version#4-0", label: "Version 4.0", hint: "Homebound, Into Twilight, Scars and All: banners, events, Resonators", keywords: "4.0 live current version" },
  { href: "/calamity-effigy", label: "Calamity Effigy", hint: "Tactical Hologram: Sparring. Unlock, rewards, teams", keywords: "endgame mode" },
  { href: "/endstate-matrix", label: "Endstate Matrix", hint: "Nightmare's End from Dec 29, rewards, teams", keywords: "endgame mode" },
  { href: "/tune-concord", label: "Tune Concord", hint: "Anna modes, Thorns vs Pact, Concord or Rupture pick rule", keywords: "tune rupture shifting interfered anna lucielle mechanic" },
  { href: "/is-denia-worth-pulling", label: "Is Denia worth pulling?", hint: "Phase 2 rerun pull guide: Aemeath, Tune Strain, S0 or S2", keywords: "denia rerun pull guide phase 2 fusion burst tune strain" },
  { href: "/exploration", label: "Sierra Buffalo exploration", hint: "How 100 percent works, milestone rewards, four area guides", keywords: "exploration 100% chests sierra buffalo new federation" },
  { href: "/exploration-saltcoral-springs", label: "Saltcoral Springs exploration", hint: "100 percent: Treasure Spots, Exile Bases, Old Vault, one scrap", keywords: "exploration chests treasure spots exile bases" },
  { href: "/exploration-lawless-zone", label: "Lawless Zone exploration", hint: "100 percent: vaults, darts, four poster scraps close it", keywords: "exploration chests bounties oddities poster scraps" },
  { href: "/exploration-dust-plains", label: "Dust Plains exploration", hint: "100 percent: 7 Dream Pathway Relics, no scraps needed", keywords: "exploration chests dream pathway relics dreamcatcher" },
  { href: "/exploration-sunken-deep", label: "Sunken Deep exploration", hint: "100 percent underwater: hidden Treasure Spot, Old Vault", keywords: "exploration chests underwater old eden tidal heritage" },
  { href: "/tower-of-adversity", label: "Tower of Adversity", hint: "Current cycle, tower effects, best teams", keywords: "endgame mode" },
  { href: "/whimpering-wastes", label: "Whimpering Wastes", hint: "Current cycle, Golden Tokens, best teams", keywords: "endgame mode" },
  { href: "/solaris-endings", label: "Second Coming of Solaris", hint: "All 12 endings and routes", keywords: "unwritten dreams event story" },
  { href: "/lahai-roi-blocks", label: "Lahai-Roi Blocks", hint: "Turnabout scores, tips, rewards", keywords: "event puzzle" },
  { href: "/graphics-settings", label: "Graphics settings", hint: "120 FPS, ray tracing, DLSS, FSR, XeSS", keywords: "pc performance fps" },
  { href: "/beginner#first-week", label: "Start here", hint: "Beginner guide: your first week", keywords: "new player roster union level" },
  { href: "/beginner#convene", label: "Beginner Convene guide", hint: "Beginner guide: which banners to pull", keywords: "new player gacha pity" },
  { href: "/beginner#first-teams", label: "Your first teams", hint: "Beginner guide: F2P starter teams", keywords: "new player" },
  { href: "/beginner#mistakes", label: "Beginner mistakes", hint: "Beginner guide: five to avoid", keywords: "new player" },
];
