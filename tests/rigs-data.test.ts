/* data/rigs.json (written by `npm run rigs`) and what the pages get from it (lib/rigs.ts). */
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import rendersData from "@/data/renders.json";
import rigsData from "@/data/rigs.json";
import { characterSlugs } from "@/lib/characters";
import { resonatorProps } from "@/lib/resonator-props";
import { liveFor } from "@/lib/rigs";

type Entry = {
  status: string;
  reason?: string;
  json: string;
  atlas: string;
  pages: string[];
  render: string;
  place: number[];
  bleed: number[];
  fit: { overlap: number; width: number };
  bytes: number;
};
const rigs = (rigsData as unknown as { rigs: Record<string, Entry> }).rigs;
const renders = (rendersData as { renders: Record<string, { sizes: { file: string; w: number }[] }> }).renders;
const live = Object.entries(rigs).filter(([, r]) => r.status === "live");
const file = (url: string) => `public${url}`;
const base = (url: string) => url.slice(url.lastIndexOf("/") + 1);

describe("data/rigs.json", () => {
  it("has live rigs, and a reason for every still one", () => {
    expect(live.length).toBeGreaterThan(0);
    for (const [slug, r] of Object.entries(rigs)) {
      expect(["live", "still"], slug).toContain(r.status);
      if (r.status === "still") expect(r.reason, slug).toBeTruthy();
    }
  });

  it("names only characters that have a still render", () => {
    const slugs = new Set(characterSlugs());
    for (const slug of Object.keys(rigs)) {
      expect(slugs.has(slug), slug).toBe(true);
      expect(renders[slug], slug).toBeDefined();
    }
  });

  it.each(live)("%s ships its files, within budget", (slug, r) => {
    const urls = [r.json, r.atlas, ...r.pages];
    for (const url of urls) expect(url.startsWith(`/rigs/${slug}/`), url).toBe(true);
    for (const url of urls) expect(fs.existsSync(file(url)), url).toBe(true);
    const shipped = urls.reduce((n, url) => n + fs.statSync(file(url)).size, 0);
    expect(shipped).toBe(r.bytes);
    expect(shipped).toBeLessThanOrEqual(3_000_000);
    // The atlas names its pages by the files shipped beside it.
    const atlasLines = fs.readFileSync(file(r.atlas), "utf8").split(/\r?\n/);
    for (const page of r.pages) expect(atlasLines).toContain(base(page));
  });

  it.each(live)("%s sits on its current still render", (slug, r) => {
    // Placement was measured on the largest still render; a new render needs `npm run rigs`.
    const largest = [...renders[slug].sizes].sort((a, b) => b.w - a.w)[0];
    expect(r.render).toBe(largest.file);
    expect(r.fit.overlap).toBeGreaterThanOrEqual(0.95);
    expect(Math.abs(r.fit.width - 1)).toBeLessThanOrEqual(0.03);
    expect(r.place).toHaveLength(4);
    for (const v of r.place) expect(Number.isFinite(v)).toBe(true);
    expect(r.bleed).toHaveLength(4);
    for (const v of r.bleed) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(0.2);
    }
  });

  it("leaves no stray files in public/rigs", () => {
    for (const dir of fs.readdirSync("public/rigs")) {
      const r = rigs[dir];
      expect(r?.status, dir).toBe("live");
      const listed = new Set([r.json, r.atlas, ...r.pages].map(base));
      for (const name of fs.readdirSync(`public/rigs/${dir}`)) expect(listed.has(name), `${dir}/${name}`).toBe(true);
    }
  });
});

describe("liveFor", () => {
  const [slug] = live[0];
  const stillSlug = characterSlugs().find((s) => rigs[s]?.status !== "live")!;

  it("gives a page only what it needs to play the art", () => {
    expect(Object.keys(liveFor(slug)!).sort()).toEqual(["anim", "atlas", "bleed", "json", "pages", "place"]);
  });

  it("is null where a character keeps the still picture", () => {
    expect(liveFor(stillSlug)).toBeNull();
    expect(liveFor("not-a-character")).toBeNull();
    expect(liveFor(null)).toBeNull();
  });

  it("reaches the character page", () => {
    expect(resonatorProps(slug)?.art?.live).toEqual(liveFor(slug));
    expect(resonatorProps(stillSlug)?.art?.live ?? null).toBeNull();
  });
});
