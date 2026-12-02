import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/* The Characters and Resonator stylesheets, read as rules. Node can't lay a
   page out, so these pin the rules the browser checks proved right. */

interface Rule {
  media: string;
  selectors: string[];
  body: string;
}

function rules(file: string): Rule[] {
  const src = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const out: Rule[] = [];
  const media: string[] = [];
  let start = 0;
  for (let i = 0; i < src.length; i++) {
    if (src[i] === "}") {
      media.pop();
      start = i + 1;
    } else if (src[i] === "{") {
      const head = src.slice(start, i).trim();
      if (head.startsWith("@")) {
        media.push(head);
        start = i + 1;
        continue;
      }
      const end = src.indexOf("}", i);
      out.push({ media: media.join(" "), selectors: head.split(",").map((s) => s.trim()), body: src.slice(i + 1, end) });
      i = end;
      start = end + 1;
    }
  }
  return out;
}

/** [ids, classes, elements]: enough for the selectors these files use. */
function specificity(sel: string): [number, number, number] {
  const ids = (sel.match(/#[\w-]+/g) ?? []).length;
  const classes = (sel.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) ?? []).length;
  const elements = (sel.match(/(?:^|[\s>+~])[a-z][\w-]*/gi) ?? []).length;
  return [ids, classes, elements];
}
const beats = (a: number[], b: number[]) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

const ROSTER = "app/characters/roster-select.css";
const RESONATOR = "app/characters/[slug]/resonator-select.css";
const DESK = "(min-width: 1024px)";
const find = (rs: Rule[], sel: string, media = "") => rs.filter((r) => r.selectors.includes(sel) && r.media.includes(media));

describe("links on the Characters pages", () => {
  // Each page resets its links (body.rs .cr a { color: inherit; text-decoration: none }),
  // so a link's own style has to outrank that reset or it reads as plain text.
  for (const [file, reset, classes] of [
    [ROSTER, "body.rs .cr a", [".gd-link"]],
    [RESONATOR, "body.rs .rp a", [".gd-link", ".rp-link"]],
  ] as const) {
    it(`keep their underline over ${reset}`, () => {
      const rs = rules(file);
      expect(find(rs, reset), reset).not.toHaveLength(0);
      for (const cls of classes) {
        const styled = rs.some(
          (r) =>
            /text-decoration:\s*underline/.test(r.body) &&
            r.selectors.some((s) => s.endsWith(cls) && beats(specificity(s), specificity(reset)) > 0),
        );
        expect(styled, `${file}: ${cls}`).toBe(true);
      }
    });
  }
});

describe("Characters", () => {
  it("lands #tiers under the bar, so the first faces aren't under the SS heading", () => {
    expect(find(rules(ROSTER), ".cr-grid").some((r) => /scroll-margin-top:\s*var\(--bar-h\)/.test(r.body))).toBe(true);
  });
  it("sizes the title to its half from 1024px, so it never overflows", () => {
    const h1 = find(rules(ROSTER), "body.rs .cr-head h1", DESK);
    expect(h1).toHaveLength(1);
    expect(h1[0].body).toMatch(/font-size:\s*min\(84px,/);
  });
});

describe("A Resonator's page", () => {
  it("stacks the name block and the glance card in the left half, so a short window can't overlap them", () => {
    const rs = rules(RESONATOR);
    expect(find(rs, ".rp-head", DESK).map((r) => r.body).join(";")).toMatch(/flex-direction:\s*column/);
    const card = find(rs, ".rp-glance", DESK).map((r) => r.body).join(";");
    expect(card).toMatch(/margin-top:\s*auto/);
    expect(card).not.toMatch(/(^|[;\s])bottom:/);
  });
  it("wraps a long cost layout instead of running past the edge", () => {
    const rs = rules(RESONATOR);
    expect(find(rs, ".rp-split").some((r) => /flex-wrap:\s*wrap/.test(r.body))).toBe(true);
    expect(rs.filter((r) => r.selectors.includes(".rp-lay")).some((r) => /white-space:\s*nowrap/.test(r.body))).toBe(false);
  });
});
