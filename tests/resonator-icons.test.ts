import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import ResonatorPage from "@/components/characters/ResonatorPage";

// The back pill reads the router; markup alone needs no app router mounted.
vi.mock("next/navigation", () => ({ usePathname: () => "/characters/hsin", useRouter: () => ({ push() {}, back() {} }) }));
import { resonatorProps } from "@/lib/resonator-props";
import { find, rules } from "./css-rules";

/* A Resonator page's icons as markup: each weapon, echo set and material
   sits in one tile, and a name with no icon gets its initials instead. */

const page = (slug: string) => renderToStaticMarkup(createElement(ResonatorPage, resonatorProps(slug)!));
const between = (html: string, a: string, b: string) => html.split(a)[1].split(b)[0];
const count = (s: string, needle: string) => s.split(needle).length - 1;

describe("the icons on a Resonator page", () => {
  const html = page("hsin");

  it("puts a tile with its icon on each of the three weapons", () => {
    const weapons = between(html, 'class="rp-weapons"', "</ol>");
    expect(count(weapons, 'class="rp-ic"')).toBe(3);
    expect(weapons).toContain('src="/images/weapons/blooming-jadehaven.png"');
    expect(weapons).toMatch(/<img[^>]*alt=""[^>]*>/);
  });

  it("puts each echo set's icon beside it", () => {
    const sets = between(html, ">Echo sets</h3>", ">Main stats<");
    expect(count(sets, 'class="rp-ic is-badge"')).toBe(2);
    expect(sets).toContain('src="/images/echoes/heart-of-sworn-vigil.webp"');
  });

  it("gives each material a tile, with initials where there is no icon", () => {
    const farm = between(html, 'id="farming"', 'id="pull"');
    expect(count(farm, 'class="rp-farm"')).toBe(8);
    expect(count(farm, 'class="rp-ic"')).toBe(7);
    expect(farm).toContain('<span class="rp-ic is-empty" aria-hidden="true">BH</span>');
  });

  it("shows a tiered material's amounts as one chip per tier, and no amount column", () => {
    const farm = between(html, 'id="farming"', 'id="pull"');
    expect(count(farm, 'class="rp-tiers"')).toBe(3);
    expect(count(farm, 'class="rp-qty"')).toBe(5);
    expect(farm).toContain("<li>LF <b>×25</b></li>");
    expect(farm).toContain("<b>Melodic String</b>");
  });

  it("gives a weapon with no icon its initials", () => {
    expect(page("lingyang")).toContain('<span class="rp-ic is-empty" aria-hidden="true">HM</span>');
  });

  it("keeps build tiles out of a thin page, but its farming rows get tiles", () => {
    // Lucielle is unreleased (no weapons or echo sets to tile), but her
    // farming list was published at the Dec 11, 2026 broadcast, so it renders.
    const html = page("lucielle");
    expect(html).not.toContain("rp-weapons");
    expect(html).toContain('class="rp-farm"');
  });
});

describe("the icon tile's style", () => {
  const rs = rules("app/characters/[slug]/resonator-select.css");

  it("is a 40px square slot, with the icon contained inside", () => {
    const tile = find(rs, ".rp-ic")[0].body;
    for (const d of [/width:\s*40px/, /height:\s*40px/, /background:\s*var\(--grey-18\)/, /border-radius:\s*10px/]) expect(tile).toMatch(d);
    expect(find(rs, ".rp-ic img")[0].body).toMatch(/object-fit:\s*contain/);
  });

  it("shows a set's round badge with no grey square behind it", () => {
    const badge = find(rs, ".rp-ic.is-badge")[0].body;
    expect(badge).toMatch(/background:\s*none/);
    expect(badge).toMatch(/border-radius:\s*50%/);
  });

  it("lines each row up as tile then text, so names start at one edge", () => {
    expect(find(rs, ".rp-weapons li")[0].body).toMatch(/grid-template-columns:\s*28px 40px minmax\(0, 1fr\)/);
    expect(find(rs, ".rp-echo")[0].body).toMatch(/grid-template-columns:\s*40px minmax\(0, 1fr\)/);
    expect(find(rs, ".rp-farm")[0].body).toMatch(/grid-template-columns:\s*40px minmax\(0, 1fr\) auto/);
  });

  it("wraps tier chips onto as many lines as the width needs", () => {
    const b = find(rs, ".rp-tiers")[0].body;
    expect(b).toMatch(/display:\s*flex/);
    expect(b).toMatch(/flex-wrap:\s*wrap/);
  });
});
