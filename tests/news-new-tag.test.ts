import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import NewsRow from "@/components/news/NewsRow";
import type { NewsItem } from "@/lib/news";
import { find, rules } from "./css-rules";

/* The News page tags each item you haven't seen, since an item Muse adds
   late (with an earlier date) sits under the last-visit line. */

const item: NewsItem = {
  id: "late",
  kind: "leak",
  tag: "Single leak",
  publishedAt: "2026-11-28T12:00:00+08:00",
  timeKnown: false,
  headline: "Late leak",
  body: "Body",
  spoiler: false,
  sources: [{ name: "x", url: "https://x.y" }],
};
const row = (fresh?: boolean) => renderToStaticMarkup(createElement(NewsRow, { item, buildNow: 0, fresh }));

describe("the New tag", () => {
  it("shows on a row you haven't seen, inside its button, and nowhere else", () => {
    expect(row(true)).toMatch(/<button[^>]*class="nf-row[^"]*"[^>]*>[\s\S]*<span class="nf-new">New<\/span>[\s\S]*<\/button>/);
    expect(row(false)).not.toContain("nf-new");
    expect(row()).not.toContain("nf-new");
  });

  it("is passed from the News page's rows", () => {
    expect(fs.readFileSync("components/news/NewsPage.tsx", "utf8")).toMatch(/fresh=\{r\.fresh\}/);
  });

  it("is filled in the site colour with ink text, like Outfits' New tag", () => {
    const b = find(rules("app/select.css"), ".nf-new")[0]?.body ?? "";
    expect(b).toMatch(/background:\s*var\(--el\)/);
    expect(b).toMatch(/color:\s*var\(--ink\)/);
    expect(b).toMatch(/border-radius:\s*999px/);
  });

  it("counts on Home's pill by id, so a late item shows there too", () => {
    expect(fs.readFileSync("components/news/NewPill.tsx", "utf8")).toMatch(/countNew\(items,/);
    expect(fs.readFileSync("app/page.tsx", "utf8")).toMatch(/newsSeen=\{news\.map\(\(\{ id, publishedAt \}\) => \(\{ id, publishedAt \}\)\)\}/);
  });
});
