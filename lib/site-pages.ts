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
  { href: "/banners#afford", label: "Pull calculator", hint: "Can you afford it? Astrite, Tides, pity, 50/50", keywords: "gacha convene guarantee worst case budget pull planner" },
  { href: "/banners#who", label: "Who to pull", hint: "One pick per kind of account, new to veteran", keywords: "pull planner f2p low spend veteran recommendation" },
  { href: "/phase-2", label: "Phase 2 reruns", hint: "Xuanling, Suisui, Hiyuki kits, weapons, pre-farm", keywords: "banner december" },
  { href: "/version#4-0", label: "Version 4.0", hint: "Embers of the Everbright: date, trailer, Resonators", keywords: "4.0 release upcoming" },
  { href: "/save-for-40", label: "Save for 4.0", hint: "What to save and what a guarantee costs", keywords: "astrite pity skip" },
  { href: "/calamity-effigy", label: "Calamity Effigy", hint: "Tactical Hologram: Sparring — unlock, rewards, teams", keywords: "endgame mode" },
  { href: "/endstate-matrix", label: "Endstate Matrix", hint: "Adversity Vanguard phases, rewards, teams", keywords: "endgame mode" },
  { href: "/whimpering-wastes", label: "Whimpering Wastes", hint: "Current cycle, Golden Tokens, best teams", keywords: "endgame mode" },
  { href: "/solaris-endings", label: "Second Coming of Solaris", hint: "All 12 endings and routes", keywords: "unwritten dreams event story" },
  { href: "/lahai-roi-blocks", label: "Lahai-Roi Blocks", hint: "Turnabout scores, tips, rewards", keywords: "event puzzle" },
  { href: "/graphics-settings", label: "Graphics settings", hint: "120 FPS, ray tracing, DLSS, FSR, XeSS", keywords: "pc performance fps" },
  { href: "/beginner#first-week", label: "Start here", hint: "Beginner guide: your first week", keywords: "new player roster union level" },
  { href: "/beginner#convene", label: "Beginner Convene guide", hint: "Beginner guide: which banners to pull", keywords: "new player gacha pity" },
  { href: "/beginner#first-teams", label: "Your first teams", hint: "Beginner guide: F2P starter teams", keywords: "new player" },
  { href: "/beginner#mistakes", label: "Beginner mistakes", hint: "Beginner guide: five to avoid", keywords: "new player" },
];
