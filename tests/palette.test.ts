import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import { ELEMENT_COLORS } from "@/lib/elements";
import { find, rules } from "./css-rules";

/* Plan 7's palette: a slate ink and a soft white in place of pure black and
   white, with element colours moved halfway toward the game's own hues. */

const TOKENS = {
  "--ink": "#0e1319", "--paper": "#eef1f4", "--el": "#efc84d",
  "--grey-90": "#e2e7eb", "--grey-83": "#d1d5d9", "--grey-64": "#a0a4a8", "--grey-54": "#878a8f",
  "--grey-42": "#686b70", "--grey-35": "#575a5f", "--grey-34": "#54575c", "--grey-23": "#363b40",
  "--grey-20": "#2f3439", "--grey-18": "#2a2f34", "--grey-15": "#22272c", "--grey-13": "#1e2328", "--grey-11": "#181d22",
};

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

describe("the slate palette", () => {
  it("sets the slate tokens", () => {
    const root = find(rules("app/select.css"), ":root")[0].body;
    for (const [k, v] of Object.entries(TOKENS)) expect(root).toMatch(new RegExp(String.raw`${k}:\s*${v};`));
  });

  it("reads every element colour against the ink at 6.5:1 or more", () => {
    for (const c of Object.values(ELEMENT_COLORS)) expect(contrast(c, "#0e1319")).toBeGreaterThanOrEqual(6.5);
  });

  it("gives Banners the grey tokens, not their old values", () => {
    expect(readFileSync("app/banners/banners-select.css", "utf8")).not.toMatch(/#(333|e6e6e6|2e2e2e|5a5a5a|262626)\b/i);
  });

  it("colours the browser chrome with the ink", () => {
    expect(manifest()).toMatchObject({ background_color: "#0e1319", theme_color: "#0e1319" });
    expect(readFileSync("app/layout.tsx", "utf8")).toContain('themeColor: "#0e1319"');
  });
});
