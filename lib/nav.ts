/**
 * Single source of truth for site sections. The nav, the More sheet, the
 * footer and the search palette all read from here so they never drift.
 */
export type NavGroup = "Live" | "Characters & builds" | "Learn";

/** The five pages on the dock, by their icon. */
export type DockIcon = "home" | "banners" | "events" | "news" | "characters";

export interface NavItem {
  href: string;
  label: string;
  /** Shorter label for tight spots (mobile tab bar). */
  short?: string;
  group: NavGroup;
  /** One-line description, shown in search and the More sheet. */
  hint: string;
  /** Set on the five dock pages. */
  dock?: DockIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", group: "Live", hint: "Banners, codes, resets", dock: "home" },
  { href: "/banners", label: "Banners", group: "Live", hint: "Live, upcoming, history", dock: "banners" },
  /* "%v" is the current version; read labels through navLabel(). */
  { href: "/version", label: "Version %v", short: "Version", group: "Live", hint: "Everything in the current patch" },
  { href: "/events", label: "Events", group: "Live", hint: "What's live and ending soon", dock: "events" },
  { href: "/news", label: "News", group: "Live", hint: "Official notices, leaks, codes and reveals", dock: "news" },
  { href: "/leaks", label: "Leaks", group: "Live", hint: "Lucielle, Amethyst and the 4.x cast, evidence-tagged" },
  { href: "/characters", label: "Characters", short: "Roster", group: "Characters & builds", hint: "Builds for every Resonator", dock: "characters" },
  { href: "/teams", label: "Teams", group: "Characters & builds", hint: "Best teams, Tower, Whimpering Wastes" },
  { href: "/characters#tiers", label: "Tier list", group: "Characters & builds", hint: "Every Resonator by tier, on Characters" },
  { href: "/echo-sets", label: "Echo sets", group: "Characters & builds", hint: "Sonata effects and where to farm" },
  { href: "/outfits", label: "Outfits", group: "Characters & builds", hint: "Every outfit, accessory and skin" },
  { href: "/beginner", label: "Beginner guide", short: "Beginner", group: "Learn", hint: "New to Solaris-3" },
  { href: "/glossary", label: "Glossary", group: "Learn", hint: "Game terms in plain words" },
];

export const NAV_GROUPS: NavGroup[] = ["Live", "Characters & builds", "Learn"];

export function isActiveHref(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

const DOCK_ORDER: DockIcon[] = ["home", "banners", "events", "news", "characters"];

/** Home, Banners, Events, News, Characters. */
export const DOCK: NavItem[] = DOCK_ORDER.map((icon) => {
  const item = NAV_ITEMS.find((i) => i.dock === icon);
  if (!item) throw new Error(`[wuwa-today] no NAV_ITEMS entry for the ${icon} dock tab`);
  return item;
});

/** The 404 and error pages' rows: the five dock pages with their hints. */
export function lostLinks(): { href: string; label: string; hint: string }[] {
  return DOCK.map(({ href, label, hint }) => ({ href, label, hint }));
}

/** The dock tab a page lights up (its DOCK href), or "menu" for every other page. */
export function dockSlot(pathname: string): string {
  return DOCK.find((d) => isActiveHref(pathname, d.href))?.href ?? "menu";
}

/** Pages whose header is in the character's colour: on phones a strip of it
    sits under the top bar, so headings that stick below the bar meet colour,
    not the page behind. Later plans add their pages here. */
const BAND_PAGES = [
  "/news",
  "/banners",
  "/version",
  "/teams",
  "/beginner",
  "/outfits",
  "/glossary",
  "/echo-sets",
  "/graphics-settings",
  "/leaks",
  "/events",
  "/endstate-matrix",
  "/tune-concord",
  "/is-denia-worth-pulling",
  "/exploration",
  "/exploration-saltcoral-springs",
  "/exploration-lawless-zone",
  "/exploration-dust-plains",
  "/exploration-sunken-deep",
  "/lahai-roi-blocks",
  "/solaris-endings",
  "/calamity-effigy",
  "/tower-of-adversity",
  "/whimpering-wastes",
  "/characters",
];

export function hasBand(pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  // Every Resonator page has its element's colour header.
  return BAND_PAGES.includes(path) || path.startsWith("/characters/");
}

/** An item's label with "%v" filled with the current version. */
export function navLabel(item: NavItem, version: string): string {
  return item.label.replace("%v", version);
}

/** The footer's index: every nav page under its group, in menu order. */
export function footerGroups(version: string): { group: NavGroup; items: { href: string; label: string }[] }[] {
  return NAV_GROUPS.map((group) => ({
    group,
    items: NAV_ITEMS.filter((i) => i.group === group).map((i) => ({ href: i.href, label: navLabel(i, version) })),
  })).filter((g) => g.items.length > 0);
}

/** A nav page's name ("Version 3.8"), or null for pages outside the nav. */
export function pageName(pathname: string, version: string): string | null {
  const item = NAV_ITEMS.find((i) => i.href === pathname);
  return item ? navLabel(item, version) : null;
}
