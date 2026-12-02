import { describe, expect, it } from "vitest";
import { beats, DESK, find, rules, specificity } from "./css-rules";

/* The Characters and Resonator stylesheets, read as rules. Node can't lay a
   page out, so these pin the rules the browser checks proved right. */

const ROSTER = "app/characters/roster-select.css";
const RESONATOR = "app/characters/[slug]/resonator-select.css";

describe("links on the Characters pages", () => {
  // Each page resets its links (body.rs .cr a { color: inherit; text-decoration: none }),
  // so a link's own style has to outrank that reset or it reads as plain text.
  for (const [file, reset, classes] of [
    [ROSTER, "body.rs .cr a", [".gd-link"]],
    [RESONATOR, "body.rs .rp a", [".gd-link", ".rp-link"]],
  ] as const) {
    it(`keep their underline over ${reset}`, () => {
      const rs = rules(file);
      expect(find(rs, reset), reset).not.toHaveLength(0);
      for (const cls of classes) {
        const styled = rs.some(
          (r) =>
            /text-decoration:\s*underline/.test(r.body) &&
            r.selectors.some((s) => s.endsWith(cls) && beats(specificity(s), specificity(reset)) > 0),
        );
        expect(styled, `${file}: ${cls}`).toBe(true);
      }
    });
  }
});

describe("Characters", () => {
  it("lands #tiers under the bar, so the first faces aren't under the SS heading", () => {
    expect(find(rules(ROSTER), ".cr-grid").some((r) => /scroll-margin-top:\s*var\(--bar-h\)/.test(r.body))).toBe(true);
  });
  it("sizes the title to its half from 1024px, so it never overflows", () => {
    const h1 = find(rules(ROSTER), "body.rs .cr-head h1", DESK);
    expect(h1).toHaveLength(1);
    expect(h1[0].body).toMatch(/font-size:\s*min\(84px,/);
  });
});

describe("A Resonator's page", () => {
  it("stacks the name block and the glance card in the left half, so a short window can't overlap them", () => {
    const rs = rules(RESONATOR);
    expect(find(rs, ".rp-head", DESK).map((r) => r.body).join(";")).toMatch(/flex-direction:\s*column/);
    const card = find(rs, ".rp-glance", DESK).map((r) => r.body).join(";");
    expect(card).toMatch(/margin-top:\s*auto/);
    expect(card).not.toMatch(/(^|[;\s])bottom:/);
  });
  it("wraps a long cost layout instead of running past the edge", () => {
    const rs = rules(RESONATOR);
    expect(find(rs, ".rp-split").some((r) => /flex-wrap:\s*wrap/.test(r.body))).toBe(true);
    expect(rs.filter((r) => r.selectors.includes(".rp-lay")).some((r) => /white-space:\s*nowrap/.test(r.body))).toBe(false);
  });
});
