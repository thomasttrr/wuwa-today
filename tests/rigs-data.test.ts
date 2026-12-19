/* data/rigs.json (written by `npm run rigs`) and what the pages get from it (lib/rigs.ts). */
import { createHash } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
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
    // vercel.json caches content-hashed rig assets as immutable without matching arbitrary unhashed 404 paths.
    const vercel = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
    const rule = vercel.headers.find((h: { source: string }) => h.source.startsWith("/rigs/"));
    expect(rule?.source).toBeTruthy();
    expect(rule.source).not.toBe("/rigs/(.*)");
    expect(rule.headers).toContainEqual({ key: "Cache-Control", value: "public, max-age=31536000, immutable" });

    const require = createRequire(import.meta.url);
    const { pathToRegexp } = require("next/dist/compiled/path-to-regexp") as { pathToRegexp: (p: string) => RegExp };
    const matcher = pathToRegexp(rule.source);
    for (const dir of fs.readdirSync("public/rigs")) {
      for (const name of fs.readdirSync(`public/rigs/${dir}`)) {
        expect(name).toMatch(/^[a-z-]+\.[0-9a-f]{10}(-\d+)?\.(json|atlas|webp|png)$/);
        expect(matcher.test(`/rigs/${dir}/${name}`), `/rigs/${dir}/${name}`).toBe(true);
      }
    }
    expect(matcher.test("/rigs/hsin/hsin.json")).toBe(false);
    expect(matcher.test("/rigs/hsin/nonexistent")).toBe(false);
  });

  it("leaves no stray files in public/rigs", () => {
    const listed = new Set(live.flatMap(([, r]) => urlsOf(r)));
    for (const dir of fs.readdirSync("public/rigs"))
      for (const name of fs.readdirSync(`public/rigs/${dir}`)) expect(listed.has(`/rigs/${dir}/${name}`), `${dir}/${name}`).toBe(true);
  });
});

/* Still pictures drawn from their own rig (scripts/rigs/still.mjs): renders.json `from: "rig"`. */
describe("pictures drawn from their rigs", () => {
  type Drawn = { sizes: { file: string; w: number }[]; thumbs?: { file: string }[]; from?: string; rig?: string };
  const drawn = Object.entries(rendersData.renders as Record<string, Drawn>).filter(([, r]) => r.from === "rig");
  const sha10 = (url: string) => createHash("sha256").update(fs.readFileSync(file(url))).digest("hex").slice(0, 10);

  it.skipIf(!drawn.length).each(drawn)("%s is named by its content, so a new picture never reuses a cached name", (slug, r) => {
    // Phones keep /images/ files for 30 days and the offline worker serves pictures it has.
    for (const s of r.sizes) {
      const m = /^\/images\/renders\/([a-z0-9-]+)\.([0-9a-f]{10})-(\d+)\.webp$/.exec(s.file);
      expect(m, s.file).not.toBeNull();
      expect(m?.[1]).toBe(slug);
      expect(m?.[2], s.file).toBe(sha10(s.file));
    }
    // Small copies carry their largest picture's name.
    const stem = base([...r.sizes].sort((a, b) => b.w - a.w)[0].file).replace(/-\d+\.webp$/, "");
    for (const t of r.thumbs ?? []) {
      expect(base(t.file)).toMatch(new RegExp(`^${stem.replace(".", "\\.")}-w\\d+\\.webp$`));
      expect(fs.existsSync(file(t.file)), t.file).toBe(true);
    }
  });

  it.skipIf(!drawn.length).each(drawn)("%s was drawn from the rig it animates with, and fits it closely", (slug, r) => {
    // `npm run rigs` redraws these pictures from the current rig: a picture from an older rig is stale.
    const rig = rigs[slug];
    expect(rig.status, rig.reason).toBe("live");
    expect(rig.figures).toHaveLength(1);
    expect(r.rig).toBe(base(rig.figures[0].json).replace(/\.json$/, ""));
    expect(rig.figures[0].fit.overlap).toBeGreaterThanOrEqual(0.99);
    expect(Math.abs(rig.figures[0].fit.width - 1)).toBeLessThanOrEqual(0.01);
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
