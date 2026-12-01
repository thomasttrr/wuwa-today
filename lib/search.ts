/**
 * search.ts — the command palette's matching and grouping. Pure: the palette
 * runs it on the client against /search-index.json, the tests run it in node.
 *
 * Matching ignores case, accents and punctuation ("Ciaccona" = "ciaccona",
 * "Yangyang: Xuanling" = "yangyang xuanling"), and every word typed must
 * match somewhere, so "glacio dps" finds Glacio damage dealers. Label hits
 * outrank hint/keyword hits; word starts outrank mid-word hits.
 */

export type SearchKind = "action" | "page" | "guide" | "character" | "event" | "weapon" | "echo-set" | "outfit" | "term";

export interface SearchItem {
  kind: SearchKind;
  label: string;
  href: string;
  /** One line shown beside the label; also searched. */
  hint: string;
  /** Extra words to match that aren't shown (roles, member echoes…). */
  keywords?: string;
  color?: string;
  image?: string;
}

/** Group order when scores tie, and group titles. */
export const KIND_ORDER: SearchKind[] = ["page", "character", "guide", "event", "weapon", "echo-set", "outfit", "term", "action"];
export const KIND_LABEL: Record<SearchKind, string> = {
  page: "Pages",
  guide: "Guides",
  character: "Resonators",
  event: "Events",
  weapon: "Weapons",
  "echo-set": "Echo sets",
  outfit: "Outfits",
  term: "Glossary",
  action: "Actions",
};

/** Lowercase, accents stripped, anything that isn't a letter or digit made a single space. */
export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const words = (s: string) => (s ? s.split(" ") : []);
const everyPrefix = (tokens: string[], ws: string[]) => tokens.every((t) => ws.some((w) => w.startsWith(t)));

/**
 * Lower is better; null = no match.
 * 0 exact label as typed · 0.5 exact once accents and symbols are ignored
 * ("atk%" finds "ATK%" before "ATK") · 1 label starts with the query · 2 every word starts a label
 * word · 3 label contains the query · 4 every word starts a label/hint/keyword
 * word · 5 every word appears anywhere.
 */
export function scoreItem(item: SearchItem, query: string): number | null {
  const q = normalize(query);
  if (!q) return null;
  const tokens = words(q);
  const label = normalize(item.label);
  if (label === q) return item.label.toLowerCase() === query.trim().toLowerCase() ? 0 : 0.5;
  if (label.startsWith(q)) return 1;
  const lw = words(label);
  if (everyPrefix(tokens, lw)) return 2;
  if (label.includes(q)) return 3;
  const rest = normalize(`${item.hint} ${item.keywords ?? ""}`);
  if (everyPrefix(tokens, lw.concat(words(rest)))) return 4;
  const all = `${label} ${rest}`;
  if (tokens.every((t) => all.includes(t))) return 5;
  return null;
}

export interface SearchGroup {
  kind: SearchKind;
  title: string;
  items: SearchItem[];
}

export interface SearchOptions {
  /** Most results shown in one group. */
  perKind?: number;
  /** Most results shown overall. */
  limit?: number;
}

const kindRank = (k: SearchKind) => KIND_ORDER.indexOf(k);

/**
 * Matches grouped by kind. Groups are ordered by their best match (then
 * KIND_ORDER), items within a group by score, then shorter label, then name.
 */
export function searchGrouped(items: SearchItem[], query: string, { perKind = 5, limit = 24 }: SearchOptions = {}): SearchGroup[] {
  const scored: { item: SearchItem; score: number }[] = [];
  for (const item of items) {
    const score = scoreItem(item, query);
    if (score !== null) scored.push({ item, score });
  }
  scored.sort(
    (a, b) =>
      a.score - b.score ||
      kindRank(a.item.kind) - kindRank(b.item.kind) ||
      a.item.label.length - b.item.label.length ||
      a.item.label.localeCompare(b.item.label),
  );

  const groups = new Map<SearchKind, SearchItem[]>();
  let total = 0;
  for (const { item } of scored) {
    if (total >= limit) break;
    const g = groups.get(item.kind) ?? [];
    if (g.length >= perKind) continue;
    g.push(item);
    groups.set(item.kind, g);
    total++;
  }
  // Map keeps insertion order, which is best-match-first.
  return [...groups].map(([kind, list]) => ({ kind, title: KIND_LABEL[kind], items: list }));
}

/** Groups for the palette before anything is typed. */
export function defaultGroups(items: SearchItem[], { characters = 6 } = {}): SearchGroup[] {
  const pick = (kind: SearchKind, n = Infinity) => items.filter((i) => i.kind === kind).slice(0, n);
  return (
    [
      ["page", pick("page")],
      ["character", pick("character", characters)],
      ["action", pick("action")],
    ] as [SearchKind, SearchItem[]][]
  )
    .filter(([, list]) => list.length > 0)
    .map(([kind, list]) => ({ kind, title: KIND_LABEL[kind], items: list }));
}
