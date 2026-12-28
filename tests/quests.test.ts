import { describe, expect, it } from "vitest";
import { questEvents } from "@/lib/data";
import {
  claimBox,
  parseTicks,
  questWhen,
  questKey,
  questLog,
  serializeTicks,
  stillToClaim,
  toggleTick,
  unlocking,
  type QuestEvent,
} from "@/lib/quests";

const at = (s: string) => Date.parse(s);
const q = questEvents();

describe("questEvents", () => {
  it("takes the events with quest fields, in file order", () => {
    expect(q).toHaveLength(31);
    expect(q[0]).toMatchObject({ id: "ascendant-aces-3-8", astrite: null, reward: "20 Astrite", more: "per trial" });
    expect(q.find((e) => e.id === "lahai-roi-blocks-turnabout")).toMatchObject({ astrite: 400, href: "/lahai-roi-blocks" });
  });
  it("carries the 96px key-art thumb the Events row draws", () => {
    for (const e of q) expect(e.thumb, e.id).toMatch(/^\/images\/events\/thumbs\/.+\.webp$/);
    expect(q.find((e) => e.id === "twitch-drops-4-0")?.thumb).toBe("/images/events/thumbs/twitch-drops-4-0.webp");
  });
  // The Events page prints each event's source note when its row opens.
  it("carries each event's time note, written in the site's plain copy", () => {
    expect(q.find((e) => e.id === "dreamfield-odyssey")?.timeNote).toMatch(/Verify times in-game/);
    for (const e of q) if (e.timeNote) expect(e.timeNote, e.id).not.toMatch(/[—·→]/);
  });
});

describe("questLog", () => {
  it("splits live and upcoming on Nov 30", () => {
    const nov30 = questLog(q, at("2026-11-30T21:00:00+08:00"));
    expect(nov30.live.map((e) => e.id)).toEqual(
      expect.arrayContaining(["lahai-roi-blocks-turnabout", "second-coming-solaris-unwritten-dreams", "endstate-matrix-adversity-vanguard"]),
    );
    expect(nov30.upcoming.map((e) => e.id)).toEqual(
      expect.arrayContaining(["dreamfield-odyssey", "lollo-campaign-groundwork", "whither-the-wind", "chord-cleansing-3-8"]),
    );
    expect(nov30.ended).toEqual([]);
    expect(stillToClaim(nov30.live, new Set())).toBe(2000);
    expect(stillToClaim(nov30.live, new Set(["lahai-roi-blocks-turnabout"]))).toBe(1600);
    expect(unlocking(nov30.upcoming)).toEqual({ astrite: 7020, from: "2026-12-03T10:00:00+08:00" });
  });

  it("orders live by soonest end, upcoming by soonest start, ended newest first", () => {
    const nov30 = questLog(q, at("2026-11-30T21:00:00+08:00"));
    expect(nov30.live[0].id).toBe("lahai-roi-blocks-turnabout"); // Dec 3 03:59, ties keep file order
    expect(nov30.live.at(-1)?.id).toBe("endstate-matrix-adversity-vanguard"); // Dec 22
    expect(nov30.upcoming.map((e) => e.id)).toEqual([
      "dreamfield-odyssey",
      "lollo-campaign-groundwork",
      "whither-the-wind",
      "120m-downloads-gift",
      "new-federation-encounters",
      "chord-cleansing-3-8",
      "square-up-game-of-fate",
      "new-federation-an-invitation",
      "gifts-of-wilderness",
      "buffalo-gold-rush",
      "new-fed-old-scars",
      "mechsuit-prime",
      "back-to-solaris-4-0",
      "behold-new-federation-mail",
      "sweetdream-tuning",
      "twitch-drops-4-0",
      "discord-sign-in-4-0",
      "endstate-matrix-nightmares-end",
      "traces-of-the-past",
      "bountiful-crescendo-4-0",
      "dream-in-the-shell",
      "sync-simulation",
      "tales-dust-on-the-old-trail",
      "beyond-the-waves-sierra-buffalo",
      "chord-cleansing-4-0",
    ]);
    const dec18 = questLog(q, at("2026-12-18T12:00:00+08:00"));
    expect(dec18.ended[0].id).toBe("lollo-campaign-groundwork"); // ended Dec 17
  });

  // Review focus 2: visited after a boundary the build didn't see
  it("moves events to ended by the visit time, not the build time", () => {
    const dec3 = questLog(q, at("2026-12-03T05:00:00+08:00"));
    expect(dec3.ended.map((e) => e.id)).toContain("lahai-roi-blocks-turnabout");
    expect(stillToClaim(dec3.live, new Set())).toBe(1600);
  });

  it("keeps an event with no end live once it starts", () => {
    const open: QuestEvent = { id: "x", name: "X", startsAt: "2026-11-01T00:00:00Z", endsAt: null, astrite: 100, reward: "100 Astrite", more: "", todo: "", rewards: "" };
    expect(questLog([open], at("2030-01-01T00:00:00Z")).live).toEqual([open]);
    expect(questLog([open], at("2026-10-01T00:00:00Z")).upcoming).toEqual([open]);
  });

  it("counts the 4.0 Astrite still unlocking after Dec 15", () => {
    const later = questLog(q, at("2026-12-15T00:00:00+08:00"));
    expect(unlocking(later.upcoming)).toEqual({ astrite: 5160, from: "2026-12-22T09:00:00+08:00" });
  });
});

// Review focus 1: broken storage
describe("ticks", () => {
  it("reads only an array of strings", () => {
    expect(parseTicks('["a","b"]')).toEqual(new Set(["a", "b"]));
    expect(parseTicks('[1,"a"]')).toEqual(new Set(["a"]));
    expect(parseTicks('{"a":1}')).toEqual(new Set());
    expect(parseTicks("oops")).toEqual(new Set());
    expect(parseTicks("null")).toEqual(new Set());
    expect(parseTicks(null)).toEqual(new Set());
  });

  it("writes a sorted array and reads it back", () => {
    const s = serializeTicks(new Set(["b", "a"]));
    expect(s).toBe('["a","b"]');
    expect(parseTicks(s)).toEqual(new Set(["a", "b"]));
  });

  it("keys the ticks by version", () => {
    expect(questKey("3.8")).toBe("wuwa-today-quests-3.8");
  });

  it("flips one tick and writes the rest back", () => {
    expect(toggleTick(null, "a")).toBe('["a"]');
    expect(toggleTick('["a","b"]', "a")).toBe('["b"]');
    expect(toggleTick('[1,"b"]', "a")).toBe('["a","b"]');
  });

  it("starts from nothing when storage holds garbage", () => {
    expect(toggleTick("not json", "a")).toBe('["a"]');
    expect(toggleTick('{"a":true}', "a")).toBe('["a"]');
  });

  it("keeps a stale id but never counts it", () => {
    const raw = toggleTick('["gone"]', "a");
    expect(raw).toBe('["a","gone"]');
    const live: QuestEvent[] = [
      { id: "a", name: "A", startsAt: "2026-11-12T10:00:00+08:00", endsAt: null, astrite: 300, reward: "", more: "", todo: "", rewards: "" },
      { id: "b", name: "B", startsAt: "2026-11-12T10:00:00+08:00", endsAt: null, astrite: 400, reward: "", more: "", todo: "", rewards: "" },
    ];
    expect(stillToClaim(live, parseTicks(raw))).toBe(400);
  });
});

describe("questWhen", () => {
  const ending = (endsAt: string | null): QuestEvent => ({
    id: "x", name: "X", startsAt: "2026-11-12T10:00:00+08:00", endsAt, astrite: 0, reward: "", more: "", todo: "", rewards: "",
  });
  const now = at("2026-12-01T15:00:00+08:00");

  it("counts down inside three days of the end", () => {
    expect(questWhen(ending("2026-12-03T03:59:00+08:00"), now)).toEqual({ text: "1d 12h left", soon: true });
  });

  it("names the end day further out", () => {
    expect(questWhen(ending("2026-12-21T03:59:00+08:00"), now)).toEqual({ text: "Mon Dec 21", soon: false });
  });

  it("has no countdown without an end", () => {
    expect(questWhen(ending(null), now)).toEqual({ text: "No end date", soon: false });
  });
});

describe("claimBox", () => {
  const { live, upcoming } = questLog(q, at("2026-11-30T21:00:00+08:00"));

  it("totals the live Astrite and notes the per-trial pay", () => {
    expect(claimBox(live, upcoming, new Set())).toEqual({
      label: "Still to claim",
      astrite: 2000,
      note: "plus 20 per Ascendant Aces trial",
    });
  });

  it("points at the next unlock once everything live is ticked", () => {
    expect(claimBox(live, upcoming, new Set(live.map((e) => e.id)))).toEqual({
      label: "All Astrite claimed",
      astrite: 0,
      note: "More unlocks Thu Dec 3",
    });
  });

  it("says when nothing is left this version", () => {
    // Nothing live means nothing was claimed either: not "All Astrite claimed".
    expect(claimBox([], [], new Set())).toEqual({ label: "Nothing to claim right now", astrite: 0, note: "Nothing left this version" });
  });

  it("doesn't call unticked events claimed when they pay no fixed Astrite", () => {
    const noAstrite = live.filter((e) => e.astrite === null && !/Astrite/.test(e.reward));
    expect(noAstrite.length).toBeGreaterThan(0);
    expect(claimBox(noAstrite, [], new Set()).label).toBe("Nothing to claim right now");
  });
});
