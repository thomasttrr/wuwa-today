import { describe, expect, it } from "vitest";
import { beats, DESK, find, rules, specificity } from "./css-rules";

/* The split-screen kit in app/select.css: the desktop layout Banners, Events,
   News and the guides share (title, controls and index on the left, content
   on the right). */

const rs = rules("app/select.css");

describe("the split screen", () => {
  it("splits into two equal halves from 1024px, over each page's own root rule", () => {
    const b = find(rs, "main .split", DESK)[0].body;
    expect(b).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\) minmax\(0, 1fr\)/);
    expect(b).toMatch(/padding-bottom:\s*0/);
    // Page sheets (.bn, .ev, .nw, .gd at 0,1,0) may load after select.css; this must still win.
    expect(beats(specificity("main .split"), specificity(".bn"))).toBeGreaterThan(0);
  });

  it("holds the left half under the bar and lets it scroll inside itself", () => {
    const b = find(rs, ".split > .split-head", DESK)[0].body;
    for (const d of [/position:\s*sticky/, /top:\s*var\(--bar-h\)/, /height:\s*calc\(100vh - var\(--bar-h\)\)/, /overflow-y:\s*auto/]) {
      expect(b).toMatch(d);
    }
  });

  it("shows the index on desktop only", () => {
    expect(rs.find((r) => r.media === "" && r.selectors.includes(".split-index"))!.body).toMatch(/display:\s*none/);
    expect(find(rs, ".split-index", DESK)[0].body).toMatch(/margin-top:\s*auto/);
  });

  it("fills hovered and current rows in ink, over any page's link reset", () => {
    for (const [sel, media] of [
      ["body.rs .split .split-row:hover", "(hover: hover)"],
      ['body.rs .split .split-row[aria-current="location"]', ""],
      ['body.rs .split .split-row[aria-pressed="true"]', ""],
    ] as const) {
      const r = find(rs, sel, media)[0];
      expect(r.body).toMatch(/background:\s*var\(--ink\)/);
      expect(r.body).toMatch(/color:\s*var\(--paper\)/);
      expect(beats(specificity(sel), specificity("body.rs .bn a"))).toBeGreaterThan(0);
    }
  });

  it("stops the row fill under reduced motion", () => {
    expect(find(rs, ".split-row", "prefers-reduced-motion")[0].body).toMatch(/transition:\s*none/);
  });
});
