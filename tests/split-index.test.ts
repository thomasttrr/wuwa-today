import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import SplitIndex from "@/components/shell/SplitIndex";
import { makeFocusable, spyLine } from "@/lib/split-index";

/* The split-screen kit's shared pieces: the index, the reading line and the
   jump targets (Banners, Events, News, the guides; the line also serves the
   Resonator page). */

const rows = [
  { id: "a", label: "First", count: 3 },
  { id: "b", label: "Second" },
];

describe("SplitIndex", () => {
  it("renders a jump index as navigation, with links to each section", () => {
    const html = renderToStaticMarkup(createElement(SplitIndex, { label: "On this page", rows, current: "a" }));
    expect(html).toMatch(/^<nav class="split-index" aria-label="On this page">/);
    expect(html).toContain('href="#a"');
    expect(html).toContain('aria-current="location"');
  });

  it("renders a pick index as a group of toggles, not navigation", () => {
    const html = renderToStaticMarkup(createElement(SplitIndex, { label: "Show", rows, current: "b", onPick: () => {} }));
    expect(html).toMatch(/^<div class="split-index" role="group" aria-label="Show">/);
    expect(html).not.toContain("<nav");
    expect(html).toContain('aria-pressed="true"');
  });
});

describe("makeFocusable", () => {
  // Enough of an element for the helper: its tabIndex, and the tabindex attribute.
  const el = (tabIndex: number, attr: string | null) => {
    const set: string[] = [];
    return {
      tabIndex,
      hasAttribute: (n: string) => n === "tabindex" && attr !== null,
      setAttribute: (n: string, v: string) => void set.push(`${n}=${v}`),
      set,
    };
  };

  it("lets a jump target that can't take focus take it, without adding it to the tab order", () => {
    const section = el(-1, null);
    makeFocusable(section);
    expect(section.set).toEqual(["tabindex=-1"]);
  });

  it("leaves headings that already take focus, and controls, as they are", () => {
    for (const e of [el(-1, "-1"), el(0, null), el(0, "0")]) {
      makeFocusable(e);
      expect(e.set).toEqual([]);
    }
  });
});

describe("spyLine", () => {
  it("reads under the chips by default, and under the bar on desktop pages", () => {
    expect(spyLine({ chipsBottom: 120, barH: 64, deskBar: false })).toBe(160);
    expect(spyLine({ chipsBottom: 600, barH: 64, deskBar: true })).toBe(104);
  });
});
