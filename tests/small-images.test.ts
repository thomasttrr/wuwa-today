import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CharactersPage from "@/components/characters/CharactersPage";
import Hero from "@/components/home/Hero";
import { faceSrcSet } from "@/lib/characters-page";
import { rosterProps } from "@/lib/characters-props";
import { BUILD_NOW } from "@/lib/data";
import { buildHero } from "@/lib/hero-data";
import { fullRender } from "@/lib/renders";

/* Phones downloaded pictures far bigger than they show (Dec 2026 audit):
   Characters' 500px faces at about 127px, Home's tiles cut from 800px
   renders at about 165px. Each now offers small copies to pick from. */

const CHARS = path.join(process.cwd(), "public", "images", "chars");
const faces = fs.readdirSync(CHARS).filter((f) => f.endsWith(".webp"));

describe("Characters faces", () => {
  it("offer 280px and 400px copies beside the 500px original", () => {
    expect(faceSrcSet("/images/chars/lily.webp")).toBe(
      "/images/chars/w280/lily.webp 280w, /images/chars/w400/lily.webp 400w, /images/chars/lily.webp 500w",
    );
  });

  it("have both small copies on disk for every face", () => {
    const missing = faces.flatMap((f) =>
      ["w280", "w400"].filter((w) => !fs.existsSync(path.join(CHARS, w, f))).map((w) => `${w}/${f}`),
    );
    expect(missing).toEqual([]);
  });

  it("let the browser pick by the face's shown width", () => {
    const html = renderToStaticMarkup(createElement(CharactersPage, rosterProps()));
    const img = html.match(/<span class="cr-sq"><img[^>]*>/)?.[0] ?? "";
    expect(img).toContain('srcSet="/images/chars/w280/');
    // Measured: (100vw - 71px) / 2.4 under 1024px, (100vw - 227px) / 7.2 from it.
    expect(img).toContain('sizes="(min-width: 1024px) calc((100vw - 227px) / 7.2), calc((100vw - 71px) / 2.4)"');
  });
});

describe("Home's tile pictures", () => {
  it("come from the small render copies, then the smallest full render", () => {
    expect(fullRender("lily")?.thumbSrcSet).toBe(
      "/images/renders/lily-w240.webp 240w, /images/renders/lily-w480.webp 480w, /images/renders/lily-w560.webp 560w, /images/renders/lily-800.webp 926w",
    );
  });

  it("use that list in the tiles, not the hero's", () => {
    const { phases, cast } = buildHero();
    const html = renderToStaticMarkup(createElement(Hero, { phases, cast, buildNow: BUILD_NOW }));
    const tiles = (html.match(/<button[^>]*class="hs-tile[^>]*>.*?<\/button>/g) ?? []).join("");
    const lists = [...tiles.matchAll(/srcSet="([^"]*)"/g)].map((m) => m[1]);
    expect(lists.length).toBeGreaterThan(0);
    for (const list of lists) expect(list).toMatch(/-w240\.webp 240w/);
  });
});
