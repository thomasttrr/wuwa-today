import { describe, expect, it } from "vitest";
import { questEvents } from "@/lib/data";
import { buildHero } from "@/lib/hero-data";
import type { QuestEvent } from "@/lib/quests";
import { tickerLines } from "@/lib/ticker";

const at = (s: string) => Date.parse(s);
const { phases, cast } = buildHero();
const quests = questEvents();
const codes = [{ code: "WUTHERINGGIFT", expiresAt: null, addedAt: "2026-11-12T00:00:00+08:00" }];
const nextVersion = { version: "4.0", launchAt: "2026-12-22T00:00:00+08:00" };

describe("tickerLines", () => {
  it("reads the next version, the next phase, the newest code and a closing quest", () => {
    expect(tickerLines({ nextVersion, phases, cast, codes, quests }, at("2026-12-01T15:00:00+08:00"))).toEqual([
      "Version 4.0 lands Tue Dec 22",
      "Phase 2 brings Xuanling, Suisui and Hiyuki on Thu Dec 3",
      "Code WUTHERINGGIFT still works",
      "Lahai-Roi Blocks closes Thursday at 03:59",
    ]);
  });

  it("falls back to the live phase and leaves out what it doesn't have", () => {
    expect(tickerLines({ nextVersion: null, phases, cast, codes: [], quests: [] }, at("2026-12-05T12:00:00+08:00"))).toEqual([
      "Xuanling, Suisui and Hiyuki on the banner until Mon Dec 21",
    ]);
  });

  it("says tomorrow or today for a quest closing that soon", () => {
    const quest: QuestEvent = {
      id: "a", name: "Lahai-Roi Blocks: Turnabout", startsAt: "2026-11-19T04:00:00+08:00",
      endsAt: "2026-12-03T03:59:00+08:00", astrite: 400, reward: "", more: "", todo: "", rewards: "",
    };
    const only = (now: number) => tickerLines({ nextVersion: null, phases: [], cast: [], codes: [], quests: [quest] }, now);
    expect(only(at("2026-12-02T12:00:00+08:00"))).toEqual(["Lahai-Roi Blocks closes tomorrow at 03:59"]);
    expect(only(at("2026-12-03T01:00:00+08:00"))).toEqual(["Lahai-Roi Blocks closes today at 03:59"]);
    expect(only(at("2026-11-25T12:00:00+08:00"))).toEqual([]);
  });

  // Until _meta moves to it and the nextVersion block goes (the 4.0 dry run).
  it("says a version that has launched is out", () => {
    expect(tickerLines({ nextVersion, phases: [], cast: [], codes: [], quests: [] }, at("2026-12-22T00:00:00+08:00"))).toEqual(["Version 4.0 is out"]);
  });
});
