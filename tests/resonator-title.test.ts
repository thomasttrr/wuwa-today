import { describe, expect, it } from "vitest";
import { find, rules } from "./css-rules";

/* The name is set tight (line-height 0.95), so a descender (the y in
   Hiyuki) hung into the tier pills under it. */

describe("the Resonator name", () => {
  it("keeps room under it for descenders, scaled to its size", () => {
    const b = find(rules("app/characters/[slug]/resonator-select.css"), "body.rs .rp-head h1")[0]?.body ?? "";
    expect(b).toMatch(/padding-bottom:\s*0\.15em/);
  });
});
