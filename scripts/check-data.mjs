#!/usr/bin/env node
/**
 * check-data.mjs — fails the build when the data files would ship a broken
 * page. Runs automatically before `npm run build` (the "prebuild" script),
 * and on its own with `npm run check`. No dependencies.
 *
 * The rules themselves live in data-rules.mjs as pure functions (tested in
 * tests/data-rules.test.ts); this file only reads the files and reports.
 *
 * Errors (exit 1) are things that break a page or a link:
 *   - character files: missing required fields, slug/filename mismatch,
 *     unknown element/rarity, missing portrait or weapon icon, a file that
 *     lib/characters.ts doesn't import, a pull verdict pointing at an
 *     unknown banner id
 *   - banners/events: duplicate ids, unparseable dates, end before start,
 *     an event link to a page that doesn't exist, a missing image or event
 *     thumbnail, a banner source that isn't an http(s) URL
 *   - eventById("…") calls in the app that name an event that isn't there
 *   - tier list: every character file placed exactly once, no member
 *     without a character file, tier_badge letters matching placements
 *     (pre-release characters — all five uncertain_or_prerelease flags set
 *     and a tier_badge of "UNKNOWN" — are exempt: they have no placement
 *     and no build data until launch, and a half-flagged file is an error);
 *     community tiers limited to the letters the tier explorer knows
 *   - renders.json entries with no sizes or a missing file
 *   - rigs.json (animated art): a missing file or still render, no animation, a rig over 3 MB
 *   - an active redeem code that is also on the excluded/expired list
 *   - next.config.js and vercel.json redirects disagreeing
 * Warnings are printed but don't fail the build (e.g. overlapping phases,
 * or an unreleased character whose banner is announced or has started).
 *
 * It checks shape and references only. It never judges game facts.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  checkBanners,
  checkBannerTiles,
  checkCharacters,
  checkCodes,
  checkConveneRules,
  checkReruns,
  checkEventByIdCalls,
  checkEvents,
  checkNews,
  checkOutfits,
  checkPrydwenTiers,
  checkRedirects,
  checkRenders,
  checkRigs,
  checkTierList,
  createReport,
  heroKey,
} from "./data-rules.mjs";

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Read every data file under `root`, run every rule, return the report. */
export async function collect(root = DEFAULT_ROOT) {
  const rel = (...p) => path.join(root, ...p);
  const readJson = (p) => JSON.parse(fs.readFileSync(rel(p), "utf8"));
  const exists = (p) => fs.existsSync(rel(p));
  const publicFile = (url) => exists(path.join("public", decodeURI(url.split("?")[0])));
  const r = createReport();

  // App routes (static segments only; dynamic segments are checked separately).
  const appRoutes = new Set();
  (function walk(dir, route) {
    for (const ent of fs.readdirSync(rel(dir), { withFileTypes: true })) {
      if (!ent.isDirectory()) {
        if (ent.name === "page.tsx") appRoutes.add(route || "/");
        continue;
      }
      if (ent.name.startsWith("[")) continue;
      walk(path.join(dir, ent.name), `${route}/${ent.name}`);
    }
  })("app", "");

  const appSources = [];
  (function scan(dir) {
    for (const ent of fs.readdirSync(rel(dir), { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) scan(p);
      else if (/\.tsx?$/.test(ent.name)) appSources.push({ path: p.replace(/\\/g, "/"), text: fs.readFileSync(rel(p), "utf8") });
    }
  })("app");

  const bannersFile = readJson("data/banners.json");
  const { bannerIds, selectorIds } = checkBanners(bannersFile, { publicFile }, r);
  const liveBannerIds = new Set((bannersFile.banners ?? []).filter((b) => Date.parse(b.endsAt) > Date.now()).map((b) => b.id));
  // Home's hero cast: the current version's 5-stars, by name, and their banner.
  const heroBanners = new Map(
    (bannersFile.banners ?? [])
      .filter((b) => b.id.startsWith(`${bannersFile._meta?.version}-`))
      .flatMap((b) => (b.characters ?? []).filter((c) => c.rarity === 5).map((c) => [heroKey(c.name), b.id])),
  );
  const eventIds = checkEvents(readJson("data/events.json"), { publicFile, appRoutes }, r);
  checkEventByIdCalls(appSources, eventIds, r);
  checkNews(readJson("data/news.json"), r, { appRoutes });
  checkOutfits(readJson("data/outfits.json"), { publicFile }, r);

  const charFiles = fs
    .readdirSync(rel("data/characters"))
    .filter((f) => f.endsWith(".json"))
    .map((name) => {
      try {
        return { name, data: readJson(`data/characters/${name}`) };
      } catch (e) {
        return { name, error: e.message };
      }
    });
  // Every banner a character is named on, for records left behind by them.
  const bannerRuns = new Map();
  for (const b of bannersFile.banners ?? []) {
    for (const c of b.characters ?? []) {
      const k = heroKey(c.name);
      bannerRuns.set(k, [...(bannerRuns.get(k) ?? []), { id: b.id, startsAt: b.startsAt }]);
    }
  }
  // The build clock: WUWA_BUILD_NOW previews another day (lib/status.ts).
  const now = Date.parse(process.env.WUWA_BUILD_NOW ?? "") || Date.now();
  const chars = checkCharacters(charFiles, { publicFile, loaderSource: fs.readFileSync(rel("lib/characters.ts"), "utf8"), bannerIds, selectorIds, liveBannerIds, heroBanners, bannerRuns, now }, r);
  checkTierList(readJson("data/tier-list.json"), chars, r);
  checkPrydwenTiers(readJson("data/tier-list-prydwen.json"), readJson("data/tier-order.json").prydwen, r);
  const rendersFile = readJson("data/renders.json");
  checkRenders(rendersFile, { publicFile }, r);
  // Live/next banner cast: current version's phase 5-stars, plus label-only
  // collab 5-stars whose verdict says they are on the banner now (Lucy/Rebecca).
  const slugify = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const bannerCast = new Set([
    ...(bannersFile.banners ?? [])
      .filter((b) => b.id.startsWith(`${bannersFile._meta?.version}-`) && Date.parse(b.endsAt) > now)
      .flatMap((b) => (b.characters ?? []).filter((c) => c.rarity === 5).map((c) => slugify(c.name))),
    ...charFiles.filter((f) => /on the banner now/.test(f.data?.pull_verdict?.verdict_label ?? "")).map((f) => f.name.replace(/\.json$/, "")),
  ]);
  checkBannerTiles(rendersFile, { bannerCast }, r);
  const fileSize = (url) => fs.statSync(rel(path.join("public", decodeURI(url)))).size;
  checkRigs(readJson("data/rigs.json"), rendersFile.renders ?? {}, { publicFile, fileSize }, r);
  checkConveneRules(readJson("data/convene-rules.json"), r);
  checkReruns(readJson("data/reruns.json"), r);

  const codes = readJson("data/codes.json");
  checkCodes(codes, readJson("data/codes-excluded.json"), r);

  const require = createRequire(pathToFileURL(rel("package.json")));
  const nextConfig = require(rel("next.config.js"));
  const fromNext = typeof nextConfig.redirects === "function" ? await nextConfig.redirects() : [];
  const fromVercel = exists("vercel.json") ? readJson("vercel.json").redirects ?? [] : [];
  checkRedirects(fromNext, fromVercel, r);

  return {
    errors: r.errors,
    warnings: r.warnings,
    summary: `${charFiles.length} characters, ${bannerIds.size} banner ids, ${eventIds.size} events, ${codes.active?.length ?? 0} active codes`,
  };
}

// CLI: only when run directly (tests import collect()).
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const { errors, warnings, summary } = await collect();
  for (const w of warnings) console.warn(`warn  ${w}`);
  if (errors.length) {
    for (const e of errors) console.error(`ERROR ${e}`);
    console.error(`\ncheck-data: ${errors.length} error(s). Fix the data above before building.`);
    process.exit(1);
  }
  console.log(`check-data: OK (${summary}${warnings.length ? `, ${warnings.length} warning(s)` : ""})`);
}
