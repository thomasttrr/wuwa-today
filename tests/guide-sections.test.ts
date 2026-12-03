import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { guide } from "@/app/echo-sets/guide";
import { guide as leaks } from "@/app/leaks/guide";
import GuideSections from "@/components/guide/GuideSections";

/* The guide template's sections as markup: here, the Echo sets cards. */

const html = renderToStaticMarkup(createElement(GuideSections, { sections: guide.sections, faces: {} }));
const card = (id: string, next: string) => html.split(`id="set-${id}"`)[1].split(`id="set-${next}"`)[0];
const count = (s: string, needle: string) => s.split(needle).length - 1;

describe("a set card", () => {
  it("draws its build as five slots, the main slot first and marked", () => {
    const c = card("sworn-vigil", "electric-reflection");
    expect(count(c, '<li class="gd-slot')).toBe(5);
    expect(c).toContain('class="gd-slot is-main"');
    expect(c.indexOf("is-main")).toBeLessThan(c.indexOf('class="gd-slot"'));
    expect(c).toContain("4-3-3-1-1");
    expect(c).toContain("Crit DMG");
    expect(c).toContain("or Crit Rate");
  });

  it("draws one strip per build when a set has two", () => {
    const c = card("feathered-trace", "quiet-snowfall");
    expect(count(c, 'class="gd-slots"')).toBe(2);
    expect(c).toContain("Xuanling, damage");
    expect(c).toContain("Suisui, buffer");
  });

  it("draws its member echoes with their icons", () => {
    const c = card("sworn-vigil", "electric-reflection");
    expect(c).toContain('src="/images/echoes/formrender.webp"');
    expect(c).toContain('src="/images/echoes/kernel-puppet-joy.webp"');
    expect(c).toContain("Member echoes");
  });
});

const leaksHtml = renderToStaticMarkup(createElement(GuideSections, { sections: leaks.sections, faces: {} }));
const between = (a: string, b: string) => leaksHtml.split(`id="${a}"`)[1].split(`id="${b}"`)[0];

describe("a claims section", () => {
  it("draws each claim with News' evidence chip and its strength bars", () => {
    const anna = between("anna", "lucille");
    expect(count(anna, 'class="ev-tag')).toBe(11);
    expect(count(anna, 'class="ev-bars"')).toBe(11);
  });

  it("covers the one spoiler image with a solid button until it is tapped", () => {
    expect(count(leaksHtml, 'class="gd-spoiler-cover"')).toBe(1);
    expect(leaksHtml).toContain("Spoiler, tap to show");
    expect(between("cast-claims", "sources")).toContain('src="/images/leaks/vfx-skins-fanart.webp"');
  });

  it("draws the wider cast as a card strip", () => {
    expect(count(between("wider-cast", "cast-claims"), 'class="card"')).toBe(8);
  });
});

describe("a row with an icon", () => {
  it("draws the icon beside the lead", () => {
    const rows = html.split('id="new-echoes"')[1];
    expect(rows).toContain('src="/images/echoes/soulfrayer.webp"');
  });
});
