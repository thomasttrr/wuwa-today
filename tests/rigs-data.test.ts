/* data/rigs.json (written by `npm run rigs`) and what the pages get from it (lib/rigs.ts). */
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import rendersData from "@/data/renders.json";
import rigsData from "@/data/rigs.json";
import { characterSlugs } from "@/lib/characters";
import { buildHero } from "@/lib/hero-data";
import { resonatorProps } from "@/lib/resonator-props";
import { liveFor } from "@/lib/rigs";

type Figure = { source: string; anim: string; json: string; atlas: string; pages: string[]; place: number[]; fit: { overlap: number; width: number } };
type Entry = { status: string; reason?: string; render: string; bleed: number[]; bytes: number; figures: Figure[] };
const rigs = (rigsData as unknown as { rigs: Record<string, Entry> }).rigs;
const renders = (rendersData as { renders: Record<string, { sizes: { file: string; w: number }[] }> }).renders;
const live = Object.entries(rigs).filter(([, r]) => r.status === "live");
const file = (url: string) => `public${url}`;
const base = (url: string) => url.slice(url.lastIndexOf("/") + 1);
const urlsOf = (r: Entry) => r.figures.flatMap((f) => [f.json, f.atlas, ...f.pages]);

describe("data/rigs.json", () => {
  it("has the roster live, and a reason for every still character", () => {
    // A run that broke would leave most of the roster still: a floor catches it.
    expect(live.length).toBeGreaterThanOrEqual(40);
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

  it("animates the four Rover pages with one Male + Female pair", () => {
    const rovers = ["aero-rover", "electro-rover", "havoc-rover", "spectro-rover"].map((s) => rigs[s]);
    expect(rovers[0].status).toBe("live");
    expect(rovers[0].figures.map((f) => base(f.json).split(".")[0])).toEqual(["rover-male", "rover-female"]);
    for (const r of rovers) expect(r).toEqual(rovers[0]);
  });

  it.each(live)("%s ships its files, within budget", (_slug, r) => {
    const urls = urlsOf(r);
    for (const url of urls) expect(fs.existsSync(file(url)), url).toBe(true);
    const shipped = urls.reduce((n, url) => n + fs.statSync(file(url)).size, 0);
    expect(shipped).toBe(r.bytes);
    expect(shipped).toBeLessThanOrEqual(3_000_000);
    // Each atlas names its pages by the files shipped beside it.
    for (const f of r.figures) {
      const atlasLines = fs.readFileSync(file(f.atlas), "utf8").split(/\r?\n/);
      for (const page of f.pages) expect(atlasLines).toContain(base(page));
    }
  });

  it.each(live)("%s sits on its current still render", (slug, r) => {
    // Placement was measured on the largest still render; a new render needs `npm run rigs`.
    const largest = [...renders[slug].sizes].sort((a, b) => b.w - a.w)[0];
    expect(r.render).toBe(largest.file);
    for (const f of r.figures) {
      expect(f.fit.overlap).toBeGreaterThanOrEqual(0.95);
      expect(Math.abs(f.fit.width - 1)).toBeLessThanOrEqual(0.03);
      expect(f.place).toHaveLength(4);
      for (const v of f.place) expect(Number.isFinite(v)).toBe(true);
    }
    expect(r.bleed).toHaveLength(4);
    for (const v of r.bleed) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(0.2);
    }
  });

  it("names every file by its content, so the host can let phones keep it for a year", () => {
    // vercel.json caches /rigs/ as immutable: a changed rig must arrive under a new name.
    for (const dir of fs.readdirSync("public/rigs"))
      for (const name of fs.readdirSync(`public/rigs/${dir}`)) expect(name).toMatch(/^[a-z-]+\.[0-9a-f]{10}(-\d+)?\.(json|atlas|webp|png)$/);
    const vercel = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
    const rule = vercel.headers.find((h: { source: string }) => h.source === "/rigs/(.*)");
    expect(rule?.headers).toContainEqual({ key: "Cache-Control", value: "public, max-age=31536000, immutable" });
  });

  it("leaves no stray files in public/rigs", () => {
    const listed = new Set(live.flatMap(([, r]) => urlsOf(r)));
    for (const dir of fs.readdirSync("public/rigs"))
      for (const name of fs.readdirSync(`public/rigs/${dir}`)) expect(listed.has(`/rigs/${dir}/${name}`), `${dir}/${name}`).toBe(true);
  });
});

describe("liveFor", () => {
  const [slug] = live[0];
  const stillSlug = characterSlugs().find((s) => rigs[s]?.status !== "live")!;

  it("gives a page only what it needs to play the art", () => {
    const rig = liveFor(slug)!;
    expect(Object.keys(rig).sort()).toEqual(["bleed", "figures"]);
    expect(Object.keys(rig.figures[0]).sort()).toEqual(["anim", "atlas", "json", "pages", "place"]);
    expect(liveFor("aero-rover")!.figures).toHaveLength(2);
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

  // The cast rides on every page (the Menu shows the hero's pick), so its art stays small.
  it("reaches the home hero and the Menu, a few hundred bytes a character", () => {
    const { cast } = buildHero();
    for (const c of cast) if (c.art) expect(c.art.live ?? null).toEqual(liveFor(c.slug));
    expect(cast.some((c) => c.art?.live)).toBe(true);
    for (const c of cast) expect(JSON.stringify(c.art?.live ?? null).length).toBeLessThan(700);
  });
});
