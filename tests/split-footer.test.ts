import { describe, expect, it } from "vitest";
import { watchFooterHeight } from "@/lib/split-index";
import { DESK, rules } from "./css-rules";

/* Desktop split pages (Home, Banners, Events, News, Characters, a
   Resonator, the guides): at the bottom the left half scrolled away with
   its section, leaving the footer's left half empty under a 64px grey
   stripe (main's bottom padding on the lighter page colour). Tom: the left
   side shouldn't scroll, and the page should end flush. */

const SPLIT = ":is(.home, .split, .cr, .rp)";
const css = rules("app/select.css");
// rules() splits selectors on every comma, :is() lists included: rejoin them.
const one = (sel: string) => {
  const found = css.filter((r) => r.media.includes(DESK) && r.selectors.join(", ") === sel);
  expect(found, sel).toHaveLength(1);
  return found[0].body.replace(/\s+/g, " ");
};

describe("watchFooterHeight", () => {
  it("writes the footer's height to the root as --ft-h, and clears it when stopped", () => {
    const props = new Map<string, string>();
    const root = { style: { setProperty: (n: string, v: string) => void props.set(n, v), removeProperty: (n: string) => void props.delete(n) } };
    let height = 541.2;
    const footer = { getBoundingClientRect: () => ({ height }) };
    let fire = () => {};
    let off = false;
    class Observer {
      constructor(cb: () => void) {
        fire = cb;
      }
      observe() {}
      disconnect() {
        off = true;
      }
    }
    const stop = watchFooterHeight(footer, root, Observer);
    expect(props.get("--ft-h")).toBe("542px");
    height = 600;
    fire();
    expect(props.get("--ft-h")).toBe("600px");
    stop();
    expect(off).toBe(true);
    expect(props.has("--ft-h")).toBe(false);
  });
});

describe("the bottom of a desktop split page", () => {
  it("ends flush: main drops its bottom padding", () => {
    expect(one(`body.rs main:has(> .container > ${SPLIT})`)).toContain("padding-bottom: 0");
  });

  // A sticky half holds only inside its section's content box (padding
  // doesn't count, the browser check proved): a full-width row as tall as
  // the footer ends the grid.
  it("ends the section with a row as tall as the footer, so the left half holds to the end", () => {
    const row = one(`main > .container > ${SPLIT}::after`);
    expect(row).toContain('content: ""');
    expect(row).toContain("grid-column: 1 / -1");
    expect(row).toContain("height: var(--ft-h, 0px)");
  });

  // The footer lies over that row, on top of the page (a section's own
  // background hid it underneath): its left half is see-through and lets
  // clicks through to the half, its right half is the footer as before.
  it("lays the footer over that row, see-through and click-through on the left", () => {
    const ft = one(`body.rs:has(main > .container > ${SPLIT}) .ft`);
    expect(ft).toContain("position: relative");
    expect(ft).toContain("z-index: 2");
    expect(ft).toContain("margin-top: calc(-1 * var(--ft-h, 0px))");
    expect(ft).toContain("background: none");
    expect(ft).toContain("border-top: 0");
    expect(ft).toContain("pointer-events: none");
    expect(one(`body.rs:has(main > .container > ${SPLIT}) .ft > *`)).toContain("pointer-events: auto");
  });

  // No gradients in the sheets (plan 8): the right half is a panel.
  it("paints the footer's ink and top line on its right half only", () => {
    const half = one(`body.rs:has(main > .container > ${SPLIT}) .ft::before`);
    expect(half).toContain('content: ""');
    expect(half).toContain("position: absolute");
    expect(half).toContain("inset: 0 0 0 50%");
    expect(half).toContain("z-index: -1");
    expect(half).toContain("border-top: 2.5px solid var(--grey-18)");
    expect(half).toContain("background: var(--ink)");
  });
});
