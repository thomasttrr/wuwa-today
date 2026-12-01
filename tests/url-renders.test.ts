import { describe, expect, it, vi } from "vitest";
import { sourceHost } from "@/lib/url";

vi.mock("@/data/renders.json", () => ({
  default: {
    renders: {
      lily: { sizes: [{ file: "/r/lily-1200.webp", w: 1200, h: 2400 }, { file: "/r/lily-600.webp", w: 600, h: 1200 }], focusX: 0.9 },
      empty: { sizes: [] },
    },
  },
}));

const { thumbFor, fullRender } = await import("@/lib/renders");

describe("sourceHost", () => {
  it("shortens a URL to its host without www", () => {
    expect(sourceHost("https://www.youtube.com/watch?v=Ic8dDOPKdlE")).toBe("youtube.com");
    expect(sourceHost("https://game8.co/games/x")).toBe("game8.co");
  });
  it("returns the text itself for a malformed URL instead of throwing", () => {
    expect(sourceHost("not a url")).toBe("not a url");
  });
});

describe("renders", () => {
  it("thumb uses the smallest render and clamps the head position", () => {
    const t = thumbFor("lily")!;
    expect(t.render).toBe(true);
    expect(t.src).toBe("/r/lily-600.webp");
    expect(t.fx).toBe(0.75);
    expect(t.srcSet).toBe("/r/lily-600.webp 600w");
  });
  it("full render lists every size, smallest first", () => {
    expect(fullRender("lily")).toMatchObject({ src: "/r/lily-600.webp", srcSet: "/r/lily-600.webp 600w, /r/lily-1200.webp 1200w", w: 1200, h: 2400 });
  });
  it("an entry with no sizes falls back to the portrait instead of crashing", () => {
    expect(thumbFor("empty", "/images/chars/empty.webp")).toEqual({ src: "/images/chars/empty.webp", fx: 0.5, z: 100, render: false });
    expect(fullRender("empty")).toBeNull();
  });
  it("no render at all: portrait, then the conventional path", () => {
    expect(thumbFor("zani")?.src).toBe("/images/chars/zani.webp");
    expect(thumbFor(null)).toBeNull();
  });
});
