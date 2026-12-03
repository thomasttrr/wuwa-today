/* The design system's two-font rule, enforced on every stylesheet
   (context audit, Dec 2026): a sheet may set font-family only to the
   --font-display or --font-body tokens, or to `inherit` (form controls
   taking the page's font). The token definitions themselves live in
   select.css as custom properties, not font-family declarations. */
import { describe, expect, it } from "vitest";
import { rules } from "./css-rules";

const SHEETS = [
  "app/select.css",
  "app/home-select.css",
  "app/news-select.css",
  "app/guide-select.css",
  "app/lost.css",
  "app/banners/banners-select.css",
  "app/characters/roster-select.css",
  "app/characters/[slug]/resonator-select.css",
  "app/events/events-select.css",
  "app/outfits/outfits-select.css",
  "app/teams/teams-select.css",
  "app/version/version-select.css",
];

describe("all sheets use only the two token fonts", () => {
  it.each(SHEETS)("%s", (f) => {
    for (const r of rules(f)) {
      for (const m of r.body.matchAll(/font-family:\s*([^;]+)/g)) {
        expect(m[1].trim(), r.selectors.join(", ")).toMatch(/^(var\(--font-(display|body)\)|inherit)$/);
      }
    }
  });
});
