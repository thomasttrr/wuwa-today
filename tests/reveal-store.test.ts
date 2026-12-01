import { describe, expect, it, vi } from "vitest";
import { createRevealStore } from "@/lib/reveal-store";

describe("createRevealStore", () => {
  it("remembers what's been revealed", () => {
    const s = createRevealStore();
    expect(s.has("a")).toBe(false);
    s.add("a");
    expect(s.has("a")).toBe(true);
    expect(s.has("b")).toBe(false);
  });
  it("tells subscribers once per new reveal", () => {
    const s = createRevealStore();
    const fn = vi.fn();
    s.subscribe(fn);
    s.add("a");
    s.add("a");
    s.add("b");
    expect(fn).toHaveBeenCalledTimes(2);
  });
  it("stops telling a subscriber that left", () => {
    const s = createRevealStore();
    const fn = vi.fn();
    const off = s.subscribe(fn);
    off();
    s.add("c");
    expect(fn).not.toHaveBeenCalled();
  });
});
