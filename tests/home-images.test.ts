import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Hero from "@/components/home/Hero";
import { BUILD_NOW } from "@/lib/data";
import { heroArtShown } from "@/lib/hero";
import { buildHero } from "@/lib/hero-data";

/* Home was slow on phones (Dec 2026 audit): its main image took 12.2s on
   slow 4G. Two causes, both fixed here. */

describe("Home's hero renders", () => {
  // The five hidden renders (about 1MB at phone size) waited in the page,
  // fighting the shown one for a slow connection.
  it("puts only the shown character's render in the page at first", () => {
    expect([0, 1, 2, 3, 4, 5].map((i) => heroArtShown(i, 2, false))).toEqual([false, false, true, false, false, false]);
  });

  it("adds the rest once the page has loaded or someone switches", () => {
    expect([0, 1, 2, 3, 4, 5].every((i) => heroArtShown(i, 2, true))).toBe(true);
  });
});

describe("Home's image hint", () => {
  // A preload() in the page went into Home's prefetch data too, so every
  // page with a link to Home downloaded the 262KB render at high priority.
  // The hero's own fetchPriority="high" image puts the hint in Home's HTML.
  it("isn't sent from the page, where other pages' prefetches pick it up", () => {
    expect(fs.readFileSync("app/page.tsx", "utf8")).not.toMatch(/\bpreload\(/);
  });
});

describe("Home's first HTML", () => {
  const { phases, cast } = buildHero();
  const html = renderToStaticMarkup(createElement(Hero, { phases, cast, buildNow: BUILD_NOW }));
  const tag = (cls: string) => html.match(new RegExp(`<div class="${cls}[^"]*"[^>]*>(.*?)</div>`))?.[1] ?? "";

  it("has one hero render, the shown character's", () => {
    expect(tag("hs-art").match(/<img/g)).toHaveLength(1);
  });

  // The tiles are 160px pictures cut from 800px renders: at normal priority
  // they shared a slow connection with the hero render, the page's main image.
  it("asks for the tile pictures after the hero render", () => {
    const tiles = html.match(/<button[^>]*class="hs-tile[^>]*>.*?<\/button>/g) ?? [];
    const imgs = tiles.flatMap((b) => b.match(/<img[^>]*>/g) ?? []);
    expect(imgs.length).toBeGreaterThan(0);
    for (const img of imgs) expect(img).toMatch(/fetchPriority="low"|fetchpriority="low"/);
  });

  // The 4.0 rehearsal: a new 5-star on launch day has a face but no render
  // yet, and her tile's face asked at normal priority.
  it("asks for a face tile (no render yet) after the hero render too", () => {
    const noArt = cast.map((c, i) => (i === 0 ? { ...c, art: null } : c));
    const html2 = renderToStaticMarkup(createElement(Hero, { phases, cast: noArt, buildNow: BUILD_NOW }));
    const face = html2.match(/<img class="hs-tile-face"[^>]*>/)?.[0] ?? "";
    expect(face).not.toBe("");
    expect(face).toMatch(/fetchPriority="low"|fetchpriority="low"/);
  });
});
