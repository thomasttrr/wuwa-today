"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { CodeTile } from "@/components/HomeCodes";
import SplitIndex from "@/components/shell/SplitIndex";
import { barHeight } from "@/components/shell/useScrollSpy";
import useNow from "@/components/useNow";
import type { RedeemCode } from "@/lib/data";
import {
  agoLabel,
  hashTarget,
  NEWS_HOW_TO,
  NEWS_SEEN_KEY,
  NEWS_TABS,
  newsCodeLine,
  newsEmptyText,
  newsLead,
  newsWeek,
  newsFootText,
  newsPickScroll,
  newsRows,
  newsSummary,
  newsTabCount,
  nextSeen,
  parseSeen,
  serializeSeen,
  countNew,
  type NewsItem,
  type NewsSeen,
  type NewsTab,
} from "@/lib/news";
import { newestLiveCode } from "@/lib/status";
import { EvidenceBars } from "./EvidenceTag";
import NewsRow from "./NewsRow";

function readSeen(): NewsSeen | null {
  try {
    return parseSeen(window.localStorage.getItem(NEWS_SEEN_KEY));
  } catch {
    return null;
  }
}

function writeSeen(seen: NewsSeen): void {
  try {
    window.localStorage.setItem(NEWS_SEEN_KEY, serializeSeen(seen));
  } catch {
    // storage unavailable: the next visit reads as a first visit
  }
}

/**
 * The News page: a header in the character's colour with the kind tabs,
 * then every item since the version began under day headings that stick
 * below the top bar. The last-visit line marks where your previous visit
 * ended; it's fixed when the page opens and saved when you leave. From
 * 1024px the header holds the left half, the kinds (with counts) listed
 * down its foot in place of the tabs; the feed scrolls on the right.
 */
export default function NewsPage({
  items,
  version,
  buildNow,
  startedAt,
  codes,
}: {
  /** Newest first. */
  items: NewsItem[];
  version: string;
  buildNow: number;
  /** When the current version began (its first banner phase), if known. */
  startedAt: string | null;
  codes: (Pick<RedeemCode, "code" | "expiresAt" | "addedAt"> & { rewards?: string })[];
}) {
  const clock = useNow(60_000);
  const now = clock?.getTime() ?? buildNow;
  const [tab, setTab] = useState<NewsTab>("all");
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());

  // The visit before this one, read once after mount and kept for the whole
  // visit, so the line and the title stay put while you read. The static
  // HTML renders as a first visit. `undefined` until read.
  const seenRef = useRef<NewsSeen | null | undefined>(undefined);
  const [seen, setSeen] = useState<NewsSeen | null | undefined>(undefined);
  useEffect(() => {
    if (seenRef.current === undefined) seenRef.current = readSeen();
    setSeen(seenRef.current);
    // Leaving counts everything here as seen: a page change, a reload,
    // closing the tab, or (phones) switching away, which is often the last
    // event a phone browser sends before it drops the tab.
    const save = () => writeSeen(nextSeen(readSeen() ?? seenRef.current ?? null, items, Date.now()));
    const onHide = () => {
      if (document.visibilityState === "hidden") save();
    };
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", onHide);
      save();
    };
  }, [items]);

  // /news#<id> opens that item, on arrival and when the hash changes.
  const toggle = useCallback((id: string) => {
    setOpen((o) => {
      const next = new Set(o);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }, []);
  // The item to scroll to once it's on screen and open; `jump` re-renders
  // even when the tab and open rows already match.
  const target = useRef<string | null>(null);
  const [jump, setJump] = useState(0);
  const openItem = useCallback((id: string) => {
    target.current = id;
    setTab("all");
    setOpen((o) => (o.has(id) ? o : new Set(o).add(id)));
    setJump((j) => j + 1);
  }, []);
  useEffect(() => {
    const go = () => {
      const id = hashTarget(window.location.hash, items);
      if (id) openItem(id);
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, [items, openItem]);
  useEffect(() => {
    const id = target.current;
    if (!id) return;
    target.current = null;
    const el = document.getElementById(id);
    el?.scrollIntoView({ block: "start", behavior: "instant" });
    el?.querySelector<HTMLElement>(".nf-row")?.focus({ preventScroll: true });
  }, [jump]);

  const visit = seen ?? null;
  const rows = newsRows(items, tab, visit, now);
  const fresh = countNew(items, visit);

  const kinds = NEWS_TABS.map((t) => ({ id: t.tab, label: t.label, count: newsTabCount(items, t.tab) }));
  // A pick in the desktop index, often made deep in the feed: the new feed
  // starts at its newest item. Instant, since the items scrolled past are gone.
  const listRef = useRef<HTMLDivElement | null>(null);
  const pick = (id: string) => {
    const listTop = listRef.current?.getBoundingClientRect().top;
    const barH = barHeight();
    const y = listTop === undefined ? null : newsPickScroll({ listTop, barH });
    if (y !== null) window.scrollTo({ top: y, behavior: "instant" });
    setTab(id as NewsTab);
  };

  // The left half's desktop blocks (hidden below 1024px): the newest Official
  // story shown open, and this week counted by evidence.
  const lead = newsLead(items);
  const week = newsWeek(items, now);
  // Its link opens the row in the feed even when the hash already names it.
  const goLead = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!lead) return;
    e.preventDefault();
    window.history.replaceState(null, "", `#${lead.id}`);
    openItem(lead.id);
  };

  return (
    <div className="nw split">
      <header className="nw-head split-head">
        <h1>News</h1>
        <p className="nw-sum">{newsSummary(fresh, visit, version)}</p>
        <div className="nw-tabs" role="group" aria-label="Show">
          {NEWS_TABS.map((t) => (
            <button
              key={t.tab}
              type="button"
              className="nw-tab nw-focus"
              aria-pressed={tab === t.tab}
              onClick={() => setTab(t.tab)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <SplitIndex label="Show" rows={kinds} current={tab} onPick={pick} />
        <p className="nw-how nw-desk">{NEWS_HOW_TO}</p>
        {lead && (
          <article className="nw-lead nw-desk" aria-labelledby="nw-lead-h">
            <p className="nw-kick">Latest from Kuro</p>
            <h2 id="nw-lead-h">{lead.headline}</h2>
            <p className="nw-lead-body">{lead.body}</p>
            <div className="nw-lead-meta">
              {lead.sources[0] && <span>{lead.sources[0].name}</span>}
              <time dateTime={lead.publishedAt}>{agoLabel(lead, now)}</time>
              <a href={`#${lead.id}`} className="nw-lead-go nw-focus" onClick={goLead}>
                Open it in the feed
              </a>
            </div>
          </article>
        )}
        <section className="nw-week nw-desk" aria-labelledby="nw-week-h">
          <h2 id="nw-week-h">
            This week <small>{week.total === 1 ? "1 story" : `${week.total} stories`}</small>
          </h2>
          {week.tags.length > 0 && (
            <ul>
              {week.tags.map((t) => (
                <li key={t.tag}>
                  <EvidenceBars tag={t.tag} />
                  <span>{t.tag}</span>
                  <b>{t.count}</b>
                </li>
              ))}
            </ul>
          )}
          <p className="nw-code">{newsCodeLine(codes, now, startedAt, version)}</p>
        </section>
      </header>

      <div className="split-body">
        <div className="nw-list" ref={listRef}>
          {rows.map((r) => (
            <Fragment key={r.key}>
              {r.type === "day" && (
                <h2 className="nw-day">
                  <span>{r.day}</span>
                  <span className="sr-only">, </span>
                  <span className="nw-day-sub">{r.sub}</span>
                </h2>
              )}
              {r.type === "line" && (
                <p className="nw-line">
                  <span>{r.label}</span>
                  <i aria-hidden="true" />
                </p>
              )}
              {r.type === "item" && (
                <NewsRow
                  item={r.item}
                  buildNow={buildNow}
                  version={version}
                  when="clock"
                  fresh={r.fresh}
                  open={open.has(r.item.id)}
                  onToggle={() => toggle(r.item.id)}
                />
              )}
            </Fragment>
          ))}
        </div>

        {rows.length === 0 ? (
          <div className="nw-empty">
            <p>{newsEmptyText(tab, version, !!newestLiveCode(codes, now))}</p>
            {tab === "code" && <CodeTile codes={codes} builtAt={buildNow} />}
          </div>
        ) : (
          <p className="nw-foot">{newsFootText(version, startedAt)}</p>
        )}
      </div>
    </div>
  );
}
