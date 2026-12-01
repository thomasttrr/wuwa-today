/* News items from data/news.json (filled by Muse; field rules in
   docs/superpowers/specs/2026-11-30-muse-news-prompt.md, checked by
   checkNews in scripts/data-rules.mjs). Pure and client-safe: no
   lib/data.ts import, so client components can use it. */

import { pageName } from "./nav";
import { GUIDE_PAGES } from "./site-pages";

export type NewsKind = "notice" | "leak" | "code" | "reveal";
export type NewsTag = "Official" | "Datamined" | "In-game lore" | "Repeated leak" | "Single leak" | "Speculation";

export interface NewsItem {
  id: string;
  kind: NewsKind;
  tag: NewsTag;
  /** ISO 8601 with +08:00. When only the date is known, 12:00 that day. */
  publishedAt: string;
  timeKnown: boolean;
  headline: string;
  body: string;
  spoiler: boolean;
  sources: { name: string; url: string }[];
  characters?: string[];
  link?: string;
  code?: string;
  rewards?: string;
  expiresAt?: string | null;
  correction?: string;
}

/** How each evidence tag is drawn: signal bars out of 5 and the tag's
    outline. The same six tags and strengths as the Leaks page. */
export const NEWS_TAGS: Record<NewsTag, { bars: 1 | 2 | 4 | 5; look: "filled" | "outlined" | "grey" | "dashed" }> = {
  Official: { bars: 5, look: "filled" },
  Datamined: { bars: 5, look: "filled" },
  "In-game lore": { bars: 5, look: "filled" },
  "Repeated leak": { bars: 4, look: "outlined" },
  "Single leak": { bars: 2, look: "grey" },
  Speculation: { bars: 1, look: "dashed" },
};

/** Newest first by publishedAt; items with the same time keep file order. */
export function newestFirst(items: readonly NewsItem[]): NewsItem[] {
  return items
    .map((item, i) => ({ item, i, t: Date.parse(item.publishedAt) }))
    .sort((a, b) => b.t - a.t || a.i - b.i)
    .map((x) => x.item);
}

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** Server time is UTC+8 all year (no daylight saving), so a fixed shift
    gives the server-day number. */
const serverDay = (ms: number) => Math.floor((ms + 8 * HOUR) / DAY);

/** "Today", "Yesterday", "3 days ago", counted in server days. Items under a
    day old whose exact time is known show hours instead ("5h ago"). */
export function agoLabel(item: Pick<NewsItem, "publishedAt" | "timeKnown">, now: number): string {
  const t = Date.parse(item.publishedAt);
  const age = now - t;
  if (item.timeKnown && age >= 0 && age < DAY) {
    const h = Math.floor(age / HOUR);
    return h < 1 ? "Just now" : `${h}h ago`;
  }
  const days = serverDay(now) - serverDay(t);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

/** The words on an item's link: "Open the Leaks page". */
export function newsLinkLabel(link: string, version: string): string {
  const name = (pageName(link, version) ?? GUIDE_PAGES.find((p) => p.href === link)?.label)?.trim();
  return name ? `Open the ${name} page` : "Read more";
}
