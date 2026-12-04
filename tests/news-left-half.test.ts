import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import NewsPage from "@/components/news/NewsPage";
import { NEWS_HOW_TO, newsCodeLine, newsLead, newsWeek, type NewsItem } from "@/lib/news";
import { DESK, find, rules } from "./css-rules";

/* The News page's left half on desktop was a title, one line, then ~400px of
   empty colour above the kind index. Tom (Dec 2026), "Blend 1, 3 and 5": the
   index moves up under the summary with a how-to-read line, the newest
   Official story shows open under it, and this week's count by evidence
   sits at the foot. Desktop only: phones keep the tabs and the feed. */

const at = (s: string) => Date.parse(s);
const now = at("2026-12-03T21:00:00+08:00");

const item = (id: string, publishedAt: string, over: Partial<NewsItem> = {}): NewsItem => ({
  id,
  kind: "leak",
  tag: "Single leak",
  publishedAt,
  timeKnown: false,
  headline: `Headline ${id}`,
  body: `Body ${id}`,
  spoiler: false,
  sources: [{ name: `Source ${id}`, url: `https://example.com/${id}` }],
  ...over,
});
const official = (id: string, publishedAt: string, over: Partial<NewsItem> = {}) => item(id, publishedAt, { kind: "notice", tag: "Official", ...over });

// Newest first, as the page gets them.
const items = [
  item("leak-new", "2026-12-03T18:00:00+08:00"),
  official("broadcast", "2026-12-03T12:00:00+08:00"),
  item("datamine", "2026-11-30T12:00:00+08:00", { tag: "Datamined" }),
  item("leak-2", "2026-11-28T12:00:00+08:00"),
  official("old", "2026-11-26T12:00:00+08:00"),
];

describe("the lead story", () => {
  it("is the newest Official item, even with a leak newer than it", () => {
    expect(newsLead(items)?.id).toBe("broadcast");
  });

  it("skips an Official item marked as a spoiler, and is null with none left", () => {
    expect(newsLead([official("sp", "2026-12-03T12:00:00+08:00", { spoiler: true }), ...items.slice(2)])?.id).toBe("old");
    expect(newsLead([item("a", "2026-12-03T12:00:00+08:00")])).toBeNull();
  });
});

describe("this week at a glance", () => {
  it("counts the last 7 server days, today included, by evidence, strongest first", () => {
    // Nov 27 to Dec 3: everything but Nov 26's notice.
    expect(newsWeek(items, now)).toEqual({
      total: 4,
      tags: [
        { tag: "Official", count: 1 },
        { tag: "Datamined", count: 1 },
        { tag: "Single leak", count: 2 },
      ],
    });
  });

  it("is empty in a quiet week", () => {
    expect(newsWeek(items, at("2026-12-20T12:00:00+08:00"))).toEqual({ total: 0, tags: [] });
  });
});

describe("the code line", () => {
  const standing = { code: "WUTHERINGGIFT", expiresAt: null, addedAt: "2024-05-23" };
  it("names a code added since the version began", () => {
    expect(newsCodeLine([standing, { code: "NEW40", expiresAt: null, addedAt: "2026-12-01" }], now, "2026-11-12T10:00:00+08:00", "3.8")).toBe("New code: NEW40");
  });
  it("says there's none new, and which code still works", () => {
    expect(newsCodeLine([standing], now, "2026-11-12T10:00:00+08:00", "3.8")).toBe("No new codes since 3.8 began. WUTHERINGGIFT still works.");
  });
  it("says so when nothing works", () => {
    expect(newsCodeLine([], now, null, "3.8")).toBe("No working codes right now.");
  });
});

describe("the how-to-read line", () => {
  it("explains the bars and the spoiler covers", () => {
    expect(NEWS_HOW_TO).toMatch(/bars/i);
    expect(NEWS_HOW_TO).toMatch(/spoiler/i);
  });
});

const page = (list: NewsItem[]) =>
  renderToStaticMarkup(
    createElement(NewsPage, {
      items: list,
      version: "3.8",
      buildNow: now,
      startedAt: "2026-11-12T10:00:00+08:00",
      codes: [{ code: "WUTHERINGGIFT", expiresAt: null, addedAt: "2024-05-23" }],
    }),
  );

describe("the left half's markup", () => {
  const html = page(items);
  const head = html.slice(html.indexOf("<header"), html.indexOf("</header>"));

  it("runs title, summary, index, how-to line, lead story, then the week", () => {
    const order = ["<h1>", "nw-sum", "split-index", "nw-how", "nw-lead", "nw-week"].map((s) => head.indexOf(s));
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("shows the lead story open, with its source, age and a link to its row", () => {
    const lead = head.slice(head.indexOf("nw-lead"), head.indexOf("nw-week"));
    expect(lead).toContain("Headline broadcast");
    expect(lead).toContain("Body broadcast");
    expect(lead).toContain("Source broadcast");
    expect(lead).toContain("Today");
    expect(lead).toMatch(/href="#broadcast"/);
  });

  it("counts the week with the feed's evidence bars and gives the code line", () => {
    const week = head.slice(head.indexOf("nw-week"));
    expect(week).toMatch(/4 stories/);
    expect(week.match(/class="ev-bars"/g)).toHaveLength(3);
    expect(week).toContain("No new codes since 3.8 began. WUTHERINGGIFT still works.");
  });

  it("leaves the lead story out when there's no Official item", () => {
    expect(page([item("a", "2026-12-03T12:00:00+08:00")])).not.toContain("nw-lead");
  });
});

describe("the left half's CSS", () => {
  const rs = rules("app/news-select.css");
  it("shows the new blocks from 1024px only", () => {
    expect(rs.find((r) => r.media === "" && r.selectors.includes(".nw-desk"))?.body).toMatch(/display:\s*none/);
    expect(find(rs, ".nw-desk", DESK)[0]?.body).toMatch(/display:\s*block/);
  });

  it("lifts the index under the summary and sets the week at the foot", () => {
    expect(find(rs, ".nw .split-index", DESK)[0]?.body).toMatch(/margin-top:\s*0/);
    expect(find(rs, ".nw-week", DESK)[0]?.body).toMatch(/margin-top:\s*auto/);
  });

  it("draws the lit bars in ink on the coloured half", () => {
    expect(find(rs, ".nw-head .ev-bars i.on")[0]?.body).toMatch(/background:\s*var\(--ink\)/);
  });

  it("uses no gradients or blur", () => {
    const src = rs.map((r) => r.body).join("\n");
    expect(src).not.toMatch(/gradient|blur\(/);
  });
});
