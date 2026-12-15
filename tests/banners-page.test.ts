import { describe, expect, it } from "vitest";
import {
  affordText,
  bannerIndex,
  bannerTabs,
  DEFAULT_ACCOUNT,
  eventAstrite,
  comingPhase,
  featuredChar,
  headerColor,
  idleLine,
  leakLead,
  leakNext,
  openingPhase,
  panelTitle,
  parseAfford,
  phaseForHash,
  phasePickScroll,
  planWhen,
  PULL_PLANS,
  runningPhase,
  serializeAfford,
  type Afford,
} from "@/lib/banners-page";
import { elementColor } from "@/lib/elements";
import type { HeroChar, HeroPhase } from "@/lib/hero";
import { DEFAULT_INPUT } from "@/lib/pulls";
import type { QuestEvent } from "@/lib/quests";
import { V4_PHASES } from "@/lib/v4-banners";

const PHASES: HeroPhase[] = [
  { id: "3.8-phase-1", label: "Phase 1", startsAt: "2026-11-12T09:41:00+08:00", endsAt: "2026-12-03T09:59:00+08:00" },
  { id: "3.8-phase-2", label: "Phase 2", startsAt: "2026-12-03T10:00:00+08:00", endsAt: "2026-12-21T11:59:00+08:00" },
];
const NEXT = { version: "4.0", launchAt: "2026-12-22T00:00:00+08:00" };
const at = (iso: string) => Date.parse(iso);
const NOV20 = at("2026-11-20T12:00:00+08:00");
const DEC5 = at("2026-12-05T12:00:00+08:00");
const GAP = at("2026-12-03T09:59:30+08:00");
const AFTER = at("2026-12-21T12:00:00+08:00");

describe("phaseForHash", () => {
  it("opens a phase from #phase-N while it hasn't ended", () => {
    const tabs = bannerTabs(PHASES, NEXT, NOV20);
    expect(phaseForHash("phase-2", tabs)).toBe(1);
    expect(phaseForHash("phase-1", bannerTabs(PHASES, NEXT, DEC5))).toBeNull();
    expect(phaseForHash("phase-9", tabs)).toBeNull();
    expect(phaseForHash("afford", tabs)).toBeNull();
  });
});

describe("bannerTabs", () => {
  it("labels each phase and the leak tab", () => {
    const [p1, p2, leak] = bannerTabs(PHASES, NEXT, NOV20);
    expect(p1).toMatchObject({ id: "3.8-phase-1", name: "Phase 1", state: "live", top: "Live now", leak: false });
    expect(p1.left).toBe("12d 21h left");
    expect(p1.fill).toBeGreaterThan(0);
    expect(p2).toMatchObject({ name: "Phase 2", state: "soon", top: "From Dec 3", left: "in 12d 22h", fill: 0 });
    expect(leak).toMatchObject({ id: "leak", name: "4.0", state: "soon", top: "From Dec 22", left: "in 32 days", leak: true, fill: 0 });
  });
  it("ends Phase 1 on the second, and starts Phase 2 on time", () => {
    const gap = bannerTabs(PHASES, NEXT, at("2026-12-03T09:59:30+08:00"));
    expect(gap[0]).toMatchObject({ state: "past", top: "Ended", left: "Dec 3", fill: 100 });
    expect(gap[1].state).toBe("soon");
    expect(bannerTabs(PHASES, NEXT, at("2026-12-03T10:00:30+08:00"))[1].state).toBe("live");
  });
  it("has no leak tab once there's no announced next version", () => {
    expect(bannerTabs(PHASES, null, NOV20)).toHaveLength(2);
  });
  it("has no leak tab once the next version's phases are in", () => {
    const v4 = [{ id: "4.0-phase-1", label: "Phase 1", startsAt: NEXT.launchAt, endsAt: "2027-01-13T11:59:00+08:00" }];
    expect(bannerTabs(v4, NEXT, NOV20).map((t) => t.leak)).toEqual([false]);
  });
});

describe("openingPhase", () => {
  it("opens on the Home pick's phase", () => {
    expect(openingPhase(0, PHASES, NOV20)).toBe(0);
    expect(openingPhase(1, PHASES, NOV20)).toBe(1);
  });
  it("never opens on a phase that has ended", () => {
    expect(openingPhase(0, PHASES, DEC5)).toBe(1);
    expect(openingPhase(0, PHASES, at("2026-12-03T09:59:30+08:00"))).toBe(1);
  });
  it("opens on the live phase with no pick", () => {
    expect(openingPhase(null, PHASES, NOV20)).toBe(0);
    expect(openingPhase(null, PHASES, DEC5)).toBe(1);
  });
});

describe("runningPhase", () => {
  it("is the phase whose window holds now, on the second", () => {
    expect(runningPhase(PHASES, NOV20)).toBe(0);
    expect(runningPhase(PHASES, at("2026-12-03T09:58:59+08:00"))).toBe(0);
    expect(runningPhase(PHASES, at("2026-12-03T10:00:00+08:00"))).toBe(1);
  });
  it("is null in the gap between phases and after the last", () => {
    expect(runningPhase(PHASES, GAP)).toBeNull();
    expect(runningPhase(PHASES, AFTER)).toBeNull();
  });
});

describe("comingPhase", () => {
  it("is the next phase still to start", () => {
    expect(comingPhase(PHASES, NOV20)).toBe(1);
    expect(comingPhase(PHASES, GAP)).toBe(1);
    expect(comingPhase(PHASES, DEC5)).toBeNull();
  });
});

describe("after the version ends", () => {
  it("opens on the next version's tab, not an ended phase", () => {
    expect(openingPhase(1, PHASES, AFTER, 3)).toBe(2);
    expect(openingPhase(1, PHASES, AFTER, 2)).toBe(1);
    expect(openingPhase(0, PHASES, DEC5, 3)).toBe(1);
  });
  it("says the leak tab's version is out once launch day passes", () => {
    const leak = bannerTabs(PHASES, NEXT, at("2026-12-23T12:00:00+08:00"))[2];
    expect(leak).toMatchObject({ state: "live", top: "Out now", left: "Banners not listed yet", fill: 100 });
  });
  it("says what's next when nothing is running and nothing is scheduled", () => {
    expect(idleLine(NEXT, AFTER)).toBe("Version 4.0 launches Tue Dec 22. Kuro hasn’t announced its banners yet.");
    expect(idleLine(NEXT, at("2026-12-23T12:00:00+08:00"))).toBe("Version 4.0 is out. Its banners go up here once Kuro’s notice is checked.");
    expect(idleLine(null, AFTER)).toBe("No banner is running right now.");
  });
});

describe("leakNext", () => {
  it("shows the leak tab only while 4.0 is announced without banners", () => {
    expect(leakNext({ version: "4.0", launchAt: NEXT.launchAt }, true)).toEqual(NEXT);
    expect(leakNext({ version: "4.0", launchAt: NEXT.launchAt }, false)).toBeNull();
    expect(leakNext({ version: "4.0" }, true)).toBeNull();
    expect(leakNext({ version: "4.1", launchAt: NEXT.launchAt }, true)).toBeNull();
    expect(leakNext(null, true)).toBeNull();
  });
});

describe("headerColor", () => {
  const char = (name: string, phaseId: string, color: string) => ({ name, phaseId, color }) as HeroChar;
  const cast = [char("Lily", "3.8-phase-1", "#lily"), char("Sigrika", "3.8-phase-1", "#sig"), char("Xuanling", "3.8-phase-2", "#xuan")];
  const tabs = bannerTabs(PHASES, NEXT, NOV20);
  it("uses the Home pick on that pick's phase", () => {
    expect(headerColor(0, tabs, cast, cast[1], "#fusion")).toBe("#sig");
  });
  it("uses the phase's first 5-star otherwise", () => {
    expect(headerColor(1, tabs, cast, cast[1], "#fusion")).toBe("#xuan");
    expect(headerColor(0, tabs, cast, null, "#fusion")).toBe("#lily");
  });
  it("is Fusion on the leak tab", () => {
    expect(headerColor(2, tabs, cast, cast[1], "#fusion")).toBe("#fusion");
  });
  it("features the Home pick on its own phase, else the phase's first 5★", () => {
    expect(featuredChar(0, tabs, cast, cast[1])).toBe(cast[1]);
    expect(featuredChar(1, tabs, cast, cast[1])).toBe(cast[2]);
    expect(featuredChar(0, tabs, cast, null)).toBe(cast[0]);
    expect(featuredChar(2, tabs, cast, cast[1])).toBeNull();
  });
  it("colours the header with the featured Resonator", () => {
    for (const [i, pick] of [[0, cast[1]], [1, cast[1]], [0, null]] as const) {
      expect(headerColor(i, tabs, cast, pick, "#fusion")).toBe(featuredChar(i, tabs, cast, pick)!.color);
    }
  });
  it("takes the leak tab's art and colour from one Resonator, the leaked version's first 5★", () => {
    const lead = V4_PHASES[0].five[0];
    expect(leakLead()).toEqual({ name: lead.name, color: elementColor(lead.element) });
  });
  it("brings the panel into view after a phase pick made below it", () => {
    expect(phasePickScroll({ panelTop: -900, barH: 64 })).toBe(true);
    expect(phasePickScroll({ panelTop: 63, barH: 64 })).toBe(true);
    expect(phasePickScroll({ panelTop: 64, barH: 64 })).toBe(false);
    expect(phasePickScroll({ panelTop: 400, barH: 64 })).toBe(false);
  });
  it("titles the panel by version and phase, or the leaked version", () => {
    expect(panelTitle(tabs[1], "Version 3.8, Phase 2")).toBe("Version 3.8, Phase 2");
    expect(panelTitle(tabs[2], null)).toBe(`Version ${tabs[2].name}`);
  });
  it("indexes the panel, Who to pull, the calculator and the reruns", () => {
    expect(bannerIndex({ title: "Version 3.8, Phase 2", fives: 3, waiting: 28 })).toEqual([
      { id: "bn-panel", label: "Version 3.8, Phase 2", count: 3 },
      { id: "who", label: "Who to pull" },
      { id: "afford", label: "Can you afford it?" },
      { id: "reruns", label: "Waiting for a rerun", count: 28 },
    ]);
    // RerunList renders nothing when nobody is waiting, so the index leaves it out.
    expect(bannerIndex({ title: "Version 4.0", fives: null, waiting: 0 }).map((r) => r.id)).toEqual(["bn-panel", "who", "afford"]);
  });
});

describe("parseAfford", () => {
  it("reads garbage as an empty calculator", () => {
    for (const raw of [null, "garbage", "[]", "42", '"x"']) {
      expect(parseAfford(raw)).toEqual({ input: { ...DEFAULT_INPUT, copies: 1, weaponCopies: 0 }, addEvents: false });
    }
  });
  it("fits an old Pull planner save to the three copies and one weapon", () => {
    const a = parseAfford('{"copies":6,"weaponCopies":3,"weaponPity":40,"astrite":"9000","guaranteed":true}');
    expect(a.input).toMatchObject({ copies: 3, weaponCopies: 1, weaponPity: 0, astrite: 9000, guaranteed: true });
  });
  it("reads copies 0 as 1", () => {
    expect(parseAfford('{"copies":0}').input.copies).toBe(1);
  });
  it("round-trips through serializeAfford", () => {
    const a: Afford = { input: { ...DEFAULT_INPUT, astrite: 1234, radiant: 5, resonatorPity: 12, copies: 2, weaponCopies: 1 }, addEvents: true };
    expect(parseAfford(serializeAfford(a))).toEqual(a);
  });
});

describe("affordText", () => {
  const afford = (over: Partial<Afford["input"]>, addEvents = false): Afford => ({ input: { ...DEFAULT_INPUT, ...over }, addEvents });
  it("is short by the whole worst case with nothing saved", () => {
    expect(affordText(afford({}), 0)).toEqual({
      title: "Short by 160 pulls",
      sub: "25,600 Astrite",
      note: "Worst case for one copy: 160 pulls. You have 0.",
    });
  });
  it("covers it exactly", () => {
    expect(affordText(afford({ resonatorPity: 79, guaranteed: true, astrite: 160 }), 0).title).toBe("Covered, exactly");
  });
  it("counts the pulls to spare", () => {
    const t = affordText(afford({ guaranteed: true, astrite: 32_000 }), 0);
    expect(t).toMatchObject({ title: "Covered, with 120 pulls to spare", sub: null });
    expect(t.note).toBe("Worst case for one copy: 80 pulls. You have 200.");
  });
  it("adds copies and the weapon", () => {
    expect(affordText(afford({ copies: 2, weaponCopies: 1, forging: 10 }), 0).note).toBe(
      "Worst case for 2 copies and the signature weapon: 400 pulls. You have 10.",
    );
  });
  it("spends Radiant Tides on the character and Forging Tides only on the weapon", () => {
    expect(affordText(afford({ guaranteed: true, radiant: 80, forging: 50 }), 0).title).toBe("Covered, exactly");
    expect(affordText(afford({ guaranteed: true, radiant: 79, forging: 50 }), 0).title).toBe("Short by 1 pull");
  });
  it("adds the event Astrite only when switched on", () => {
    expect(affordText(afford({ guaranteed: true }), 12_800).title).toBe("Short by 80 pulls");
    expect(affordText(afford({ guaranteed: true }, true), 12_800).title).toBe("Covered, exactly");
  });
});

describe("eventAstrite", () => {
  const ev = (id: string, startsAt: string, endsAt: string | null, astrite: number | null): QuestEvent => ({
    id, name: id, startsAt, endsAt, astrite, reward: "", more: "", todo: "", rewards: "",
  });
  const events = [
    ev("a", "2026-11-12T10:00:00+08:00", "2026-12-01T04:00:00+08:00", 400),
    ev("b", "2026-11-12T10:00:00+08:00", "2026-12-21T04:00:00+08:00", 600),
    ev("c", "2026-12-03T10:00:00+08:00", "2026-12-21T04:00:00+08:00", 300),
    ev("d", "2026-11-01T10:00:00+08:00", "2026-11-10T04:00:00+08:00", 900),
  ];
  it("adds live events not ticked and events still to come", () => {
    expect(eventAstrite(events, new Set(), NOV20)).toBe(1300);
    expect(eventAstrite(events, new Set(["b"]), NOV20)).toBe(700);
  });
});

describe("pull plans", () => {
  it("has the four accounts, F2P by default", () => {
    expect(PULL_PLANS.accounts.map((a) => a.id)).toEqual(["new", "f2p", "low", "vet"]);
    expect(DEFAULT_ACCOUNT).toBe("f2p");
    expect(PULL_PLANS.accounts.find((a) => a.id === "low")?.picks).toEqual(["sigrika", "qiuyuan"]);
  });
});

describe("planWhen", () => {
  it("says when the pick is on", () => {
    expect(planWhen(PHASES[0], NOV20)).toBe("Phase 1, ends Thu Dec 3");
    expect(planWhen(PHASES[1], NOV20)).toBe("Phase 2, from Thu Dec 3");
    expect(planWhen(PHASES[0], DEC5)).toBe("Phase 1 has ended");
  });
});
