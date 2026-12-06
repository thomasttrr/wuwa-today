/* The phase rail left Banners for components/shell/TabRail.tsx (plan 8,
   Task 2). Its rules moved to select.css renamed, declarations unchanged,
   so Banners looks the same and Version gets the same rail. */
import { describe, expect, it } from "vitest";
import { find, rules } from "./css-rules";

const NARROW = "(max-width: 359px)";
const CALM = "prefers-reduced-motion";

/* [old selector, new selector, media, body] as banners-select.css had them at e5b7c8d. */
const BEFORE: [string, string, string, string][] = [
  [".bn-bars", ".rail-bars", "", "display: flex; gap: 6px; margin-top: 22px;"],
  [
    ".bn-bars > span",
    ".rail-bars > span",
    "",
    "position: relative; flex: 1 1 0; height: 10px; border: 2px solid var(--ink); border-radius: 999px; overflow: hidden;",
  ],
  [".bn-bars i", ".rail-bars i", "", "position: absolute; inset: 0; background: var(--ink); transform-origin: left center; transition: transform 520ms cubic-bezier(.3, .7, .3, 1);"],
  [".bn-tabs", ".rail-tabs", "", "display: flex; gap: 6px; margin-top: 8px;"],
  [
    ".bn .bn-tab",
    ".rail .rail-tab",
    "",
    "flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding: 10px 10px 11px; " +
      "border: 2.5px solid var(--ink); border-radius: 16px; background: var(--paper); color: var(--ink); text-align: left; cursor: pointer; " +
      "transition: background-color 200ms ease, color 200ms ease, scale 120ms ease;",
  ],
  ['.bn .bn-tab[aria-selected="true"]', '.rail .rail-tab[aria-selected="true"]', "", "background: var(--ink); color: var(--paper);"],
  [".bn-tab:active", ".rail-tab:active", "", "scale: 0.94;"],
  [".bn-tab > span", ".rail-tab > span", "", "max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"],
  [".bn-tab-top", ".rail-top", "", "font-weight: 900;"],
  [".bn-tab-left", ".rail-left", "", "font-weight: 700;"],
  [".bn-tab-name", ".rail-name", "", "font-family: var(--font-display); font-size: 19px; line-height: 1;"],
  [".bn .bn-tab", ".rail .rail-tab", NARROW, "padding: 8px 7px 9px;"],
  [".bn-tab-name", ".rail-name", NARROW, "font-size: 15px;"],
];
/* The shared .bn-tab-top, .bn-tab-left rule, with both selectors. */
const PAIRED: [string, string][] = [
  ["", "font-size: 12px; line-height: 1.2;"],
  [NARROW, "font-size: 11px;"],
];

const norm = (s: string) => s.replace(/\s+/g, " ").trim();

describe("the shared tab rail", () => {
  const css = rules("app/select.css");

  it.each(BEFORE)("%s moved to %s unchanged", (_old, sel, media, body) => {
    const hit = find(css, sel, media).filter((r) => (media ? true : r.media === ""));
    expect(hit.map((r) => norm(r.body))).toContain(norm(body));
  });

  it.each(PAIRED)("the top and left lines share their sizes (%s)", (media, body) => {
    const hit = css.filter((r) => r.selectors.includes(".rail-top") && r.selectors.includes(".rail-left") && (media ? r.media.includes(media) : r.media === ""));
    expect(hit.map((r) => norm(r.body))).toContain(norm(body));
  });

  it("turns the rail's transitions off for reduced motion", () => {
    const calm = css.filter((r) => r.media.includes(CALM)).flatMap((r) => r.selectors);
    expect(calm).toEqual(expect.arrayContaining([".rail .rail-tab", ".rail-bars i"]));
  });

  it("leaves no rail rules behind in the Banners sheet", () => {
    const bn = rules("app/banners/banners-select.css").flatMap((r) => r.selectors);
    expect(bn.filter((s) => /\.bn-tab\b|\.bn-tab-|\.bn-bars|\.bn-tabs/.test(s))).toEqual([]);
  });

  it("styles unselected past and upcoming tabs distinctly from live tabs", () => {
    const past = find(css, '.rail .rail-tab[data-state="past"][aria-selected="false"]');
    const soon = find(css, '.rail .rail-tab[data-state="soon"][aria-selected="false"]');
    expect(past.map((r) => r.body).join(" ")).toMatch(/background:\s*transparent/);
    expect(soon.map((r) => r.body).join(" ")).toMatch(/border-style:\s*dashed/);
  });
});
