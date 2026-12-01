import { afterEach, describe, expect, it, vi } from "vitest";
import { flipTick, readTicks } from "@/components/useQuestTicks";
import { parseTicks, questKey } from "@/lib/quests";

/** A window whose storage is `saved`. With `refuse`, every write throws, as
 *  when storage is full or blocked. No reader is mounted, so nothing here
 *  hears another tab's storage events. */
function stubWindow(saved: Map<string, string>, refuse = false) {
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => saved.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (refuse) throw new Error("QuotaExceededError");
        saved.set(k, v);
      },
    },
    addEventListener() {},
    removeEventListener() {},
  });
}

const ticked = (raw: string | null | undefined) => [...parseTicks(raw ?? null)].sort();

describe("the tick store", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sees a tick another tab saved while no reader here was listening", () => {
    const key = questKey("test-a");
    const saved = new Map([[key, '["aces"]']]);
    stubWindow(saved);
    expect(ticked(readTicks(key))).toEqual(["aces"]);
    saved.set(key, '["aces","lahai"]'); // tab B ticks Lahai-Roi
    expect(ticked(readTicks(key))).toEqual(["aces", "lahai"]);
  });

  it("keeps the other tab's tick when this tab ticks next", () => {
    const key = questKey("test-b");
    const saved = new Map([[key, '["aces"]']]);
    stubWindow(saved);
    readTicks(key);
    saved.set(key, '["aces","lahai"]');
    flipTick(key, "bountiful");
    expect(ticked(saved.get(key))).toEqual(["aces", "bountiful", "lahai"]);
  });

  it("holds a tick for this page load when storage refuses it", () => {
    const key = questKey("test-c");
    stubWindow(new Map(), true);
    flipTick(key, "aces");
    expect(ticked(readTicks(key))).toEqual(["aces"]);
    flipTick(key, "lahai");
    expect(ticked(readTicks(key))).toEqual(["aces", "lahai"]);
  });
});
