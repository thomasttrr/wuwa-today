/* News items from data/news.json (filled by Muse; field rules in
   docs/superpowers/specs/2026-11-30-muse-news-prompt.md, checked by
   checkNews in scripts/data-rules.mjs). Pure and client-safe: no
   lib/data.ts import, so client components can use it. */

import { formatServerWeekday } from "./dates";
import { pageName } from "./nav";
import { GUIDE_PAGES } from "./site-pages";
import { newestLiveCode } from "./status";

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
    the newest item's publishedAt then (ms), when you left (ms), and the ids
    of the items you were shown. Visits saved before ids were kept have none
    and go by date. */
export interface NewsSeen {
  upTo: number;
  on: number;
  ids?: string[];
}

/** How many seen ids a visit keeps: a few versions' worth of news. */
const SEEN_IDS_MAX = 400;

export const NEWS_SEEN_KEY = "wuwa-news-seen";

/** A time a Date can hold (ms from 1970 up to the year 275760), so
    formatting it never throws. */
const isTime = (n: unknown): n is number => typeof n === "number" && n >= 0 && n <= 8.64e15;

export function parseSeen(raw: string | null): NewsSeen | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    if (!v || typeof v !== "object" || Array.isArray(v)) return null;
    const { upTo, on, ids } = v as Record<string, unknown>;
    if (!isTime(upTo) || !isTime(on)) return null;
    return Array.isArray(ids) && ids.every((x) => typeof x === "string") ? { upTo, on, ids } : { upTo, on };
  } catch {
    return null;
  }
}

export const serializeSeen = (s: NewsSeen): string => JSON.stringify(s.ids ? { upTo: s.upTo, on: s.on, ids: s.ids } : { upTo: s.upTo, on: s.on });

/** The visit to save on leaving: everything listed now counts as seen, and
    the ids from earlier visits stay, newest first, up to SEEN_IDS_MAX. */
export function nextSeen(prev: NewsSeen | null, items: readonly NewsItem[], now: number): NewsSeen {
  const newest = items.reduce((m, n) => Math.max(m, Date.parse(n.publishedAt) || 0), 0);
  const ids = [...new Set([...items.map((n) => n.id), ...(prev?.ids ?? [])])].slice(0, SEEN_IDS_MAX);
  return { upTo: Math.max(prev?.upTo ?? 0, newest), on: now, ids };
}

type Seeable = Pick<NewsItem, "id" | "publishedAt">;

/** Whether you haven't seen an item: never before a first visit. With saved
    ids, any item the visit didn't show you, so one Muse adds late with an
    earlier date still counts; without, anything dated after the visit. */
export function isNewItem(item: Seeable, seen: NewsSeen | null): boolean {
  if (!seen) return false;
  return seen.ids ? !seen.ids.includes(item.id) : Date.parse(item.publishedAt) > seen.upTo;
}

/** Items you haven't seen; none before a first visit. */
export function countNew(items: readonly Seeable[], seen: NewsSeen | null): number {
  return items.filter((n) => isNewItem(n, seen)).length;
}

export type NewsPageRow =
  | { type: "day"; key: string; day: string; sub: string }
  | { type: "line"; key: "line"; label: string }
  | { type: "item"; key: string; item: NewsItem; fresh: boolean };

/**
 * The page's list for one tab: a heading per server day ("Today",
 * "Yesterday", then the date, with how long ago on the right), the items,
 * the items (each marked `fresh` if you haven't seen it), and the last-visit
 * line above the first item you'd already seen. The line only shows when
 * this tab has something new above it and nothing new under it (an item
 * Muse added late, with an earlier date, sits under it with its tag).
 * `items` arrive newest first.
 */
export function newsRows(items: readonly NewsItem[], tab: NewsTab, seen: NewsSeen | null, now: number): NewsPageRow[] {
  const list = items.filter((n) => tab === "all" || n.kind === tab);
  const fresh = list.map((n) => isNewItem(n, seen));
  const firstSeen = fresh.indexOf(false);
  const hasLine = !!seen && firstSeen > 0 && !fresh.slice(firstSeen).includes(true);
  const today = serverDay(now);
  const rows: NewsPageRow[] = [];
  let lastDay: number | null = null;
  list.forEach((item, i) => {
    const t = Date.parse(item.publishedAt);
    if (hasLine && seen && i === firstSeen) {
      rows.push({ type: "line", key: "line", label: `Your last visit, ${formatServerWeekday(new Date(seen.on).toISOString())}` });
    }
    const d = serverDay(t);
    if (d !== lastDay) {
      const k = today - d;
      const date = formatServerWeekday(item.publishedAt);
      rows.push({ type: "day", key: `day-${d}`, day: k <= 0 ? "Today" : k === 1 ? "Yesterday" : date, sub: k <= 1 ? date : `${k} days ago` });
      lastDay = d;
    }
    rows.push({ type: "item", key: item.id, item, fresh: fresh[i] });
  });
  return rows;
}

/** How many items a tab shows: the count beside it in the desktop index. */
export function newsTabCount(items: readonly NewsItem[], tab: NewsTab): number {
  return tab === "all" ? items.length : items.filter((n) => n.kind === tab).length;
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
  if (tab === "code") return `No new working codes in ${version}.${hasStandingCode ? " Kuro’s standing code still works." : ""}`;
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

/* ---------- The News page's left half (desktop) ---------- */

/** The desktop lead story: the newest Official item, shown open under the
    index. A spoiler would need its cover there too, so those are skipped.
    `items` arrive newest first. */
export function newsLead(items: readonly NewsItem[]): NewsItem | null {
  return items.find((n) => n.tag === "Official" && !n.spoiler) ?? null;
}

/** This week at a glance: the items from the last 7 server days, today
    included, counted by evidence tag, strongest first; tags with none are
    left out. */
export function newsWeek(items: readonly NewsItem[], now: number): { total: number; tags: { tag: NewsTag; count: number }[] } {
  const from = serverDay(now) - 6;
  const week = items.filter((n) => serverDay(Date.parse(n.publishedAt)) >= from);
  const tags = (Object.keys(NEWS_TAGS) as NewsTag[])
    .map((tag) => ({ tag, count: week.filter((n) => n.tag === tag).length }))
    .filter((t) => t.count > 0);
  return { total: week.length, tags };
}

/** The glance's code line: a code added since the version began, else the
    code that still works, else none. */
export function newsCodeLine(
  codes: readonly { code: string; expiresAt: string | null; addedAt?: string }[],
  now: number,
  startedAt: string | null,
  version: string,
): string {
  const live = newestLiveCode(codes, now);
  if (!live) return "No working codes right now.";
  const since = startedAt ? Date.parse(startedAt) : NaN;
  const added = live.addedAt ? Date.parse(live.addedAt) : NaN;
  if (added >= since) return `New code: ${live.code}`;
  return `No new working codes in ${version}. ${live.code} still works.`;
}

/** The how-to-read line under the desktop index. */
export const NEWS_HOW_TO = "More bars means stronger evidence: five bars is Kuro or the game files, one bar is a guess. Spoilers stay covered.";
