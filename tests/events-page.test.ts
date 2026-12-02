import { describe, expect, it } from "vitest";
import { formatServerClock, serverDaysTo } from "@/lib/dates";
import {
  eventGroups,
  eventIndex,
  eventHashTarget,
  eventsClaimNote,
  foldLabel,
  groupId,
  groupPill,
  noEndNotes,
  rowTime,
  runsLine,
  trialsNote,
  versionWindow,
  weekStrip,
  type EventGroup,
  type TrialCast,
} from "@/lib/events-page";
import type { QuestEvent } from "@/lib/quests";

const t = (iso: string) => Date.parse(iso);
const PHASES = [
  { startsAt: "2026-11-12T09:41:00+08:00", endsAt: "2026-12-03T09:59:00+08:00" },
  { startsAt: "2026-12-03T10:00:00+08:00", endsAt: "2026-12-21T11:59:00+08:00" },
];
const W = versionWindow("3.8", PHASES, { version: "4.0", launchAt: "2026-12-22T00:00:00+08:00" });
const q = (id: string, startsAt: string, endsAt: string | null, over: Partial<QuestEvent> = {}): QuestEvent => ({
  id,
  name: id,
  startsAt,
  endsAt,
  astrite: 0,
  reward: "",
  more: "",
  todo: "",
  rewards: "",
  ...over,
});

describe("server time helpers", () => {
  it("counts server days and reads the server clock", () => {
    expect(serverDaysTo(t("2026-12-22T00:00:00+08:00"), t("2026-11-30T12:00:00+08:00"))).toBe(22);
    expect(formatServerClock("2026-12-03T03:59:00+08:00")).toBe("03:59");
    expect(formatServerClock("2026-12-02T19:59:00Z")).toBe("03:59");
  });
});

describe("versionWindow", () => {
  it("runs from the first phase's server day to 4.0's launch", () => {
    expect(W).toEqual({ version: "3.8", next: "4.0", startsAt: t("2026-11-12T00:00:00+08:00"), endsAt: t("2026-12-22T00:00:00+08:00") });
  });
  it("ends the day after the last phase when 4.0 has no date", () => {
    for (const next of [null, { version: "4.0", launchAt: null }]) {
      expect(versionWindow("3.8", PHASES, next)).toEqual({ version: "3.8", next: null, startsAt: W.startsAt, endsAt: t("2026-12-22T00:00:00+08:00") });
    }
  });
});

describe("weekStrip", () => {
  it("marks week 3 of 6 on Nov 30", () => {
    const s = weekStrip(W, t("2026-11-30T12:00:00+08:00"));
    expect(s.weekLine).toBe("Week 3 of 6");
    expect(s.leftLine).toBe("4.0 in 22 days");
    expect(s.label).toBe("Version 3.8, week 3 of 6. Version 4.0 in 22 days.");
    expect(s.weeks.map((w) => w.label)).toEqual(["Nov 12", "19", "26", "Dec 3", "10", "17"]);
    expect(s.weeks.map((w) => w.fill)).toEqual([100, 100, 64, 0, 0, 0]);
    expect(s.weeks.map((w) => w.flex)).toEqual([7, 7, 7, 7, 7, 5]);
    expect(s.weeks.map((w) => w.current)).toEqual([false, false, true, false, false, false]);
  });
  it("counts one day on the last day, then says 4.0 is out", () => {
    const last = weekStrip(W, t("2026-12-21T12:00:00+08:00"));
    expect([last.weekLine, last.leftLine]).toEqual(["Week 6 of 6", "4.0 in 1 day"]);
    const out = weekStrip(W, t("2026-12-22T00:00:00+08:00"));
    expect([out.weekLine, out.leftLine, out.label]).toEqual(["Week 6 of 6", "4.0 is out", "Version 3.8, week 6 of 6. Version 4.0 is out."]);
    expect(out.weeks.every((w) => w.fill === 100)).toBe(true);
  });
  it("stays on week 1 with nothing filled before the version starts", () => {
    const s = weekStrip(W, t("2026-11-11T12:00:00+08:00"));
    expect([s.weekLine, s.leftLine]).toEqual(["Week 1 of 6", "4.0 in 41 days"]);
    expect(s.weeks.every((w) => w.fill === 0)).toBe(true);
  });
  it("counts down to the version's own end without a next version", () => {
    const w = versionWindow("3.8", PHASES, null);
    const s = weekStrip(w, t("2026-12-01T12:00:00+08:00"));
    expect([s.weekLine, s.leftLine, s.label]).toEqual(["Week 3 of 6", "3.8 ends in 21 days", "Version 3.8, week 3 of 6. It ends in 21 days."]);
    expect(weekStrip(w, t("2026-12-22T00:00:00+08:00")).leftLine).toBe("3.8 has ended");
  });
});

describe("eventGroups", () => {
  it("groups by the server day, whatever the hour", () => {
    const live = [
      q("a", "2026-11-19T04:00:00+08:00", "2026-12-03T03:59:00+08:00"),
      q("b", "2026-11-19T04:00:00+08:00", "2026-12-03T23:59:00+08:00"),
      q("c", "2026-11-19T04:00:00+08:00", "2026-12-04T00:00:00+08:00"),
    ];
    const upcoming = [q("d", "2026-12-03T10:00:00+08:00", "2026-12-17T03:59:00+08:00"), q("e", "2026-12-07T04:00:00+08:00", "2026-12-21T03:59:00+08:00")];
    const g = eventGroups(live, upcoming);
    expect(g.map((x) => x.label)).toEqual(["Ends Thu Dec 3", "Ends Fri Dec 4", "Unlocks Thu Dec 3", "Unlocks Mon Dec 7"]);
    expect(g.map((x) => x.events.map((e) => e.id))).toEqual([["a", "b"], ["c"], ["d"], ["e"]]);
    expect(g[0]).toMatchObject({ kind: "ends", at: t("2026-12-03T03:59:00+08:00") });
    expect(g[2]).toMatchObject({ kind: "unlocks", at: t("2026-12-03T10:00:00+08:00") });
  });
  it("puts a live event with no end last", () => {
    const g = eventGroups([q("a", "2026-11-19T04:00:00+08:00", "2026-12-03T03:59:00+08:00"), q("n", "2026-11-12T10:00:00+08:00", null)], []);
    expect(g[1]).toMatchObject({ kind: "ends", label: "No end date", at: null });
  });
  it("makes no headings for nothing", () => {
    expect(eventGroups([], [])).toEqual([]);
  });
});

describe("groupPill", () => {
  const now = t("2026-12-01T12:00:00+08:00");
  const at = (kind: "ends" | "unlocks", iso: string | null) => ({ kind, label: "", at: iso ? t(iso) : null, events: [] });
  it("turns white under three days to an end", () => {
    expect(groupPill(at("ends", "2026-12-03T03:59:00+08:00"), now)).toEqual({ text: "1d 15h left", urgent: true });
  });
  it("counts whole days further out", () => {
    expect(groupPill(at("ends", "2026-12-21T03:59:00+08:00"), now)).toEqual({ text: "in 20 days", urgent: false });
  });
  it("keeps unlocks grey", () => {
    expect(groupPill(at("unlocks", "2026-12-03T10:00:00+08:00"), now)).toEqual({ text: "in 1d 22h", urgent: false });
    expect(groupPill(at("ends", null), now)).toEqual({ text: "", urgent: false });
  });
});

describe("row lines", () => {
  const lahai = q("lahai", "2026-11-19T04:00:00+08:00", "2026-12-03T03:59:00+08:00");
  it("shows the end time, the unlock time, or nothing once ended", () => {
    expect(rowTime(lahai, "live")).toBe("03:59");
    expect(rowTime(q("d", "2026-12-03T10:00:00+08:00", "2026-12-17T03:59:00+08:00"), "locked")).toBe("10:00");
    expect(rowTime(lahai, "ended")).toBe("");
    expect(rowTime(q("n", "2026-11-12T10:00:00+08:00", null), "live")).toBe("");
  });
  it("says when it runs", () => {
    expect(runsLine(lahai)).toBe("Runs Thu Nov 19, 04:00 to Thu Dec 3, 03:59.");
    expect(runsLine(q("n", "2026-11-12T10:00:00+08:00", null))).toBe("Runs from Thu Nov 12, 10:00, with no end date.");
  });
});

describe("trialsNote", () => {
  const casts: TrialCast[] = [
    { ...PHASES[0], names: ["Lily", "Sigrika", "Qiuyuan", "Youhu", "Aalto", "Yangyang"] },
    { ...PHASES[1], names: ["Yangyang: Xuanling", "Suisui", "Hiyuki", "Danjin", "Baizhi", "Yuanwu"] },
  ];
  const phase2 = "This phase’s trials: Xuanling, Suisui, Hiyuki, Danjin, Baizhi and Yuanwu.";
  it("names Phase 1's cast and when it switches", () => {
    expect(trialsNote(casts, t("2026-11-20T12:00:00+08:00"))).toBe(
      "This phase’s trials: Lily, Sigrika, Qiuyuan, Youhu, Aalto and Yangyang. They switch to the Phase 2 cast on Thu Dec 3, with new rewards.",
    );
  });
  it("names Phase 2's cast during it, in the gap before it, and after it", () => {
    for (const iso of ["2026-12-05T12:00:00+08:00", "2026-12-03T09:59:30+08:00", "2026-12-25T12:00:00+08:00"]) expect(trialsNote(casts, t(iso))).toBe(phase2);
  });
  it("says nothing without a cast", () => {
    expect(trialsNote([], t("2026-11-20T12:00:00+08:00"))).toBeNull();
  });
});

describe("eventsClaimNote", () => {
  const aces = q("aces", "2026-11-12T10:00:00+08:00", "2026-12-21T03:59:00+08:00", { name: "Ascendant Aces", astrite: null, reward: "20 Astrite", more: "per trial" });
  const lahai = q("lahai", "2026-11-19T04:00:00+08:00", "2026-12-03T03:59:00+08:00", { astrite: 400 });
  const upcoming = [
    q("dream", "2026-12-03T10:00:00+08:00", "2026-12-21T03:59:00+08:00", { astrite: 300 }),
    q("lollo", "2026-12-03T10:00:00+08:00", "2026-12-17T03:59:00+08:00", { astrite: 400 }),
  ];
  it("adds the per-trial Astrite and what unlocks later", () => {
    expect(eventsClaimNote([aces], upcoming, new Set())).toBe("Plus 20 per Ascendant Aces trial. 700 more Astrite unlocks from Thu Dec 3.");
    expect(eventsClaimNote([aces], [], new Set())).toBe("Plus 20 per Ascendant Aces trial.");
    expect(eventsClaimNote([], upcoming, new Set())).toBe("700 more Astrite unlocks from Thu Dec 3.");
  });
  it("says nothing is left once everything is ticked and nothing is to come", () => {
    expect(eventsClaimNote([aces], [], new Set(["aces"]))).toBe("Nothing left to claim this version.");
    expect(eventsClaimNote([], [], new Set())).toBe("Nothing left to claim this version.");
  });
  it("doesn't say nothing is left while Astrite is still unticked", () => {
    expect(eventsClaimNote([lahai], [], new Set())).toBe("Nothing more unlocks this version.");
  });
});

describe("foldLabel", () => {
  it("counts what ended, and hides it again", () => {
    expect(foldLabel(2, false)).toBe("Show 2 that ended");
    expect(foldLabel(1, false)).toBe("Show 1 that ended");
    expect(foldLabel(2, true)).toBe("Hide what ended");
  });
});

describe("eventHashTarget", () => {
  const events = [q("lahai", "2026-11-19T04:00:00+08:00", "2026-12-03T03:59:00+08:00")];
  it("finds the row a link names, old card links included", () => {
    expect(eventHashTarget("#lahai", events)).toBe("lahai");
    expect(eventHashTarget("lahai", events)).toBe("lahai");
    expect(eventHashTarget("#ev-card-lahai", events)).toBe("lahai");
  });
  it("names nothing for an unknown or broken link", () => {
    for (const hash of ["#ev-card-nope", "#nope", "#%E0%A4%A", "#", ""]) expect(eventHashTarget(hash, events)).toBeNull();
  });
});

describe("noEndNotes", () => {
  it("keeps what this version added with no end date", () => {
    const events = [
      { name: "Tactical Hologram: Sparring", description: "A permanent challenge.", startsAt: "2026-11-12T10:00:00+08:00", endsAt: null, href: "/calamity-effigy", hrefLabel: "Calamity Effigy guide" },
      { name: "Past Dreams", description: "Older.", startsAt: "2026-09-30T10:00:00+08:00", endsAt: null },
      { name: "Lahai-Roi Blocks", description: "Ends.", startsAt: "2026-11-19T04:00:00+08:00", endsAt: "2026-12-03T03:59:00+08:00" },
      { name: "No guide", description: "Plain.", startsAt: "2026-11-20T10:00:00+08:00", endsAt: null },
    ];
    expect(noEndNotes(events, W)).toEqual([
      { name: "Tactical Hologram: Sparring", description: "A permanent challenge.", href: "/calamity-effigy", hrefLabel: "Calamity Effigy guide" },
      { name: "No guide", description: "Plain.", href: null, hrefLabel: null },
    ]);
  });
});

describe("the day index", () => {
  const g = (kind: EventGroup["kind"], at: string | null, label: string, n = 1): EventGroup => ({
    kind,
    label,
    at: at === null ? null : Date.parse(at),
    events: Array.from({ length: n }, () => ({}) as QuestEvent),
  });

  it("names each group by its kind and server day", () => {
    expect(groupId(g("ends", "2026-12-03T09:59:00+08:00", "Ends Thu Dec 3"))).toBe("ev-ends-2026-12-03");
    expect(groupId(g("unlocks", "2026-12-02T23:30:00Z", "Unlocks Thu Dec 3"))).toBe("ev-unlocks-2026-12-03");
    expect(groupId(g("ends", null, "No end date"))).toBe("ev-ends-none");
  });

  it("lists each group with its count, then the no-end-date notes", () => {
    const groups = [g("ends", "2026-12-03T09:59:00+08:00", "Ends Thu Dec 3", 2), g("unlocks", "2026-12-07T10:00:00+08:00", "Unlocks Mon Dec 7")];
    expect(eventIndex(groups, { version: "3.8", count: 3 })).toEqual([
      { id: "ev-ends-2026-12-03", label: "Ends Thu Dec 3", count: 2 },
      { id: "ev-unlocks-2026-12-07", label: "Unlocks Mon Dec 7", count: 1 },
      { id: "ev-perm", label: "New in 3.8, no end date", count: 3 },
    ]);
    expect(eventIndex(groups, { version: "3.8", count: 0 }).map((r) => r.id)).not.toContain("ev-perm");
  });
});
