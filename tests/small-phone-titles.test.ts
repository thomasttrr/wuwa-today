import { describe, expect, it } from "vitest";
import { find, rules } from "./css-rules";

/* At 320px main is 288px wide: "Banners" at 64px (318px) and "Characters"
   at 44px (299px) ran off the right edge, and Teams' "Best teams" at 19px
   (129px) was cut to "Best tea…" in its 106px tab. */

const SMALL = "374px";
const small = (file: string, sel: string) =>
  find(rules(file), sel).filter((r) => r.media.includes(SMALL)).map((r) => r.body).join(";");
const px = (body: string) => Number(body.match(/font-size:\s*(\d+)px/)?.[1] ?? NaN);

describe("titles on small phones", () => {
  it("fits the Banners title in 288px", () => {
    expect(px(small("app/banners/banners-select.css", "body.rs .bn-head h1"))).toBeLessThanOrEqual(56);
  });

  it("fits the Characters title in 288px", () => {
    expect(px(small("app/characters/roster-select.css", "body.rs .cr-head h1"))).toBeLessThanOrEqual(40);
  });

  it("fits a Teams mode name in its tab", () => {
    expect(px(small("app/teams/teams-select.css", ".tm-mode-name"))).toBeLessThanOrEqual(15);
  });

  // The name hides overflow (for its ellipsis), so at line-height 1 it cut
  // the g in "Budget" at every width.
  it("keeps a Teams mode name's descenders inside its clip", () => {
    expect(find(rules("app/teams/teams-select.css"), ".tm-mode-name").find((r) => r.media === "")?.body).toMatch(/padding-bottom:\s*0\.15em/);
  });
});
