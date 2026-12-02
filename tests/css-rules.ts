/* Stylesheets read as rules, for tests that pin CSS. Node can’t lay a page
   out, so these check the rules the browser checks proved right. */

import { readFileSync } from "node:fs";

export interface Rule {
  media: string;
  selectors: string[];
  body: string;
}

export function rules(file: string): Rule[] {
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
export function specificity(sel: string): [number, number, number] {
  const ids = (sel.match(/#[\w-]+/g) ?? []).length;
  const classes = (sel.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) ?? []).length;
  const elements = (sel.match(/(?:^|[\s>+~])[a-z][\w-]*/gi) ?? []).length;
  return [ids, classes, elements];
}
export const beats = (a: number[], b: number[]) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

export const DESK = "(min-width: 1024px)";

/** The rules naming `sel` exactly, inside a media query that includes `media`. */
export const find = (rs: Rule[], sel: string, media = "") => rs.filter((r) => r.selectors.includes(sel) && r.media.includes(media));
