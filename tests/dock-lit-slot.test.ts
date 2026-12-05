import { describe, expect, it } from "vitest";
import { find, rules } from "./css-rules";

/* The dock's lit slot is a pill (radius 999px), and its word sits low, near
   the bottom curve. At 69px wide "Characters" (54px) ran into the curve on
   the iPhone Duo (669px), so the lit slot never narrows below its word plus
   room for the curve. */

const rs = rules("app/select.css");

describe("the dock's lit slot", () => {
  it("is never narrower than its word, at every width", () => {
    expect(find(rs, ".sh-slot.on")[0]?.body).toMatch(/min-width:\s*max-content/);
  });

  it("keeps 14px either side of its word, clear of the pill's round ends", () => {
    for (const narrow of [false, true]) {
      const b = find(rs, ".sh-slot.on").filter((r) => r.media.includes("359.98") === narrow).map((r) => r.body).join(";");
      expect(b).toMatch(/padding-inline:\s*14px/);
    }
  });

  it("centres its icon and word, so icon-only slots line up with the lit one", () => {
    expect(find(rs, ".sh-slot")[0]?.body).toMatch(/justify-content:\s*center/);
  });
});
