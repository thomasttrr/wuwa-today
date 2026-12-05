import { describe, expect, it } from "vitest";
import { beats, DESK, find, rules, specificity } from "./css-rules";

/* The split-screen kit in app/select.css: the desktop layout Banners, Events,
   News and the guides share (title, controls and index on the left, content
   on the right). */

const rs = rules("app/select.css");
const GUIDE = "app/guide-select.css";
const EVENTS = "app/events/events-select.css";

describe("the split screen", () => {
  it("splits into two equal halves from 1024px, over each page's own root rule", () => {
    const b = find(rs, "main .split", DESK)[0].body;
    expect(b).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\) minmax\(0, 1fr\)/);
    expect(b).toMatch(/padding-bottom:\s*0/);
    // Page sheets (.bn, .ev, .nw, .gd at 0,1,0) may load after select.css; this must still win.
    expect(beats(specificity("main .split"), specificity(".bn"))).toBeGreaterThan(0);
  });

  // A half taller than the window used to scroll inside itself: a second
  // scrollbar down the middle on Windows, and the index's last rows out of
  // sight. Now it grows, scrolls with the page until its foot shows, and holds.
  it("holds the left half under the bar, or by its foot when it's taller than the window", () => {
    const b = find(rs, ".split > .split-head", DESK)[0].body;
    expect(b).toMatch(/position:\s*sticky/);
    expect(b).toMatch(/top:\s*min\(var\(--bar-h\), calc\(100vh - var\(--head-h, 0px\)\)\)/);
    expect(b).toMatch(/min-height:\s*calc\(100vh - var\(--bar-h\)\)/);
    expect(b).not.toMatch(/(^|[;\s])height:/);
    expect(b).not.toMatch(/overflow/);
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

  it("keeps index rows in their half's colour, over the old pages' link colour", () => {
    // The old sheets colour every link (a { color: var(--rs-ink) }), cream on a colour band.
    const b = find(rs, ".split-row", DESK)[0].body;
    expect(b).toMatch(/color:\s*inherit/);
    expect(beats(specificity(".split-row"), specificity("a"))).toBeGreaterThan(0);
  });

  it("never underlines a hovered row, over the old sheets' a:hover", () => {
    // select.css base: a:hover { text-decoration: underline } is (0,1,1), over .split-row's (0,1,0).
    const sel = "body.rs .split .split-row:hover";
    expect(find(rs, sel, "(hover: hover)")[0].body).toMatch(/text-decoration:\s*none/);
    expect(beats(specificity(sel), specificity("a:hover"))).toBeGreaterThan(0);
  });

  it("rings a focused row in ink, which shows on every colour band", () => {
    // nf-focus rings in paper: under 3:1 on all six element colours.
    const sel = ":root .split-row.nf-focus:focus-visible";
    expect(find(rs, sel)[0].body).toMatch(/outline-color:\s*var\(--ink\)/);
    expect(beats(specificity(sel), specificity(":root .nf-focus:focus-visible"))).toBeGreaterThan(0);
  });

  it("stops the row fill under reduced motion", () => {
    expect(find(rs, ".split-row", "prefers-reduced-motion")[0].body).toMatch(/transition:\s*none/);
  });
});

describe("the guides on the split", () => {
  it("scopes every desktop guide rule under .gd, so the Resonator page keeps its chips", () => {
    for (const r of rules(GUIDE).filter((r) => r.media.includes(DESK))) {
      for (const s of r.selectors) expect(s).toMatch(/^(body\.rs )?\.gd(?![\w-])/);
    }
  });

  it("hides the guide chip bar on desktop, where the index takes over", () => {
    expect(find(rules(GUIDE), ".gd .gd-chips-bar", DESK)[0].body).toMatch(/display:\s*none/);
  });

  it("lands guide headings and old ids under the bar on desktop", () => {
    for (const sel of ["body.rs .gd .gd-sec h2", ".gd .gd-alias"]) {
      expect(find(rules(GUIDE), sel, DESK)[0].body).toMatch(/scroll-margin-top:\s*calc\(var\(--bar-h\) \+ 16px\)/);
    }
  });
});

describe("Events on the split", () => {
  it("lands a day group at the bar, where its heading sticks, and an opened row under both", () => {
    expect(find(rules(EVENTS), ".ev .ev-list > section", DESK)[0].body).toMatch(/scroll-margin-top:\s*var\(--bar-h\);/);
    expect(find(rules(EVENTS), ".ev-item")[0].body).toMatch(/scroll-margin-top:\s*calc\(var\(--bar-h\) \+ 58px\)/);
  });

  // Under 375px a day heading can wrap to two lines (78px), and a linked
  // row landed about 20px under it.
  it("lands a linked row under a two-line day heading on small phones", () => {
    expect(find(rules(EVENTS), ".ev-item", "(max-width: 374px)")[0]?.body).toMatch(/scroll-margin-top:\s*calc\(var\(--bar-h\) \+ 80px\)/);
  });

  it("lands the no-end-date notes 16px under the bar", () => {
    expect(find(rules(EVENTS), "body.rs .ev .ev-perm h2", DESK)[0].body).toMatch(/scroll-margin-top:\s*calc\(var\(--bar-h\) \+ 16px\)/);
  });
});

describe("News on the split", () => {
  it("hides the phone's kind tabs on desktop, where the index picks the kind", () => {
    expect(find(rules("app/news-select.css"), ".nw .nw-tabs", DESK)[0].body).toMatch(/display:\s*none/);
  });
});

describe("Banners on the split", () => {
  const BN = rules("app/banners/banners-select.css");

  it("lands the phase panel under the bar and the phone chip bar, so a #phase-N link shows its title", () => {
    const own = BN.filter((r) => r.media === "" && r.selectors.includes("#bn-panel"));
    expect(own.map((r) => r.body).join(";")).toMatch(/scroll-margin-top:\s*calc\(var\(--bar-h\) \+ 71px\)/);
    const desk = find(BN, ".bn #bn-panel", DESK);
    expect(desk.map((r) => r.body).join(";")).toMatch(/scroll-margin-top:\s*calc\(var\(--bar-h\) \+ 16px\)/);
  });

  it("hides the phone chip bar on desktop, where the split index takes over", () => {
    expect(find(BN, ".bn .gd-chips-bar", DESK)[0].body).toMatch(/display:\s*none/);
  });

  it("draws the featured stage and art on desktop only, below the rail", () => {
    expect(BN.find((r) => r.media === "" && r.selectors.includes(".bn-stage"))!.body).toMatch(/display:\s*none/);
    expect(BN.find((r) => r.media === "" && r.selectors.includes(".bn-art"))!.body).toMatch(/display:\s*none/);
    const stage = find(BN, ".bn .bn-stage", DESK)[0].body;
    expect(stage).toMatch(/display:\s*grid/);
    const b = find(BN, ".bn .bn-art", DESK)[0].body;
    expect(b).toMatch(/overflow:\s*hidden/);
    expect(b).not.toMatch(/inset:\s*0/);
  });

});
