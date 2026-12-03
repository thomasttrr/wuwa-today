import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import SplitIndex from "@/components/shell/SplitIndex";
import fs from "node:fs";
import { makeFocusable, spyLine, watchHeadHeight } from "@/lib/split-index";

describe("watchHeadHeight", () => {
  function fakes(height: number) {
    const props = new Map<string, string>();
    const head = {
      getBoundingClientRect: () => ({ height }),
      style: { setProperty: (n: string, v: string) => void props.set(n, v), removeProperty: (n: string) => void props.delete(n) },
    };
    let fire = () => {};
    let watched: unknown = null;
    let off = false;
    class Observer {
      constructor(cb: () => void) {
        fire = cb;
      }
      observe(el: unknown) {
        watched = el;
      }
      disconnect() {
        off = true;
      }
    }
    return { props, head, Observer, fire: () => fire(), watched: () => watched, off: () => off };
  }

  it("writes the half's height to --head-h now and on every resize", () => {
    const f = fakes(987.4);
    const stop = watchHeadHeight(f.head, f.Observer);
    expect(f.watched()).toBe(f.head);
    expect(f.props.get("--head-h")).toBe("988px");
    f.head.getBoundingClientRect = () => ({ height: 700 });
    f.fire();
    expect(f.props.get("--head-h")).toBe("700px");
    stop();
    expect(f.off()).toBe(true);
    expect(f.props.has("--head-h")).toBe(false);
  });
});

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

  it("tells its left half how tall it is, so the half can stick by its foot", () => {
    const src = fs.readFileSync("components/shell/SplitIndex.tsx", "utf8");
    expect(src).toMatch(/closest(<\w+>)?\(["']\.split-head["']\)/);
    expect(src).toMatch(/watchHeadHeight(<\w+>)?\(/);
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
