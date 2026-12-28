import { describe, expect, it } from "vitest";
import {
  checkBannerOverlaps,
  checkBanners,
  checkBannerTiles,
  checkCharacters,
  checkCodes,
  checkConveneRules,
  checkEventByIdCalls,
  checkEvents,
  checkNews,
  checkOutfits,
  checkPrydwenTiers,
  checkRedirects,
  checkRenders,
  checkRigs,
  checkReruns,
  checkTierList,
  createReport,
  isDate,
  isHttpsUrl,
  isSafeSitePath,
  notDate,
} from "../scripts/data-rules.mjs";
import { collect } from "../scripts/check-data.mjs";

const allFiles = { publicFile: () => true };
const noFiles = { publicFile: () => false };

const banner = (over: Record<string, unknown> = {}) => ({
  id: "3.8-phase-1",
  startsAt: "2026-11-12T10:00:00+08:00",
  endsAt: "2026-12-03T09:59:00+08:00",
  characters: [{ name: "Lily" }],
  sources: ["https://example.com/notice"],
  ...over,
});

describe("dates", () => {
  it("accepts ISO timestamps with an offset or Z only", () => {
    expect(isDate("2026-12-03T03:59:00+08:00")).toBe(true);
    expect(isDate("2026-12-03T03:59Z")).toBe(true);
    expect(isDate("2026-12-03T03:59:00")).toBe(false);
    expect(isDate("2026-12-3")).toBe(false);
    expect(isDate(null)).toBe(false);
  });
  it("explains a missing offset", () => {
    expect(notDate("2026-12-03T03:59:00")).toMatch(/needs a UTC offset/);
    expect(notDate("soon")).toBe("soon");
  });
  it("isHttpsUrl rejects non-https schemes and junk", () => {
    expect(isHttpsUrl("https://www.youtube.com/watch?v=1")).toBe(true);
    expect(isHttpsUrl("http://example.com/a")).toBe(false);
    expect(isHttpsUrl("youtube.com/watch")).toBe(false);
    expect(isHttpsUrl("javascript:alert(1)")).toBe(false);
    expect(isHttpsUrl("data:text/html,hi")).toBe(false);
    expect(isHttpsUrl("ftp://example.com/file")).toBe(false);
    expect(isHttpsUrl(undefined)).toBe(false);
  });

  it("isSafeSitePath allows single-slash site paths and rejects scheme or protocol-relative URLs", () => {
    expect(isSafeSitePath("/")).toBe(true);
    expect(isSafeSitePath("/banners#phase-2")).toBe(true);
    expect(isSafeSitePath("//evil.example/x")).toBe(false);
    expect(isSafeSitePath("/\\evil.example/x")).toBe(false);
    expect(isSafeSitePath("https://evil.example/x")).toBe(false);
    expect(isSafeSitePath("javascript:alert(1)")).toBe(false);
    expect(isSafeSitePath("/ok\r\nSet-Cookie: a=1")).toBe(false);
  });
});

describe("checkBanners", () => {
  it("passes a clean file and collects ids, history and selectors", () => {
    const r = createReport();
    const { bannerIds, selectorIds } = checkBanners(
      {
        _meta: { version: "3.8" },
        banners: [banner()],
        history: [{ id: "3.7-phase-2" }],
        selectors: [{ id: "starpath-ii", startsAt: "2026-11-12T10:00:00+08:00", endsAt: "2026-12-21T10:00:00+08:00" }],
      },
      allFiles,
      r,
    );
    expect(r.errors).toEqual([]);
    expect([...bannerIds]).toEqual(["3.8-phase-1", "3.7-phase-2"]);
    expect([...selectorIds]).toEqual(["starpath-ii"]);
  });

  it("reports duplicates, bad dates, empty casts, missing art and bad sources", () => {
    const r = createReport();
    checkBanners(
      {
        _meta: {},
        banners: [
          banner(),
          banner({ startsAt: "2026-12-03T04:00:00", endsAt: "2026-12-01T00:00:00+08:00", characters: [], image: "/x.webp", sources: ["not a url"] }),
        ],
      },
      noFiles,
      r,
    );
    const all = r.errors.join("\n");
    expect(all).toMatch(/duplicate id/);
    expect(all).toMatch(/startsAt is not a date: 2026-12-03T04:00:00 \(needs a UTC offset/);
    expect(all).toMatch(/no characters/);
    expect(all).toMatch(/image not found in public\/: \/x.webp/);
    expect(all).toMatch(/source is not an https URL: not a url/);
    expect(all).toMatch(/_meta: missing version/);
  });

  it("checks nextVersion dates", () => {
    const r = createReport();
    checkBanners({ _meta: { version: "3.8" }, banners: [], nextVersion: { launchAt: "2026-12-22" } }, allFiles, r);
    expect(r.errors.join()).toMatch(/nextVersion: launchAt is not a date/);
  });

  it("flags a nextVersion block left at the live version", () => {
    const r = createReport();
    checkBanners({ _meta: { version: "4.0" }, banners: [], nextVersion: { version: "4.0", launchAt: "2026-12-22T00:00:00+08:00" } }, allFiles, r);
    expect(r.errors.join()).toMatch(/nextVersion: version 4\.0 is already the live version; delete the nextVersion block/);
    const ok = createReport();
    checkBanners({ _meta: { version: "3.8" }, banners: [], nextVersion: { version: "4.0", launchAt: "2026-12-22T00:00:00+08:00" } }, allFiles, ok);
    expect(ok.errors.join()).not.toMatch(/already the live version/);
  });

  it("warns (does not fail) when phases overlap, naming the one the site leads with", () => {
    const r = createReport();
    checkBannerOverlaps(
      [banner(), banner({ id: "3.8-phase-2", startsAt: "2026-12-03T04:00:00+08:00", endsAt: "2026-12-21T11:59:00+08:00" })],
      r,
    );
    expect(r.errors).toEqual([]);
    expect(r.warnings).toHaveLength(1);
    expect(r.warnings[0]).toMatch(/3.8-phase-2: starts 6 h before 3.8-phase-1 ends.*leads with 3.8-phase-2/);
  });

  it("does not warn for back-to-back phases", () => {
    const r = createReport();
    checkBannerOverlaps([banner(), banner({ id: "b", startsAt: "2026-12-03T09:59:00+08:00", endsAt: "2026-12-21T11:59:00+08:00" })], r);
    expect(r.warnings).toEqual([]);
  });
});

describe("checkEvents", () => {
  const ctx = (files: string[]) => ({ publicFile: (u: string) => files.includes(u), appRoutes: new Set(["/", "/events", "/whimpering-wastes"]) });
  const ev = (over: Record<string, unknown> = {}) => ({ id: "tower", name: "Tower", startsAt: "2026-11-12T10:00:00+08:00", endsAt: null, ...over });

  it("allows open-ended events and links to real pages", () => {
    const r = createReport();
    checkEvents({ events: [ev({ href: "/whimpering-wastes#rewards" })] }, ctx([]), r);
    expect(r.errors).toEqual([]);
  });

  it("reports a link to a page that doesn't exist", () => {
    const r = createReport();
    checkEvents({ events: [ev({ href: "/no-such-page" })] }, ctx([]), r);
    expect(r.errors.join()).toMatch(/href points at a page that doesn't exist: \/no-such-page/);
  });

  it("rejects non-site event hrefs including protocol-relative, https, and javascript", () => {
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)"]) {
      const r = createReport();
      checkEvents({ events: [ev({ href: bad })] }, ctx([]), r);
      expect(r.errors.join(), bad).toMatch(/href must be a path on this site/);
    }
  });

  it("requires the thumbnail for event art and says how to make it", () => {
    const r = createReport();
    checkEvents({ events: [ev({ image: "/images/events/tower.webp" })] }, ctx(["/images/events/tower.webp"]), r);
    expect(r.errors).toEqual(["events.json tower: thumbnail missing: /images/events/thumbs/tower.webp — run npm run thumbs:events"]);
    const ok = createReport();
    checkEvents({ events: [ev({ image: "/images/events/tower.webp" })] }, ctx(["/images/events/tower.webp", "/images/events/thumbs/tower.webp"]), ok);
    expect(ok.errors).toEqual([]);
  });

  describe("quest fields", () => {
    const quest = { reward: "400 Astrite", more: "plus materials", todo: "Block puzzles.", rewards: "400 Astrite and materials." };
    const errorsFor = (over: Record<string, unknown>) => {
      const r = createReport();
      checkEvents({ events: [ev(over)] }, ctx([]), r);
      return r.errors;
    };
    const one = (over: Record<string, unknown>, ...words: string[]) => {
      const errors = errorsFor(over);
      expect(errors).toHaveLength(1);
      for (const w of words) expect(errors[0]).toContain(w);
    };
    it("passes a quest event with its Astrite", () => expect(errorsFor({ quest, astrite: 400 })).toEqual([]));
    it("passes a quest event whose Astrite isn't a fixed total", () => expect(errorsFor({ quest, astrite: null })).toEqual([]));
    it("needs astrite on quest events", () => one({ quest }, "needs astrite"));
    it("rejects fractional Astrite", () => one({ quest, astrite: 12.5 }, "whole number"));
    it("rejects negative Astrite", () => one({ quest, astrite: -1 }, "whole number"));
    it("caps the reward at 16 characters", () => one({ quest: { ...quest, reward: "r".repeat(17) }, astrite: 0 }, "reward", "16"));
    it("caps the more line at 24 characters", () => one({ quest: { ...quest, more: "m".repeat(25) }, astrite: 0 }, "more", "24"));
    it("needs a todo line", () => one({ quest: { ...quest, todo: "" }, astrite: 0 }, "todo"));
    it("caps the todo line at 140 characters", () => one({ quest: { ...quest, todo: "t".repeat(141) }, astrite: 0 }, "todo"));
    it("needs the full reward line", () => {
      one({ quest: { reward: quest.reward, more: quest.more, todo: quest.todo }, astrite: 0 }, "quest.rewards is missing");
    });
    it("lets a note be left out, but not left empty", () => {
      expect(errorsFor({ quest: { ...quest, note: "Spend it first." }, astrite: 0 })).toEqual([]);
      one({ quest: { ...quest, note: " " }, astrite: 0 }, "quest.note");
    });
    it("takes trials as true or nothing", () => {
      expect(errorsFor({ quest: { ...quest, trials: true }, astrite: null })).toEqual([]);
      one({ quest: { ...quest, trials: "yes" }, astrite: 0 }, "quest.trials must be true or left out");
    });
  });

  it("keeps arrows out of link labels", () => {
    const r = createReport();
    checkEvents({ events: [ev({ href: "/events", hrefLabel: "Guide →" })] }, ctx([]), r);
    expect(r.errors).toEqual(["events.json tower: hrefLabel has an arrow; the link says where it goes without one"]);
  });

  it("checks eventById() calls against the event ids", () => {
    const r = createReport();
    checkEventByIdCalls([{ path: "app/x/page.tsx", text: 'eventById("tower"); eventById( "gone" )' }], new Set(["tower"]), r);
    expect(r.errors).toEqual(['app/x/page.tsx: eventById("gone") — no such event in data/events.json']);
  });
});

describe("checkNews", () => {
  const item = (over: Record<string, unknown> = {}) => ({
    id: "2026-11-28-anna-weapon",
    kind: "leak",
    tag: "Datamined",
    publishedAt: "2026-11-28T12:00:00+08:00",
    timeKnown: false,
    headline: "Anna's signature weapon",
    body: "A 5-star Rectifier.",
    spoiler: false,
    sources: [{ name: "Nanoka", url: "https://nanoka.cc/" }],
    ...over,
  });
  const code = (over: Record<string, unknown> = {}) =>
    item({ id: "2026-11-30-code", kind: "code", tag: "Official", code: "WUTHERINGGIFT", rewards: "50 Astrite", expiresAt: null, ...over });
  const errorsFor = (items: unknown[]) => {
    const r = createReport();
    checkNews({ _meta: { updatedAt: "2026-11-30T12:00:00+08:00" }, items }, r);
    return r.errors;
  };
  const one = (items: unknown[], words: string) => {
    const errors = errorsFor(items);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain(words);
  };

  it("passes a clean leak and a clean code item", () => {
    expect(errorsFor([item(), code()])).toEqual([]);
  });
  it("requires a headline", () => one([item({ headline: undefined })], "headline"));
  it("rejects an unknown kind", () => one([item({ kind: "rumour" })], "unknown kind"));
  it("rejects an unknown tag", () => one([item({ tag: "Hearsay" })], "unknown tag"));
  it("needs an offset on publishedAt", () => one([item({ publishedAt: "2026-11-27T12:00:00" })], "needs a UTC offset"));
  it("needs https source urls", () => {
    one([item({ sources: [{ name: "x", url: "ftp://x.y" }] })], "https");
    one([item({ sources: [{ name: "x", url: "http://x.y" }] })], "https");
    one([item({ sources: [{ name: "x", url: "javascript:alert(1)" }] })], "https");
  });
  it("needs at least one source", () => one([item({ sources: [] })], "source"));
  it("caps the headline at 60 characters", () => one([item({ headline: "h".repeat(61) })], "61 characters"));
  it("caps the body at 320 characters", () => one([item({ body: "b".repeat(321) })], "321 characters"));
  it("rejects duplicate ids", () => one([item(), item()], "duplicate id"));
  it("needs ids that work in a /news# link", () => one([item({ id: "Anna Kit" })], "lowercase words joined by hyphens"));
  it("keeps ids off the page's own ids", () => {
    one([item({ id: "main" })], "used by the page itself");
    one([item({ id: "site-index" })], "used by the page itself");
  });
  it("accepts hyphenated ids with digits", () => expect(errorsFor([item({ id: "anna-kit-2" })])).toEqual([]));
  it("keeps notices Official", () => one([item({ kind: "notice", tag: "Single leak" })], "must be Official"));
  it("needs the code on code items", () => one([code({ code: undefined })], "code"));
  it("flags an expired code headline still reading live, until a correction lands", () => {
    const expired = code({ headline: "Broadcast code X is live", expiresAt: "2026-12-13T08:00:00-08:00" });
    const r = createReport();
    checkNews({ items: [expired] }, r, { now: Date.parse("2026-12-28T12:00:00-05:00") });
    expect(r.errors).toHaveLength(1);
    expect(r.errors[0]).toContain('still says "is live"');
    const fixed = createReport();
    checkNews({ items: [{ ...expired, correction: "This code expired on December 13, 2026." }] }, fixed, { now: Date.parse("2026-12-28T12:00:00-05:00") });
    expect(fixed.errors).toEqual([]);
  });
  it("checks links against the site's pages", () => {
    const r = createReport();
    checkNews({ items: [item({ link: "/leaks" }), item({ id: "b", link: "/no-such-page" })] }, r, { appRoutes: new Set(["/leaks"]) });
    expect(r.errors).toEqual(["news.json b: link points at a page that doesn't exist: /no-such-page"]);
  });

  it("rejects protocol-relative and backslash news links", () => {
    for (const bad of ["//evil.example", "/\\evil.example", "https://evil.example", "javascript:alert(1)"]) {
      const r = createReport();
      checkNews({ items: [item({ link: bad })] }, r, { appRoutes: new Set(["/leaks"]) });
      expect(r.errors.join(), bad).toMatch(/link must be a path on this site/);
    }
  });
});

describe("checkCharacters and checkTierList", () => {
  const launched = (slug: string, over: Record<string, unknown> = {}) => ({
    slug,
    name: slug,
    game_version: "3.8",
    profile: { element: "Spectro", rarity: 5, portrait_url: `/images/chars/${slug}.webp` },
    pull_verdict: { verdict: "Pull", verdict_label: "Pull", banner_id: "3.8-phase-1", published_at: "2026-11-06" },
    build: { ranked_weapons: [{ name: "Lullaby" }], echo_sets: [{ name: "Set" }] },
    teams: [],
    teams_meta: {},
    sources: [],
    tier_badge: { tier: "S" },
    ...over,
  });
  const pre = (slug: string) =>
    launched(slug, {
      profile: { element: "Fusion", rarity: 5, portrait_url: `/images/chars/${slug}.webp`, uncertain_or_prerelease: true },
      pull_verdict: { verdict: "Wait", verdict_label: "Wait", banner_id: "3.8-phase-1", published_at: "2026-11-20", uncertain_or_prerelease: true },
      build: { uncertain_or_prerelease: true },
      teams_meta: { uncertain_or_prerelease: true },
      tier_badge: { tier: "UNKNOWN", uncertain_or_prerelease: true },
    });
  const ctx = (loader: string) => ({ publicFile: () => true, loaderSource: loader, bannerIds: new Set(["3.8-phase-1"]), selectorIds: new Set<string>() });

  it("passes launched and fully pre-release characters, and exempts pre-release from the tier list", () => {
    const r = createReport();
    const chars = checkCharacters(
      [
        { name: "lily.json", data: launched("lily") },
        { name: "anna.json", data: pre("anna") },
      ],
      ctx("@/data/characters/lily.json @/data/characters/anna.json"),
      r,
    );
    expect(r.errors).toEqual([]);
    expect([...chars.preReleaseSlugs]).toEqual(["anna"]);
    checkTierList({ tiers: [{ tier: "S", members: [{ slug: "lily" }] }] }, chars, r);
    expect(r.errors).toEqual([]);
  });

  it("caps the short pull verdict at 55 characters", () => {
    const r = createReport();
    const lily = launched("lily", { pull_verdict: { verdict: "Pull", verdict_label: "Pull", banner_id: "3.8-phase-1", published_at: "2026-11-06", short: "s".repeat(56) } });
    checkCharacters([{ name: "lily.json", data: lily }], ctx("@/data/characters/lily.json"), r);
    expect(r.errors).toHaveLength(1);
    expect(r.errors[0]).toContain("55 at most");
  });

  it("warns when a 5-star on a live banner has no short verdict", () => {
    const r = createReport();
    checkCharacters([{ name: "lily.json", data: launched("lily") }], { ...ctx("@/data/characters/lily.json"), liveBannerIds: new Set(["3.8-phase-1"]) }, r);
    expect(r.errors).toEqual([]);
    expect(r.warnings).toHaveLength(1);
    expect(r.warnings[0]).toContain("short verdict");
  });

  it("warns when a hero 5-star's short verdict is for another banner", () => {
    const r = createReport();
    const lily = launched("lily", { pull_verdict: { verdict: "Pull", verdict_label: "Pull", banner_id: "3.5-phase-1", published_at: "2026-06-01", short: "Pull" } });
    checkCharacters([{ name: "lily.json", data: lily }], { ...ctx("@/data/characters/lily.json"), bannerIds: new Set(["3.5-phase-1", "3.8-phase-1"]), heroBanners: new Map([["lily", "3.8-phase-1"]]) }, r);
    expect(r.errors).toEqual([]);
    expect(r.warnings).toHaveLength(1);
    expect(r.warnings[0]).toContain("3.8-phase-1");
  });

  it("doesn't warn when the short verdict is for her banner now", () => {
    const r = createReport();
    const lily = launched("lily", { pull_verdict: { verdict: "Pull", verdict_label: "Pull", banner_id: "3.8-phase-1", published_at: "2026-11-06", short: "Pull" } });
    checkCharacters([{ name: "lily.json", data: lily }], { ...ctx("@/data/characters/lily.json"), heroBanners: new Map([["lily", "3.8-phase-1"]]) }, r);
    expect(r.warnings).toEqual([]);
  });

  /* The 4.0 rehearsal (Dec 2026): with the banners entered, Anna's page still
     said "her banner phase has not been announced", and on launch day still
     said "not yet released". Data checks can't judge the words, but they can
     see a record that is a step behind the banners. */
  describe("an unreleased character the banners have caught up with", () => {
    const annaOn = (bannerId: string) => {
      const anna = pre("anna");
      (anna.pull_verdict as Record<string, unknown>).banner_id = bannerId;
      return [{ name: "anna.json", data: anna }];
    };
    const v4 = {
      ...ctx("@/data/characters/anna.json"),
      bannerIds: new Set(["3.8-phase-1", "4.0-phase-1"]),
      bannerRuns: new Map([["anna", [{ id: "4.0-phase-1", startsAt: "2026-12-22T10:00:00+08:00" }]]]),
    };
    const dec11 = Date.parse("2026-12-11T22:00:00+08:00");
    const dec22 = Date.parse("2026-12-22T12:00:00+08:00");

    it("warns when her banner is announced but her verdict still points at no banner", () => {
      const r = createReport();
      checkCharacters(annaOn("no-active-banner"), { ...v4, now: dec11 }, r);
      expect(r.errors).toEqual([]);
      expect(r.warnings).toHaveLength(1);
      expect(r.warnings[0]).toContain("4.0-phase-1");
      expect(r.warnings[0]).toContain("pull_verdict");
    });

    it("warns once her banner has started and she is still marked unreleased", () => {
      const r = createReport();
      checkCharacters(annaOn("4.0-phase-1"), { ...v4, now: dec22 }, r);
      expect(r.errors).toEqual([]);
      expect(r.warnings).toHaveLength(1);
      expect(r.warnings[0]).toContain("launch data");
    });

    it("stays quiet before her banner is announced", () => {
      const r = createReport();
      checkCharacters(annaOn("no-active-banner"), { ...v4, bannerRuns: new Map(), now: dec11 }, r);
      expect(r.warnings).toEqual([]);
    });

    it("stays quiet when her verdict names her banner and it hasn't started", () => {
      const r = createReport();
      checkCharacters(annaOn("4.0-phase-1"), { ...v4, now: dec11 }, r);
      expect(r.warnings).toEqual([]);
    });
  });

  it("rejects a half-flagged pre-release file", () => {
    const r = createReport();
    const half = pre("anna");
    (half.build as Record<string, unknown>).uncertain_or_prerelease = false;
    checkCharacters([{ name: "anna.json", data: half }], ctx("@/data/characters/anna.json"), r);
    expect(r.errors.join()).toMatch(/half-flagged pre-release state/);
  });

  it("reports bad JSON, a slug mismatch, a missing import and an unknown banner id", () => {
    const r = createReport();
    checkCharacters(
      [
        { name: "broken.json", error: "Unexpected token" },
        { name: "lily.json", data: launched("lilly", { pull_verdict: { verdict: "x", verdict_label: "x", banner_id: "9.9-phase-1", published_at: "2026-11-06" } }) },
      ],
      ctx(""),
      r,
    );
    const all = r.errors.join("\n");
    expect(all).toMatch(/broken.json: invalid JSON/);
    expect(all).toMatch(/slug "lilly" doesn't match the file name/);
    expect(all).toMatch(/not imported in lib\/characters.ts/);
    expect(all).toMatch(/banner_id "9.9-phase-1" is not a banner/);
  });

  it("rejects non-https URLs in character sources while keeping relative repo paths", () => {
    const r = createReport();
    const ok = launched("lily", {
      sources: [
        { file: "data/tier-list.json", note: "internal" },
        { file: "https://wutheringwaves.kurogames.com/en/main", note: "official" },
      ],
    });
    const bad = launched("hsin", {
      sources: [
        { file: "http://example.com/guide", note: "insecure" },
        { file: "javascript:alert(1)", note: "bad" },
      ],
    });
    checkCharacters(
      [
        { name: "lily.json", data: ok },
        { name: "hsin.json", data: bad },
      ],
      ctx("@/data/characters/lily.json @/data/characters/hsin.json"),
      r,
    );
    expect(r.errors).toEqual([
      "data/characters/hsin.json: source URL must use https: http://example.com/guide",
      "data/characters/hsin.json: source URL must use https: javascript:alert(1)",
    ]);
  });

  it("tier list: unplaced, double-placed, unknown slug and badge mismatch", () => {
    const r = createReport();
    const chars = checkCharacters(
      [
        { name: "lily.json", data: launched("lily") },
        { name: "hsin.json", data: launched("hsin", { tier_badge: { tier: "A" } }) },
        { name: "zani.json", data: launched("zani") },
      ],
      ctx("@/data/characters/lily.json @/data/characters/hsin.json @/data/characters/zani.json"),
      r,
    );
    checkTierList(
      {
        tiers: [
          { tier: "S", members: [{ slug: "lily" }, { slug: "hsin" }, { slug: "ghost" }] },
          { tier: "A", members: [{ slug: "lily" }, { name: "No Slug" }] },
        ],
      },
      chars,
      r,
    );
    const all = r.errors.join("\n");
    expect(all).toMatch(/lily: placed twice \(S and A\)/);
    expect(all).toMatch(/ghost: no character file/);
    expect(all).toMatch(/No Slug: member has no slug/);
    expect(all).toMatch(/zani.json: has a character file but no tier placement/);
    expect(all).toMatch(/hsin.json: tier_badge.tier is "A" but data\/tier-list.json places them in "S"/);
  });
});

describe("checkPrydwenTiers", () => {
  it("rejects tier keys the explorer has no row for", () => {
    const r = createReport();
    checkPrydwenTiers({ modes: { Overall: { DPS: { T0: ["Hsin"], T5: ["Calcharo"] } } } }, ["T0", "T1"], r);
    expect(r.errors).toEqual(['tier-list-prydwen.json modes.Overall.DPS: unknown tier "T5" — use one of T0, T1']);
  });
});

describe("checkCodes", () => {
  it("rejects an active code on the dead list (any case) and enforces the two-source rule", () => {
    const r = createReport();
    checkCodes({ active: [{ code: "WUWA2026", expiresAt: null }, { code: "live1", expiresAt: "2026-12-01", verifiedBy: ["a"] }] }, { expired: [{ code: "wuwa2026" }] }, r);
    expect(r.errors).toEqual([
      "codes.json WUWA2026: is active but also listed in codes-excluded.json",
      "codes.json WUWA2026: active codes need at least 2 verifiedBy sources, or 1 official Kuro source (two-source rule)",
      "codes.json live1: expiresAt is not a date: 2026-12-01 (needs a UTC offset, e.g. +08:00)",
      "codes.json live1: active codes need at least 2 verifiedBy sources, or 1 official Kuro source (two-source rule)",
    ]);
    expect(r.warnings).toEqual([]);
  });

  it("accepts two independent sources, or one official Kuro source", () => {
    const r = createReport();
    checkCodes(
      {
        _meta: { updatedAt: "2026-12-01T00:00:00+08:00" },
        active: [
          { code: "TWO", expiresAt: null, verifiedBy: ["https://example.com/a", "https://example.org/b"] },
          { code: "OFFICIAL", expiresAt: null, verifiedBy: ["https://wutheringwaves.kurogames.com/en/main/news"] },
        ],
      },
      {},
      r,
      Date.parse("2026-12-03T00:00:00+08:00"),
    );
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual([]);
  });

  it("rejects plaintext http:// sources even on kurogames.com", () => {
    const r = createReport();
    checkCodes(
      { active: [{ code: "INSECURE", expiresAt: null, verifiedBy: ["http://wutheringwaves.kurogames.com/en/main/news"] }] },
      {},
      r,
    );
    expect(r.errors).toEqual([
      "codes.json INSECURE: active codes need at least 2 verifiedBy sources, or 1 official Kuro source (two-source rule)",
    ]);
  });

  it("warns, without failing, when the active list has gone 30 days without a re-check", () => {
    const r = createReport();
    checkCodes(
      { _meta: { updatedAt: "2026-10-01T00:00:00+08:00" }, active: [{ code: "OLD", expiresAt: null, verifiedBy: ["https://example.com/a", "https://example.org/b"] }] },
      {},
      r,
      Date.parse("2026-12-03T00:00:00+08:00"),
    );
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual(["codes.json: active codes were last re-verified on 2026-10-01T00:00:00+08:00, over 30 days ago: re-check they still work"]);
  });
});

describe("checkRigs", () => {
  const figure = (over: Record<string, unknown> = {}) => ({ anim: "idle", json: "/rigs/a/a.json", atlas: "/rigs/a/a.atlas", pages: ["/rigs/a/a.webp"], place: [1, 0, 0, 1], ...over });
  const renders = { lily: {}, zani: {}, hsin: {}, lucy: {} };

  it("passes a live rig with its files, and a still one with its reason", () => {
    const r = createReport();
    checkRigs({ rigs: { lily: { status: "live", bleed: [0, 0, 0, 0], figures: [figure()] }, zani: { status: "still", reason: "different art" } } }, renders, { publicFile: () => true, fileSize: () => 1000 }, r);
    expect(r.errors).toEqual([]);
  });

  it("flags missing files, numbers, animations, reasons and renders, and oversized rigs", () => {
    const r = createReport();
    checkRigs(
      {
        rigs: {
          lily: { status: "live", bleed: [0, 0], figures: [figure({ anim: "", place: [1, 2, 3] })] },
          zani: { status: "still" },
          hsin: { status: "live", bleed: [0, 0, 0, 0], figures: [figure(), figure()] },
          lucy: { status: "live", bleed: [0, 0, 0, 0], figures: [figure({ pages: ["/rigs/a/gone.webp"] })] },
          anna: { status: "still", reason: "no rig" },
        },
      },
      renders,
      { publicFile: (u: string) => !u.includes("gone"), fileSize: () => 600_000 },
      r,
    );
    expect(r.errors).toEqual([
      "rigs.json lily: bleed must be 4 numbers",
      "rigs.json lily: a figure has no animation to play",
      "rigs.json lily: a figure's place must be 4 numbers",
      "rigs.json zani: a still entry needs the reason it isn't animated",
      "rigs.json hsin: the rig is 3.60 MB, over 3 MB",
      "rigs.json lucy: file not found in public/: /rigs/a/gone.webp",
      "rigs.json anna: no still render in renders.json: the art plays over it",
    ]);
  });
});

describe("checkCodes expiry", () => {
  it("flags an active code past its expiresAt", () => {
    const r = createReport();
    checkCodes(
      { _meta: { updatedAt: "2026-12-28T12:00:00-05:00" }, active: [{ code: "OLDCODE", expiresAt: "2026-12-13T08:00:00-08:00", verifiedBy: ["https://a.example/", "https://b.example/"] }] },
      { expired: [] },
      r,
      Date.parse("2026-12-28T12:00:00-05:00"),
    );
    expect(r.errors).toEqual(["codes.json OLDCODE: is listed active but expired 2026-12-13T08:00:00-08:00: move it to codes-excluded.json"]);
  });
});

describe("checkRenders", () => {
  it("requires sizes with real files and dimensions", () => {
    const r = createReport();
    checkRenders(
      {
        renders: {
          lily: { sizes: [{ file: "/r/lily-600.webp", w: 600, h: 1200 }] },
          hsin: { sizes: [] },
          zani: { sizes: [{ file: "/r/zani.webp", w: 0, h: 10 }] },
        },
      },
      { publicFile: (u: string) => u !== "/r/zani.webp" },
      r,
    );
    expect(r.errors).toEqual([
      "renders.json hsin: no sizes — add at least one { file, w, h }",
      "renders.json zani: size /r/zani.webp needs positive w and h",
      "renders.json zani: file not found in public/: /r/zani.webp",
    ]);
  });

  it("checks Home's hero framing numbers", () => {
    const sizes = [{ file: "/r/lily-600.webp", w: 600, h: 1200 }];
    const hero = { x: -151, y: 50, w: 660, tx: -71, ty: -7, tw: 170 };
    const r = createReport();
    checkRenders(
      {
        renders: {
          lily: { sizes, hero },
          hsin: { sizes, hero: { ...hero, w: "660" } },
          zani: { sizes, hero: { ...hero, tw: 0 } },
          iuno: { sizes, hero: { x: 0, y: 0, w: 600 } },
        },
      },
      allFiles,
      r,
    );
    expect(r.errors).toEqual([
      "renders.json hsin: hero.w must be a number",
      "renders.json zani: hero.tw must be above 0",
      "renders.json iuno: hero.tx must be a number",
      "renders.json iuno: hero.ty must be a number",
      "renders.json iuno: hero.tw must be a number",
    ]);
  });
});

describe("checkBannerTiles", () => {
  const render = (over: Record<string, unknown> = {}) => ({
    sizes: [{ file: "/r/x-1400.webp", w: 1000, h: 1400 }],
    focusX: 0.5, focusY: 0.15,
    hero: { x: 0, y: 50, w: 620, tx: -55, ty: -10, tw: 160 },
    ...over,
  });
  it("passes a face centred in the tile", () => {
    const r = createReport();
    checkBannerTiles({ renders: { anna: render() } }, { bannerCast: ["anna"] }, r);
    expect(r.errors).toEqual([]);
  });
  it("catches the Dec 23 cropped face: focus outside the tile margin", () => {
    const r = createReport();
    // Aemeath before the fix: focusX 0.425 (hair) with tx -26, tw 190 put
    // the focus at x 54.8, outside the 50px tile.
    checkBannerTiles({ renders: { aemeath: render({ focusX: 0.425, focusY: 0.12, sizes: [{ file: "/r/a.webp", w: 1022, h: 1400 }], hero: { x: -68, y: 50, w: 620, tx: -26, ty: -8, tw: 190 } }) } }, { bannerCast: ["aemeath"] }, r);
    expect(r.errors).toHaveLength(1);
    expect(r.errors[0]).toContain("outside the 8..42 margin");
  });
  it("requires hero frame and focus point for banner cast", () => {
    const r = createReport();
    checkBannerTiles({ renders: { a: render({ hero: undefined }), b: render({ focusY: undefined }) } }, { bannerCast: ["a", "b", "gone"] }, r);
    expect(r.errors).toHaveLength(3);
  });
});

describe("checkRedirects", () => {
  it("compares both lists, including the permanent flag", () => {
    const r = createReport();
    checkRedirects(
      [
        { source: "/codes", destination: "/", permanent: true },
        { source: "/guides", destination: "/characters", permanent: true },
      ],
      [
        { source: "/codes", destination: "/", permanent: true },
        { source: "/guides", destination: "/characters", permanent: false },
      ],
      r,
    );
    expect(r.errors).toEqual([
      "vercel.json: missing redirect from next.config.js: /guides -> /characters (308)",
      "next.config.js: missing redirect from vercel.json: /guides -> /characters (307)",
    ]);
  });
});

describe("checkConveneRules", () => {
  const good = () => ({
    _meta: { checked: "2026-11-29", sources: ["https://a.example/pity", "https://b.example/gacha"] },
    astritePerPull: 160,
    resonator: { tide: "Radiant Tide", hardPity: 80, featuredChance: 0.5, guaranteeAfterLoss: true },
    weapon: { tide: "Forging Tide", hardPity: 80, featuredChance: 1, guaranteeAfterLoss: false },
  });
  const run = (file: unknown) => {
    const r = createReport();
    checkConveneRules(file, r);
    return r.errors;
  };
  it("passes well-formed rules", () => {
    expect(run(good())).toEqual([]);
  });
  it("needs two sources and a checked date", () => {
    const f = good();
    f._meta = { checked: "Nov 29", sources: ["https://a.example/pity"] };
    expect(run(f)).toEqual([
      "convene-rules.json: _meta.sources needs at least two https URLs (two-source rule)",
      "convene-rules.json: _meta.checked must be a YYYY-MM-DD date, got Nov 29",
    ]);
  });
  it("rejects numbers the calculator can't plan on", () => {
    const f = good();
    f.astritePerPull = 0;
    f.weapon.hardPity = 79.5;
    f.resonator.featuredChance = 1.5;
    expect(run(f)).toEqual([
      "convene-rules.json: astritePerPull must be a positive whole number, got 0",
      "convene-rules.json: resonator.featuredChance must be in (0, 1], got 1.5",
      "convene-rules.json: weapon.hardPity must be a positive whole number, got 79.5",
    ]);
  });
  it("rejects a 50/50 with no guarantee (no worst case exists)", () => {
    const f = good();
    f.resonator.guaranteeAfterLoss = false;
    expect(run(f)).toEqual([
      "convene-rules.json: resonator: a featured chance below 1 needs guaranteeAfterLoss, or there's no worst case to plan on",
    ]);
  });
});

describe("the real data", () => {
  it("passes every rule (same as npm run check)", async () => {
    const { errors } = await collect();
    expect(errors).toEqual([]);
  });
});

describe("checkReruns", () => {
  const versions = ["1.0", "1.1", "1.2", "1.3", "1.4", "2.0", "2.1", "2.2", "2.3", "2.4", "2.5", "2.6", "2.7", "2.8", "3.0", "3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8"];
  const good = () => ({
    versions,
    excluded: ["Lucy"],
    last: [
      { name: "Carlotta", element: "Glacio", weapon: "Pistols", phase: 23 },
      { name: "Jiyan", element: "Aero", weapon: "Broadblade", phase: 39, pickOne: "3.5" },
    ],
  });
  const run = (file: unknown) => {
    const r = createReport();
    checkReruns(file, r);
    return r.errors;
  };
  it("passes a well-formed file", () => {
    expect(run(good())).toEqual([]);
  });
  it("reports a duplicate name", () => {
    const f = good();
    f.last.push({ ...f.last[0] });
    expect(run(f).join("\n")).toMatch(/Carlotta.*twice/);
  });
  it("reports a phase past the version list", () => {
    const f = good();
    f.last[0].phase = 99;
    expect(run(f).join("\n")).toMatch(/Carlotta.*phase 99/);
  });
  it("reports a version list that doesn't put 3.8 Phase 1 at 45", () => {
    expect(run({ ...good(), versions: versions.slice(1) }).join("\n")).toMatch(/3\.8 Phase 1/);
  });
  it("reports an unknown element", () => {
    const f = good();
    f.last[0].element = "Wind";
    expect(run(f).join("\n")).toMatch(/Wind/);
  });
});

describe("checkOutfits", () => {
  const outfit = (over: Record<string, unknown> = {}) => ({
    id: "jinhsi-peach-blossom",
    name: "Peach Blossom",
    image: "/images/outfits/jinhsi-peach-blossom.webp",
    sources: ["https://wutheringwaves.kurogames.com/en/main/news"],
    ...over,
  });

  it("passes valid outfits", () => {
    const r = createReport();
    checkOutfits({ items: [outfit()] }, allFiles, r);
    expect(r.errors).toEqual([]);
  });

  it("rejects bad ids, duplicates, missing/unsafe images, and non-https sources", () => {
    const r = createReport();
    checkOutfits(
      {
        items: [
          outfit(),
          outfit(),
          outfit({ id: "Bad ID", image: "//evil.example/a.png", sources: ["javascript:alert(1)", "http://example.com/a"] }),
          outfit({ id: "missing-img", image: "/images/outfits/missing.webp", sources: ["https://example.com/ok"] }),
        ],
      },
      noFiles,
      r,
    );
    const all = r.errors.join("\n");
    expect(all).toMatch(/duplicate id/);
    expect(all).toMatch(/id must be lowercase words joined by hyphens: Bad ID/);
    expect(all).toMatch(/image must be a path in public\/: \/\/evil\.example\/a\.png/);
    expect(all).toMatch(/source is not an https URL: javascript:alert\(1\)/);
    expect(all).toMatch(/source is not an https URL: http:\/\/example\.com\/a/);
    expect(all).toMatch(/image not found in public\/: \/images\/outfits\/missing\.webp/);
  });
});
