/* Plan 8's no-slop guard: every sheet this round adds or rebuilds. Page
   tasks append their sheet to SHEETS. */
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { find, rules } from "./css-rules";

const SHEETS = ["app/select.css", "app/version/version-select.css", "app/teams/teams-select.css", "app/outfits/outfits-select.css", "app/guide-select.css", "app/lost.css"];
/* select.css holds plan 7's approved rules (the dock's inset hover, the art
   fades), so only the pieces this round adds are held to the guard there. */
const ROUND_ONLY: Record<string, RegExp> = { "app/select.css": /\.(skip|ft|rail|sheet|cards)\b/ };

describe("plan 8 sheets", () => {
  it.each(SHEETS)("%s has no blur, gradients, heavy shadows or stray fonts", (f) => {
    for (const r of rules(f)) {
      if (ROUND_ONLY[f] && !r.selectors.some((x) => ROUND_ONLY[f].test(x))) continue;
      const sel = r.selectors.join(", ");
      expect(r.body, sel).not.toMatch(/backdrop-filter|linear-gradient|radial-gradient/);
      const shadow = /box-shadow:\s*([^;]+)/.exec(r.body)?.[1];
      if (shadow && shadow.trim() !== "none") expect(sel, "shadow outside a focus rule").toMatch(/focus/);
      const font = /font-family:\s*([^;]+)/.exec(r.body)?.[1];
      if (font) expect(font.trim(), sel).toMatch(/^var\(--font-(display|body)\)$/);
    }
  });

  it("covers a spoiler with a solid panel, never a blur", () => {
    const tsx = fs.readFileSync("components/SpoilerCover.tsx", "utf8");
    const classes = [...tsx.matchAll(/className="([^"]+)"/g)].flatMap((m) => m[1].split(" "));
    expect(classes).toContain("gd-spoiler-cover");
    const css = rules("app/guide-select.css");
    for (const c of classes) {
      const own = css.filter((r) => r.selectors.some((s) => s.includes(`.${c}`)));
      expect(own.length, c).toBeGreaterThan(0);
      for (const r of own) expect(r.body, c).not.toMatch(/backdrop-filter|filter:\s*blur/);
    }
    expect(find(css, ".gd-spoiler-cover")[0].body).toMatch(/background:\s*var\(--grey-15\)/);
  });

  it("rules only a section's own heading, never the title of a sheet opened inside it", () => {
    const ruled = rules("app/guide-select.css").filter((r) => /border-bottom:\s*2px solid var\(--paper\)/.test(r.body));
    const headings = ruled.flatMap((r) => r.selectors).filter((s) => s.includes("gd-sec") && s.includes("h2"));
    expect(headings.length).toBeGreaterThan(0);
    for (const s of headings) expect(s).toMatch(/\.gd-sec > h2/);
  });

  it("hides the skip link until it has focus, then shows an ink pill over the bar", () => {
    const css = rules("app/select.css");
    expect(find(css, ".skip")[0].body).toMatch(/translate|clip|top:\s*-/);
    const f = find(css, ":root .skip:focus-visible")[0].body;
    expect(f).toMatch(/background:\s*var\(--ink\)/);
    expect(f).toMatch(/color:\s*var\(--paper\)/);
    expect(f).toMatch(/z-index:\s*\d{3,}/);
  });

  it("gives the footer two columns of links on an ink ground, no colour band", () => {
    const css = rules("app/select.css");
    expect(find(css, ".ft")[0].body).toMatch(/background:\s*var\(--ink\)/);
    expect(find(css, ".ft-index")[0].body).toMatch(/grid-template-columns:\s*(1fr 1fr|repeat\(2,\s*1fr\))/);
  });
});
