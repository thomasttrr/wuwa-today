import { describe, expect, it } from "vitest";
import { cardFace } from "../lib/cards";
import { elementColor } from "../lib/elements";
import { DESK, find, rules } from "./css-rules";

describe("cardFace", () => {
  it("uses the official card when there is one", () => {
    expect(cardFace({ name: "Anna", art: "/images/leaks/official-card-anna.webp", alt: "Anna", element: "Fusion", lines: [] })).toEqual({
      kind: "art",
      src: "/images/leaks/official-card-anna.webp",
      alt: "Anna",
    });
  });

  it("gives a Resonator with no card a plain card in their colour, or the fallback grey", () => {
    expect(cardFace({ name: "Lucielle", art: null, alt: "", element: "Havoc", lines: [] })).toEqual({
      kind: "plain",
      color: elementColor("Havoc"),
      name: "Lucielle",
    });
    expect(cardFace({ name: "Mystery", art: null, alt: "", element: null, lines: [] })).toEqual({
      kind: "plain",
      color: "#a7a9b4",
      name: "Mystery",
    });
  });
});

describe("card strip and sheet rules", () => {
  const css = rules("app/select.css");
  const phone = (sel: string) => find(css, sel).filter((r) => !r.media.includes("min-width"));

  it("scrolls the strip sideways with snap on phones and wraps it from 1024px", () => {
    const strip = phone(".cards").map((r) => r.body).join(";");
    expect(strip).toMatch(/display:\s*flex/);
    expect(strip).toMatch(/overflow-x:\s*auto/);
    expect(strip).toMatch(/scroll-snap-type:\s*x mandatory/);
    expect(find(css, ".cards", DESK).map((r) => r.body).join(";")).toMatch(/flex-wrap:\s*wrap/);
  });

  it("makes each card 132px wide at the official card's shape", () => {
    const card = find(css, ".card").map((r) => r.body).join(";");
    expect(card).toMatch(/width:\s*132px/);
    expect(card).toMatch(/aspect-ratio:\s*132 \/ 235/);
  });

  it("sits the sheet at the bottom on phones and centres it from 1024px, over a flat backdrop", () => {
    expect(phone(".sheet").map((r) => r.body).join(";")).toMatch(/margin-bottom:\s*0|inset:\s*auto 0 0/);
    expect(find(css, ".sheet", DESK).map((r) => r.body).join(";")).toMatch(/margin:\s*auto/);
    const back = find(css, ".sheet::backdrop").map((r) => r.body).join(";");
    expect(back).toMatch(/background:\s*rgb\(|background:\s*var\(/);
    expect(back).not.toMatch(/blur|gradient/);
  });
});
