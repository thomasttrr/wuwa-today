/* The pause menu's contents: every page under its group, and the search box
   on top (pages plus /search-index.json, ranked by lib/search.ts: names that
   start with the word, then words inside names, then descriptions).
   Client-safe. */
import { NAV_GROUPS, NAV_ITEMS, navLabel, type NavGroup } from "./nav";
import { searchGrouped, type SearchGroup, type SearchItem } from "./search";

export function menuGroups(version: string): { group: NavGroup; items: { href: string; label: string }[] }[] {
  return NAV_GROUPS.map((group) => ({
    group,
    items: NAV_ITEMS.filter((i) => i.group === group).map((i) => ({ href: i.href, label: navLabel(i, version) })),
  }));
}

/** Matches grouped by kind, the one Enter opens, and the line to show when
 *  nothing matches (null while the box is empty). */
export function menuSearch(
  items: readonly SearchItem[],
  query: string,
): { groups: SearchGroup[]; top: SearchItem | null; empty: string | null } {
  const q = query.trim();
  if (!q) return { groups: [], top: null, empty: null };
  const groups = searchGrouped([...items], q);
  if (groups.length === 0) {
    return { groups, top: null, empty: `Nothing called "${q}". Try one word, like tier or Lily.` };
  }
  return { groups, top: groups[0].items[0], empty: null };
}
