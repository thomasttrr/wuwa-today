import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { formatServerWeekday, relSpan } from "../lib/dates";
import { landingScroll, nextLaunchRow, openingTab, tabHash, upcoming, versionTabs } from "../lib/version-page";

const CURRENT = { version: "3.8", startsAt: "2026-11-12T09:41:00+08:00", endsAt: "2026-12-21T11:59:00+08:00" };
const NEXT = { version: "4.0", launchAt: "2026-12-22T00:00:00+08:00" };
const at = (iso: string) => Date.parse(iso);
const DEC2 = at("2026-12-02T12:00:00+08:00");
const LAUNCHED = at("2026-12-22T12:00:00+08:00");

describe("the version rail", () => {
  it("before launch: 3.8 live, 4.0 coming", () => {
    const [now, next] = versionTabs(CURRENT, NEXT, ["4.0"], DEC2);
    expect(now).toMatchObject({ id: "3-8", name: "3.8", preview: false, top: "Live now", left: `${relSpan(at(CURRENT.endsAt) - DEC2)} left` });
    expect(now.fill).toBeGreaterThan(0);
    expect(next).toMatchObject({ id: "4-0", name: "4.0", preview: true, top: "From Dec 22", left: "in 20 days", fill: 0 });
    expect(openingTab(versionTabs(CURRENT, NEXT, ["4.0"], DEC2), "", DEC2, NEXT)).toBe(0);
  });

  it("keeps the 4.0 tab when 4.0's banners are added before launch (it never reads banners)", () => {
    expect(versionTabs(CURRENT, NEXT, ["4.0"], DEC2)).toHaveLength(2);
  });

  it("launch day, before the site moves to 4.0: 3.8 ended, 4.0 out now and open first", () => {
    const tabs = versionTabs(CURRENT, NEXT, ["4.0"], LAUNCHED);
    expect(tabs[0]).toMatchObject({ top: "Ended", left: "Dec 21", fill: 100 });
    expect(tabs[1]).toMatchObject({ top: "Out now", left: "Notes not written yet", fill: 100 });
    expect(openingTab(tabs, "", LAUNCHED, NEXT)).toBe(1);
    expect(openingTab(tabs, "3-8", LAUNCHED, NEXT)).toBe(0);
  });

  it("after the site moves to 4.0: one live tab", () => {
    const tabs = versionTabs({ version: "4.0", startsAt: NEXT.launchAt, endsAt: "2027-02-01T11:59:00+08:00" }, null, ["4.0"], LAUNCHED);
    expect(tabs).toHaveLength(1);
    expect(tabs[0]).toMatchObject({ id: "4-0", top: "Live now", preview: false });
  });

  it("after the move to 4.0, a nextVersion block left at 4.0 adds no second 4.0 tab", () => {
    const four = { version: "4.0", startsAt: NEXT.launchAt, endsAt: "2027-02-01T11:59:00+08:00" };
    const tabs = versionTabs(four, NEXT, ["4.0"], LAUNCHED);
    expect(tabs).toHaveLength(1);
    expect(tabs[0]).toMatchObject({ id: "4-0", top: "Live now", preview: false });
    expect(upcoming(NEXT, "4.0")).toBeNull();
    expect(upcoming(NEXT, "3.8")).toBe(NEXT);
    expect(upcoming(null, "3.8")).toBeNull();
    expect(nextLaunchRow(upcoming({ version: "4.1", launchAt: "2027-02-02T00:00:00+08:00" }, "4.1"), ["4.0"])).toBeNull();
  });

  it("never shows two Live now tabs", () => {
    for (let t = at("2026-12-01T00:00:00+08:00"); t < at("2026-12-24T00:00:00+08:00"); t += 3_600_000)
      expect(versionTabs(CURRENT, NEXT, ["4.0"], t).filter((x) => x.top === "Live now").length).toBeLessThanOrEqual(1);
  });

  it("counts the last day down in the singular", () => {
    expect(versionTabs(CURRENT, NEXT, ["4.0"], at("2026-12-21T13:00:00+08:00"))[1].left).toBe("in 1 day");
  });

  it("a next version with no written preview gets no tab, only a launch row", () => {
    const n41 = { version: "4.1", launchAt: "2027-02-02T00:00:00+08:00" };
    expect(versionTabs(CURRENT, n41, ["4.0"], DEC2)).toHaveLength(1);
    expect(nextLaunchRow(n41, ["4.0"])).toBe(`Version 4.1 launches ${formatServerWeekday(n41.launchAt)}`);
    expect(nextLaunchRow(NEXT, ["4.0"])).toBeNull();
    expect(nextLaunchRow({ version: "4.1" }, ["4.0"])).toBeNull();
  });

  it("with no phases for the live version, says the dates aren't in yet instead of NaN", () => {
    const [now, next] = versionTabs({ version: "3.8", startsAt: "", endsAt: "" }, NEXT, ["4.0"], DEC2);
    expect(now).toMatchObject({ top: "Live now", left: "Dates not announced yet", fill: 0 });
    expect(next).toMatchObject({ id: "4-0", left: "in 20 days" });
    expect(JSON.stringify(versionTabs({ version: "3.8", startsAt: "", endsAt: "" }, null, [], DEC2))).not.toMatch(/NaN/);
  });

  it("a hash whose section isn't on the page lands at the top", () => {
    expect(landingScroll("vo-events", ["3-8", "4-0"], true)).toBe("section");
    expect(landingScroll("vo-codes", ["3-8", "4-0"], false)).toBe("top");
    expect(landingScroll("4-0", ["3-8", "4-0"], true)).toBe("top");
  });

  it("opens a tab from its hash", () => {
    expect(openingTab(versionTabs(CURRENT, NEXT, ["4.0"], DEC2), "4-0", DEC2, NEXT)).toBe(1);
    expect(openingTab(versionTabs(CURRENT, NEXT, ["4.0"], DEC2), "nope", DEC2, NEXT)).toBe(0);
    expect(tabHash("4.0")).toBe("4-0");
  });
});

describe("the Version page's files", () => {
  const files = fs.readdirSync("app/version").map((f) => path.join("app/version", f));

  it("drops the old stylesheet and the old classes", () => {
    expect(fs.existsSync("app/version/version.css")).toBe(false);
    for (const f of files.filter((x) => x.endsWith(".tsx"))) expect(fs.readFileSync(f, "utf8"), f).not.toMatch(/className="(vo|og)-/);
  });

  it("never reads the banners-gated next version, so the 4.0 tab survives Muse adding 4.0's banners early", () => {
    const src = ["app/version/page.tsx", "app/version/VersionPage.tsx"].map((f) => fs.readFileSync(f, "utf8")).join(String.fromCharCode(10));
    expect(src).not.toMatch(/nextVersionPending|leakNext|nextVersionLaunched/);
  });

  it("reads the next version only through upcoming(), so a block left at the live version is ignored", () => {
    const src = fs.readFileSync("app/version/live-data.ts", "utf8");
    // Code only: the import names it, and a comment may.
    const code = src.replace(/^import .*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    expect(code.match(/nextVersion[^\n)]*/g)).toEqual(["nextVersion ?? null, V"]);
    expect(code).toMatch(/upcoming\(nextVersion \?\? null, V\)/);
  });
});

describe("the 4.0 preview's seven", () => {
  it("keeps Kuro's reveal order, each with its official card in public/", async () => {
    const { SEVEN } = await import("../app/version/preview-40-data");
    expect(SEVEN.map((c) => c.name)).toEqual(["Anna", "April", "Gordia", "Lucielle", "Cairn", "Iya", "Simulsys"]);
    for (const c of SEVEN) expect(fs.existsSync(path.join("public", c.art ?? "missing")), c.name).toBe(true);
  });

  it("gives each card its tagline, reveal time, notes and Tacet Mark", async () => {
    const { SEVEN } = await import("../app/version/preview-40-data");
    for (const c of SEVEN) expect(c.lines.map((l) => l.label)).toEqual(["Tagline", "Revealed", "Notes", "Tacet Mark"]);
    const april = SEVEN.find((c) => c.name === "April")!;
    expect(april.lines[0].text).toBe("Truth & Illusion");
    expect(april.lines[1].text).toBe("Nov 17, 10:10 PM ET");
    expect(april.lines[3].text).toBe("Right eye");
    expect(SEVEN.find((c) => c.name === "Gordia")!.lines[0].text).toBe("Silent & Honed");
    expect(SEVEN.find((c) => c.name === "Anna")!.lines[0].text).toBe("Roses & Desires");
  });

  it("keeps the old copy's rules: no em dashes, middle dots or arrows", async () => {
    const src = fs.readFileSync("app/version/Preview40.tsx", "utf8") + fs.readFileSync("app/version/preview-40-data.ts", "utf8");
    expect(src).not.toMatch(/[—·→]/);
  });
});
