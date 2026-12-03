import { describe, expect, it } from "vitest";
import {
  agoLabel,
  clockLabel,
  countNew,
  hashTarget,
  isNewItem,
  NEWS_TABS,
  NEWS_TAGS,
  newestFirst,
  newsEmptyText,
  newsFootText,
  newsLinkLabel,
  newsRows,
  newsSummary,
  newsPickScroll,
  newsTabCount,
  nextSeen,
  parseSeen,
  serializeSeen,
  type NewsItem,
} from "@/lib/news";

const at = (s: string) => Date.parse(s);
const now = at("2026-11-30T21:00:00+08:00");

describe("agoLabel", () => {
  it("counts server days for items with only a date", () => {
    expect(agoLabel({ publishedAt: "2026-11-30T12:00:00+08:00", timeKnown: false }, now)).toBe("Today");
    expect(agoLabel({ publishedAt: "2026-11-29T12:00:00+08:00", timeKnown: false }, now)).toBe("Yesterday");
    expect(agoLabel({ publishedAt: "2026-11-27T12:00:00+08:00", timeKnown: false }, now)).toBe("3 days ago");
  });
  it("shows hours for items under a day old with a known time", () => {
    expect(agoLabel({ publishedAt: "2026-11-30T16:00:00+08:00", timeKnown: true }, now)).toBe("5h ago");
    expect(agoLabel({ publishedAt: "2026-11-30T20:40:00+08:00", timeKnown: true }, now)).toBe("Just now");
  });
  it("uses server days, not 24-hour spans, across midnight UTC+8", () => {
    const late = at("2026-12-01T00:30:00+08:00");
    expect(agoLabel({ publishedAt: "2026-11-30T23:00:00+08:00", timeKnown: false }, late)).toBe("Yesterday");
    expect(agoLabel({ publishedAt: "2026-11-30T23:00:00+08:00", timeKnown: true }, late)).toBe("1h ago");
  });
});

describe("newestFirst", () => {
  const item = (id: string, publishedAt: string) => ({ id, publishedAt }) as NewsItem;
  it("sorts by publishedAt and keeps file order on ties", () => {
    const items = [item("a", "2026-11-17T12:00:00+08:00"), item("b", "2026-11-28T12:00:00+08:00"), item("c", "2026-11-17T12:00:00+08:00")];
    expect(newestFirst(items).map((i) => i.id)).toEqual(["b", "a", "c"]);
  });
});

describe("NEWS_TAGS", () => {
  it("matches the spec's shapes and bars", () => {
    expect(NEWS_TAGS.Official).toEqual({ bars: 5, look: "filled" });
    expect(NEWS_TAGS.Datamined).toEqual({ bars: 5, look: "filled" });
    expect(NEWS_TAGS["In-game lore"]).toEqual({ bars: 5, look: "filled" });
    expect(NEWS_TAGS["Repeated leak"]).toEqual({ bars: 4, look: "outlined" });
    expect(NEWS_TAGS["Single leak"]).toEqual({ bars: 2, look: "grey" });
    expect(NEWS_TAGS.Speculation).toEqual({ bars: 1, look: "dashed" });
  });
});

describe("newsLinkLabel", () => {
  it("names the page an item links to", () => {
    expect(newsLinkLabel("/leaks", "3.8")).toBe("Open the Leaks page");
    expect(newsLinkLabel("/version", "3.8")).toBe("Open the Version 3.8 page");
    expect(newsLinkLabel("/version#4-0", "3.8")).toBe("Open the Version 4.0 page");
    expect(newsLinkLabel("/version", "")).toBe("Open the Version page");
  });

  it("falls back for pages it can't name", () => {
    expect(newsLinkLabel("/somewhere-new", "3.8")).toBe("Read more");
    expect(newsLinkLabel("https://example.com/post", "3.8")).toBe("Read more");
  });
});

/* ---------- The News page (plan 2) ---------- */

const it2 = (id: string, kind: NewsItem["kind"], publishedAt: string, extra: Partial<NewsItem> = {}): NewsItem => ({
  id,
  kind,
  tag: kind === "leak" ? "Single leak" : "Official",
  publishedAt,
  timeKnown: false,
  headline: id,
  body: id,
  spoiler: false,
  sources: [{ name: "x", url: "https://x.y" }],
  ...extra,
});
const page = [
  it2("showcases", "leak", "2026-11-29T12:00:00+08:00"),
  it2("weapons", "leak", "2026-11-28T12:00:00+08:00"),
  it2("date", "notice", "2026-11-28T09:00:00+08:00"),
  it2("gameplay", "reveal", "2026-11-20T12:00:00+08:00"),
];
const sunEve = at("2026-11-29T20:00:00+08:00");
const seenFri = { upTo: at("2026-11-28T12:00:00+08:00"), on: at("2026-11-27T21:00:00+08:00") };

describe("NEWS_TABS", () => {
  it("lists All, then the four kinds", () => {
    expect(NEWS_TABS.map((t) => t.label)).toEqual(["All", "Notices", "Leaks", "Codes", "Reveals"]);
    expect(NEWS_TABS.map((t) => t.tab)).toEqual(["all", "notice", "leak", "code", "reveal"]);
  });
});

describe("saved visits", () => {
  it("round-trips", () => {
    expect(parseSeen(serializeSeen({ upTo: 1, on: 2 }))).toEqual({ upTo: 1, on: 2 });
  });
  it("treats anything else as no visit", () => {
    for (const raw of [null, "", "{", "[]", '{"upTo":"x","on":2}', '{"upTo":1}', "null", "7"]) expect(parseSeen(raw)).toBeNull();
  });
  it("rejects times no date can hold, so the page never crashes on them", () => {
    for (const raw of ['{"upTo":1795924800000,"on":1e20}', '{"upTo":1e20,"on":1}', '{"upTo":-1,"on":1}']) expect(parseSeen(raw)).toBeNull();
  });
  it("moves up to the newest item when you leave", () => {
    expect(nextSeen(null, page, 99)).toMatchObject({ upTo: at("2026-11-29T12:00:00+08:00"), on: 99 });
  });
  it("never moves back", () => {
    const later = at("2026-12-05T12:00:00+08:00");
    expect(nextSeen({ upTo: later, on: 1 }, page, 99)).toMatchObject({ upTo: later, on: 99 });
  });
  it("starts at zero with no items", () => {
    expect(nextSeen(null, [], 99)).toEqual({ upTo: 0, on: 99, ids: [] });
  });
  it("remembers every item you were shown, and the ones from visits before", () => {
    expect(nextSeen({ upTo: 1, on: 1, ids: ["old"] }, page, 99).ids).toEqual(["showcases", "weapons", "date", "gameplay", "old"]);
    expect(nextSeen({ upTo: 1, on: 1, ids: ["date"] }, page, 99).ids).toEqual(["showcases", "weapons", "date", "gameplay"]);
  });
  it("keeps the ids it remembers to a few hundred", () => {
    const many = Array.from({ length: 900 }, (_, i) => `x${i}`);
    expect(nextSeen({ upTo: 1, on: 1, ids: many }, page, 99).ids).toHaveLength(400);
  });
  it("round-trips the ids, and drops ids that aren't a list of strings", () => {
    expect(parseSeen(serializeSeen({ upTo: 1, on: 2, ids: ["a", "b"] }))).toEqual({ upTo: 1, on: 2, ids: ["a", "b"] });
    expect(parseSeen('{"upTo":1,"on":2,"ids":[1,2]}')).toEqual({ upTo: 1, on: 2 });
    expect(parseSeen('{"upTo":1,"on":2,"ids":"a"}')).toEqual({ upTo: 1, on: 2 });
  });
});

/* Muse sometimes adds an item days after the date it carries. A visit saved
   with ids counts anything it never showed you as new, whatever its date. */
const seenIds = { upTo: at("2026-11-28T12:00:00+08:00"), on: at("2026-11-28T21:00:00+08:00"), ids: ["weapons", "date"] };

describe("isNewItem", () => {
  it("is never new before a first visit", () => expect(isNewItem(page[0], null)).toBe(false));
  it("goes by date for a visit saved before ids were kept", () => {
    expect(page.map((n) => isNewItem(n, seenFri))).toEqual([true, false, false, false]);
  });
  it("goes by id when the visit has them, so a late, back-dated item still counts", () => {
    expect(page.map((n) => isNewItem(n, seenIds))).toEqual([true, false, false, true]);
  });
});

describe("countNew", () => {
  it("is zero with no saved visit", () => expect(countNew(page, null)).toBe(0));
  it("counts only items after the visit", () => expect(countNew(page, seenFri)).toBe(1));
  it("counts a late, back-dated item you never saw", () => expect(countNew(page, seenIds)).toBe(2));
});

describe("newsRows", () => {
  it("groups by server day, with the last-visit line before the first older item", () => {
    const rows = newsRows(page, "all", seenFri, sunEve);
    expect(rows.map((r) => r.type)).toEqual(["day", "item", "line", "day", "item", "item", "day", "item"]);
    const days = rows.filter((r) => r.type === "day");
    expect(days.map((d) => [d.day, d.sub])).toEqual([
      ["Today", "Sun Nov 29"],
      ["Yesterday", "Sat Nov 28"],
      ["Fri Nov 20", "9 days ago"],
    ]);
    expect(rows.find((r) => r.type === "line")).toMatchObject({ label: "Your last visit, Fri Nov 27" });
  });
  it("has no line on a first visit, with nothing new, or with everything new", () => {
    const none = (seen: Parameters<typeof newsRows>[2]) => newsRows(page, "all", seen, sunEve).some((r) => r.type === "line");
    expect(none(null)).toBe(false);
    expect(none({ upTo: at("2026-11-30T12:00:00+08:00"), on: 1 })).toBe(false);
    expect(none({ upTo: at("2026-11-01T12:00:00+08:00"), on: 1 })).toBe(false);
  });
  it("marks each item you haven't seen", () => {
    const fresh = newsRows(page, "all", seenIds, sunEve).flatMap((r) => (r.type === "item" ? [[r.item.id, r.fresh]] : []));
    expect(fresh).toEqual([
      ["showcases", true],
      ["weapons", false],
      ["date", false],
      ["gameplay", true],
    ]);
  });
  it("drops the line when a new item sits under it", () => {
    expect(newsRows(page, "all", seenIds, sunEve).some((r) => r.type === "line")).toBe(false);
    // Only the dated-new item is new on the Leaks tab: the line stays.
    const leaks = newsRows(page, "leak", seenIds, sunEve);
    expect(leaks.map((r) => r.type)).toEqual(["day", "item", "line", "day", "item"]);
  });
  it("filters by kind", () => {
    const rows = newsRows(page, "notice", seenFri, sunEve);
    expect(rows.filter((r) => r.type === "item").map((r) => (r.type === "item" ? r.item.id : ""))).toEqual(["date"]);
    expect(rows.map((r) => r.type)).toEqual(["day", "item"]);
  });
  it("follows the live clock, not the build", () => {
    const rows = newsRows(page, "all", null, at("2026-12-03T20:00:00+08:00"));
    expect(rows[0]).toMatchObject({ type: "day", day: "Sun Nov 29", sub: "4 days ago" });
  });
  it("files an item from the future under Today", () => {
    const rows = newsRows([it2("soon", "notice", "2026-11-30T12:00:00+08:00")], "all", null, sunEve);
    expect(rows[0]).toMatchObject({ type: "day", day: "Today" });
  });
});

describe("page copy", () => {
  it("titles the page from the visit", () => {
    expect(newsSummary(3, seenFri, "3.8")).toBe("3 new since your last visit.");
    expect(newsSummary(0, seenFri, "3.8")).toBe("Nothing new since your last visit.");
    expect(newsSummary(5, null, "3.8")).toBe("Everything since 3.8 began, newest first.");
  });
  it("says what an empty tab means", () => {
    expect(newsEmptyText("code", "3.8", true)).toBe("No new codes since 3.8 began. Kuro’s standing code still works.");
    expect(newsEmptyText("code", "3.8", false)).toBe("No new codes since 3.8 began.");
    expect(newsEmptyText("leak", "3.8", true)).toBe("Nothing in this tab since 3.8 began.");
  });
  it("says how far back the page goes", () => {
    expect(newsFootText("3.8", "2026-11-12T10:00:00+08:00")).toBe(
      "That’s everything since Version 3.8 began on Thu Nov 12. Older news leaves this page when a version ends.",
    );
    expect(newsFootText("3.8", null)).toBe("That’s everything since Version 3.8 began. Older news leaves this page when a version ends.");
  });
});

describe("clockLabel", () => {
  it("shows server time when the time is known", () => {
    expect(clockLabel({ publishedAt: "2026-11-29T14:20:00+08:00", timeKnown: true })).toBe("14:20");
    expect(clockLabel({ publishedAt: "2026-11-29T06:20:00Z", timeKnown: true })).toBe("14:20");
    expect(clockLabel({ publishedAt: "2026-11-29T02:05:00+08:00", timeKnown: true })).toBe("02:05");
  });
  it("shows nothing when only the date is known", () => {
    expect(clockLabel({ publishedAt: "2026-11-29T12:00:00+08:00", timeKnown: false })).toBeNull();
  });
});

describe("hashTarget", () => {
  it("finds the item a /news# link names", () => {
    expect(hashTarget("#weapons", page)).toBe("weapons");
    expect(hashTarget("weapons", page)).toBe("weapons");
  });
  it("ignores anything else", () => {
    for (const h of ["#nope", "", "#", "#%E0%A4%A"]) expect(hashTarget(h, page)).toBeNull();
  });
});

describe("newsPickScroll", () => {
  it("takes the reader back to the top of the feed after a pick made deep in it", () => {
    expect(newsPickScroll({ listTop: -2400, barH: 64 })).toBe(0);
    expect(newsPickScroll({ listTop: 63, barH: 64 })).toBe(0);
  });

  it("leaves the page where it is while the feed's top is still in view", () => {
    expect(newsPickScroll({ listTop: 64, barH: 64 })).toBeNull();
    expect(newsPickScroll({ listTop: 120, barH: 64 })).toBeNull();
  });
});

describe("newsTabCount", () => {
  it("counts the rows each tab shows, All being the sum of the kinds", () => {
    const kinds = NEWS_TABS.map((t) => t.tab).filter((t) => t !== "all");
    for (const k of kinds) {
      expect(newsTabCount(page, k)).toBe(newsRows(page, k, null, sunEve).filter((r) => r.type === "item").length);
    }
    expect(newsTabCount(page, "all")).toBe(kinds.reduce((n, k) => n + newsTabCount(page, k), 0));
    expect(newsTabCount(page, "all")).toBe(page.length);
  });
});
