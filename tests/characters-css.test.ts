import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { ELEMENT_COLORS } from "@/lib/elements";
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

/** WCAG contrast ratio between two #rrggbb colours. */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
/** `fg` at `alpha` over `bg`, as the browser paints it. */
const over = (fg: string, bg: string, alpha: number) =>
  "#" + [1, 3, 5].map((i) => Math.round(parseInt(fg.slice(i, i + 2), 16) * alpha + parseInt(bg.slice(i, i + 2), 16) * (1 - alpha)).toString(16).padStart(2, "0")).join("");

describe("the Characters header tint", () => {
  const rs = rules(ROSTER);

  it("takes the picked element's colour, and never eases it under a wash", () => {
    const head = find(rs, ".cr-head").filter((r) => !r.media).map((r) => r.body).join(";");
    expect(head).toMatch(/background:\s*var\(--cr-tint,\s*var\(--el\)\)/);
    expect(head).not.toMatch(/transition/);
  });

  it("washes the new colour in as a solid circle from the chip, in 250 to 400ms", () => {
    const wash = find(rs, ".cr-wash").map((r) => r.body).join(";");
    const frames = fs.readFileSync(ROSTER, "utf8");
    expect(frames).toMatch(/@keyframes cr-wash \{[^}]*clip-path:\s*circle\(/);
    const ms = Number(/animation:\s*cr-wash\s+(\d+)ms/.exec(wash)?.[1]);
    expect(ms).toBeGreaterThanOrEqual(250);
    expect(ms).toBeLessThanOrEqual(400);
    expect(rs.some((r) => r.media.includes("prefers-reduced-motion") && r.selectors.includes(".cr-wash"))).toBe(true);
  });

  it("clears the phone band while a wash runs, so the wash shows under the bar", () => {
    expect(find(rs, "body:has(.cr-wash) .sh-band")[0].body).toMatch(/background:\s*transparent/);
  });

  it("keeps the header's ink text and dimmed counts readable on every element colour", () => {
    const n = /opacity:\s*([\d.]+)/.exec(find(rs, ".cr-n")[0].body);
    const alpha = Number(n?.[1]);
    for (const [name, c] of Object.entries(ELEMENT_COLORS)) {
      expect(contrast("#0e1319", c), name).toBeGreaterThanOrEqual(6.6);
      expect(contrast(over("#0e1319", c, alpha), c), `${name} count`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
