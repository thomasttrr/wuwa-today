import { describe, expect, it } from "vitest";
import { ELEMENT_FALLBACK, elementColor } from "@/lib/elements";

describe("elementColor", () => {
  it("uses the Option A element colours", () => {
    expect(elementColor("Spectro")).toBe("#efc84d");
    expect(elementColor("Aero")).toBe("#47d0a3");
    expect(elementColor("Glacio")).toBe("#7ec5f1");
    expect(elementColor("Havoc")).toBe("#ec73a0");
    expect(elementColor("Fusion")).toBe("#f58d56");
    expect(elementColor("Electro")).toBe("#bb9bf2");
  });

  it("falls back for anything that isn't an element", () => {
    expect(elementColor("Rover")).toBe(ELEMENT_FALLBACK);
    expect(elementColor("")).toBe(ELEMENT_FALLBACK);
  });
});
