import { describe, expect, it } from "vitest";
import { ELEMENT_FALLBACK, elementColor } from "@/lib/elements";

describe("elementColor", () => {
  it("uses the Option A element colours", () => {
    expect(elementColor("Spectro")).toBe("#ffd23d");
    expect(elementColor("Aero")).toBe("#4fe3ad");
    expect(elementColor("Glacio")).toBe("#8fd4ff");
    expect(elementColor("Havoc")).toBe("#ff7eb3");
    expect(elementColor("Fusion")).toBe("#ff9a5c");
    expect(elementColor("Electro")).toBe("#c9a8ff");
  });

  it("falls back for anything that isn't an element", () => {
    expect(elementColor("Rover")).toBe(ELEMENT_FALLBACK);
    expect(elementColor("")).toBe(ELEMENT_FALLBACK);
  });
});
