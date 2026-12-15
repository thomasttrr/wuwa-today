import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { versionStatus } from "@/lib/hero";
import { beats, find, rules, specificity } from "./css-rules";
import { buildHero } from "@/lib/hero-data";
import { noQuestsLine } from "@/lib/quests";
import { tickerLines } from "@/lib/ticker";

/* The 4.0 dry run: from the end of the last 3.8 phase (Mon Dec 21 11:59)
   until the 4.0 banners go into banners.json, Home's hero said "Banner
   ended" and never named 4.0, and the empty quest lists didn't say why. */

const at = (s: string) => Date.parse(s);
const { phases, cast } = buildHero();
const next = { version: "4.0", launchAt: "2026-12-22T00:00:00+08:00" };

describe("the hero card between versions", () => {
  it("stays the banner's own while a phase is still running", () => {
    expect(versionStatus(phases, next, at("2026-12-21T11:00:00+08:00"))).toBeNull();
  });

  it("stays the banner's own when no next version is pending", () => {
    expect(versionStatus(phases, null, at("2026-12-21T14:00:00+08:00"))).toBeNull();
  });

  it("counts down to the launch once every phase has ended", () => {
    const s = versionStatus(phases, next, at("2026-12-21T14:00:00+08:00"));
    expect(s).toMatchObject({ tag: "Banner ended", timerLabel: "Version 4.0 lands in", when: "Tue Dec 22, 00:00", target: at(next.launchAt) });
    expect(s?.link).toBeUndefined();
    // 11:59 to 00:00 is 12h 01m; 14:00 is 2h 01m in.
    expect(s?.pct).toBe(17);
  });

  it("says the version is out, with no banners yet and a way to the leaks", () => {
    expect(versionStatus(phases, next, at("2026-12-22T12:00:00+08:00"))).toMatchObject({
      tag: "Banner ended",
      timerLabel: "Version 4.0 is out",
      count: "Banners not listed yet",
      target: null,
      pct: 100,
      link: { href: "/banners", text: "See the leaked lineup" },
    });
  });

  it("is what Home's hero shows, and Home passes the next version only while it's pending", () => {
    expect(fs.readFileSync("components/home/Hero.tsx", "utf8")).toMatch(/versionStatus\(phases, nextVersion, t\) \?\?/);
    expect(fs.readFileSync("app/page.tsx", "utf8")).toMatch(/nextVersion=\{nextVersionPending && nextVersion/);
  });
});

describe("the hero card's button", () => {
  it("is a paper pill on the dark card, over the hero's link reset", () => {
    const b = find(rules("app/home-select.css"), ".hs .hs-link")[0]?.body ?? "";
    expect(b).toMatch(/background:\s*var\(--paper\)/);
    expect(b).toMatch(/color:\s*var\(--ink\)/);
    expect(b).toMatch(/border-radius:\s*999px/);
    expect(beats(specificity(".hs .hs-link"), specificity(".hs a"))).toBeGreaterThan(0);
  });
});

describe("the ticker between versions", () => {
  it("says the next version is out once it has launched", () => {
    expect(tickerLines({ nextVersion: next, phases, cast, codes: [], quests: [] }, at("2026-12-22T12:00:00+08:00"))[0]).toBe("Version 4.0 is out");
  });
});

describe("an empty quest list", () => {
  const launch = { version: "4.0", at: at(next.launchAt) };

  it("points to the next version's events once it's out", () => {
    expect(noQuestsLine(launch, at("2026-12-22T12:00:00+08:00"), "Nothing to play right now.")).toBe("4.0’s events go in once Kuro posts them.");
  });

  it("keeps its own line before the launch, or with no next version", () => {
    expect(noQuestsLine(launch, at("2026-12-21T14:00:00+08:00"), "Nothing to play right now.")).toBe("Nothing to play right now.");
    expect(noQuestsLine(null, at("2026-12-22T12:00:00+08:00"), "Nothing is live right now.")).toBe("Nothing is live right now.");
  });

  it("is used on Events and in Home's quest log", () => {
    expect(fs.readFileSync("components/events/EventsPage.tsx", "utf8")).toMatch(/noQuestsLine\(/);
    expect(fs.readFileSync("components/home/QuestLog.tsx", "utf8")).toMatch(/noQuestsLine\(/);
  });
});
