import type { Guide } from "@/lib/guide";
import { GLOSSARY, termSlug } from "@/lib/glossary";

/* The Glossary's content, drawn by components/guide/GuidePage. One section
   per group in lib/glossary.ts, its chip the group's title; every term a row
   at #term-<slug>, the anchor the search palette links to. */

const total = GLOSSARY.reduce((n, g) => n + g.terms.length, 0);

export const guide: Guide = {
  title: "Glossary",
  sub: "Every build word on this site, explained the way you would explain it to someone who has never played.",
  facts: [
    { value: String(total), text: "build words, each in plain words." },
    { value: "DPS", text: "the one who stays in and does the damage." },
    { value: "Crit", text: "extra-strong hits: how often, and how hard." },
    { value: "5-pc", text: "five matching Echoes for a set's full bonus." },
  ],
  sections: GLOSSARY.map((g, i) => ({
    id: termSlug(g.title),
    // The old page's one section; links to it land on the first group.
    ...(i === 0 ? { aliases: ["glossary"] } : {}),
    chip: g.title,
    title: g.title,
    kind: "rows" as const,
    rows: g.terms.map(([term, def]) => ({ id: `term-${termSlug(term)}`, lead: term, text: def })),
  })),
  sources: "Written for this site. Each term links from the [Resonator pages](/characters) and the search.",
};
