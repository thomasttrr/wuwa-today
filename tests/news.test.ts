import { describe, expect, it } from "vitest";
import { agoLabel, NEWS_TAGS, newestFirst, newsLinkLabel, type NewsItem } from "@/lib/news";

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
    expect(newsLinkLabel("/version-4-0", "3.8")).toBe("Open the Version 4.0 page");
    expect(newsLinkLabel("/version", "")).toBe("Open the Version page");
  });

  it("falls back for pages it can't name", () => {
    expect(newsLinkLabel("/somewhere-new", "3.8")).toBe("Read more");
    expect(newsLinkLabel("https://example.com/post", "3.8")).toBe("Read more");
  });
});
