/* News items from data/news.json (filled by Muse; field rules in
   docs/superpowers/specs/2026-11-30-muse-news-prompt.md, checked by
   checkNews in scripts/data-rules.mjs). Pure and client-safe: no
   lib/data.ts import, so client components can use it. */

import { formatServerWeekday } from "./dates";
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

/* ---------- The News page ---------- */

export type NewsTab = "all" | NewsKind;

/** The kind tabs under the News title, in order. */
export const NEWS_TABS: readonly { tab: NewsTab; label: string }[] = [
  { tab: "all", label: "All" },
  { tab: "notice", label: "Notices" },
  { tab: "leak", label: "Leaks" },
  { tab: "code", label: "Codes" },
  { tab: "reveal", label: "Reveals" },
];

/** Your last visit to the News page, saved on the phone when you leave it:
    the newest item's publishedAt then (ms), and when you left (ms). */
export interface NewsSeen {
  upTo: number;
  on: number;
}

export const NEWS_SEEN_KEY = "wuwa-news-seen";

/** A time a Date can hold (ms from 1970 up to the year 275760), so
    formatting it never throws. */
const isTime = (n: unknown): n is number => typeof n === "number" && n >= 0 && n <= 8.64e15;

export function parseSeen(raw: string | null): NewsSeen | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    if (!v || typeof v !== "object" || Array.isArray(v)) return null;
    const { upTo, on } = v as Record<string, unknown>;
    return isTime(upTo) && isTime(on) ? { upTo, on } : null;
  } catch {
    return null;
  }
}

export const serializeSeen = (s: NewsSeen): string => JSON.stringify({ upTo: s.upTo, on: s.on });

/** The visit to save on leaving: everything listed now counts as seen. */
export function nextSeen(prev: NewsSeen | null, items: readonly NewsItem[], now: number): NewsSeen {
  const newest = items.reduce((m, n) => Math.max(m, Date.parse(n.publishedAt) || 0), 0);
  return { upTo: Math.max(prev?.upTo ?? 0, newest), on: now };
}

/** Items newer than your last visit; none before a first visit. */
export function countNew(publishedAt: readonly string[], seen: NewsSeen | null): number {
  if (!seen) return 0;
  return publishedAt.filter((t) => Date.parse(t) > seen.upTo).length;
}

export type NewsPageRow =
  | { type: "day"; key: string; day: string; sub: string }
  | { type: "line"; key: "line"; label: string }
  | { type: "item"; key: string; item: NewsItem };

/**
 * The page's list for one tab: a heading per server day ("Today",
 * "Yesterday", then the date, with how long ago on the right), the items,
 * and the last-visit line above the first item you'd already seen. The
 * line only shows when this tab has something new and something older.
 * `items` arrive newest first.
 */
export function newsRows(items: readonly NewsItem[], tab: NewsTab, seen: NewsSeen | null, now: number): NewsPageRow[] {
  const list = items.filter((n) => tab === "all" || n.kind === tab);
  const hasNew = !!seen && list.some((n) => Date.parse(n.publishedAt) > seen.upTo);
  const today = serverDay(now);
  const rows: NewsPageRow[] = [];
  let lastDay: number | null = null;
  let lined = false;
  for (const item of list) {
    const t = Date.parse(item.publishedAt);
    if (hasNew && seen && !lined && t <= seen.upTo) {
      rows.push({ type: "line", key: "line", label: `Your last visit, ${formatServerWeekday(new Date(seen.on).toISOString())}` });
      lined = true;
    }
    const d = serverDay(t);
    if (d !== lastDay) {
      const k = today - d;
      const date = formatServerWeekday(item.publishedAt);
      rows.push({ type: "day", key: `day-${d}`, day: k <= 0 ? "Today" : k === 1 ? "Yesterday" : date, sub: k <= 1 ? date : `${k} days ago` });
      lastDay = d;
    }
    rows.push({ type: "item", key: item.id, item });
  }
  return rows;
}

/** How many items a tab shows: the count beside it in the desktop index. */
export function newsTabCount(items: readonly NewsItem[], tab: NewsTab, now: number): number {
  return newsRows(items, tab, null, now).filter((r) => r.type === "item").length;
}

/**
 * After a pick in the desktop index, where the window scrolls to: back to the
 * top (0) once the feed's top has gone under the bar, so the new feed starts at
 * its newest item; null leaves the window where it is.
 */
export function newsPickScroll({ listTop, barH }: { listTop: number; barH: number }): number | null {
  return listTop < barH ? 0 : null;
}

/** The line under the News title. */
export function newsSummary(newCount: number, seen: NewsSeen | null, version: string): string {
  if (!seen) return `Everything since ${version} began, newest first.`;
  return newCount > 0 ? `${newCount} new since your last visit.` : "Nothing new since your last visit.";
}

/** What an empty tab says. */
export function newsEmptyText(tab: NewsTab, version: string, hasStandingCode: boolean): string {
  if (tab === "code") return `No new codes since ${version} began.${hasStandingCode ? " Kuro’s standing code still works." : ""}`;
  return `Nothing in this tab since ${version} began.`;
}

/** The line at the bottom: how far back the page goes. */
export function newsFootText(version: string, startedAt: string | null): string {
  const on = startedAt ? ` on ${formatServerWeekday(startedAt)}` : "";
  return `That’s everything since Version ${version} began${on}. Older news leaves this page when a version ends.`;
}

/** "14:20" in server time, when the item's exact time is known. */
export function clockLabel(item: Pick<NewsItem, "publishedAt" | "timeKnown">): string | null {
  if (!item.timeKnown) return null;
  const t = Date.parse(item.publishedAt);
  if (Number.isNaN(t)) return null;
  const d = new Date(t + 8 * HOUR);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

/** The item a `/news#<id>` link names, or null. */
export function hashTarget(hash: string, items: readonly NewsItem[]): string | null {
  let id = hash.startsWith("#") ? hash.slice(1) : hash;
  try {
    id = decodeURIComponent(id);
  } catch {
    return null;
  }
  return id && items.some((n) => n.id === id) ? id : null;
}
