import type { SearchItem } from "@/lib/search";
import { characters, toCharacterHubTile } from "@/lib/characters";
import { BUILD_NOW, events, outfits, type GameEvent } from "@/lib/data";
import { formatServerDate } from "@/lib/dates";
import { ECHO_SETS } from "@/lib/echo-sets";
import { elementColor } from "@/lib/elements";
import { GLOSSARY, termSlug } from "@/lib/glossary";
import { GUIDE_PAGES } from "@/lib/site-pages";
import { statusAt } from "@/lib/status";

/*
 * Everything the command palette can find, served as /search-index.json and
 * fetched on the palette's first open. Built at build time from the same data
 * the pages render, so every result links to something that exists. Nav pages
 * and the theme action stay in the palette itself (they're needed before
 * this file loads).
 */

const clip = (s: string, n = 90) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export function buildCharacterSearchItems(): SearchItem[] {
  return characters.map((c) => {
    const t = toCharacterHubTile(c);
    return {
      kind: "character",
      label: t.name,
      href: `/characters/${t.slug}`,
      hint: `${t.element} · ${t.weapon_type}`,
      keywords: `${t.role} ${t.rarity}-star${t.preRelease ? " upcoming" : ""}`,
      color: elementColor(t.element),
      image: t.portrait_url,
    };
  });
}

/** Signature weapons, linking to their Resonator's build. */
export function buildWeaponSearchItems(): SearchItem[] {
  const seen = new Set<string>();
  const out: SearchItem[] = [];
  for (const c of characters) {
    for (const w of c.build.ranked_weapons ?? []) {
      if (!w.signature || seen.has(w.name)) continue;
      seen.add(w.name);
      out.push({
        kind: "weapon",
        label: w.name,
        href: `/characters/${c.slug}#build`,
        hint: `${c.name}'s signature · ${c.profile.weapon_type}`,
        keywords: `${w.rarity}-star weapon`,
        color: elementColor(c.profile.element),
        image: w.icon,
      });
    }
  }
  return out;
}

/** Events that haven't ended at `now`: their own guide page if they have one,
 *  else their row on /events. Only quest events have a row there, so any
 *  other event without a page of its own is left out. */
export function buildEventSearchItems(list: GameEvent[] = events, now: number = BUILD_NOW): SearchItem[] {
  return list.flatMap((e): SearchItem[] => {
    const href = e.href ?? (e.quest ? `/events#${e.id}` : null);
    if (!href || statusAt(e, now) === "ended") return [];
    return [
      {
        kind: "event",
        label: e.name,
        href,
        hint: e.endsAt ? `Event · until ${formatServerDate(e.endsAt)}` : "Event · no end date",
        keywords: `${e.type} ${e.rewards}`,
      },
    ];
  });
}

export function buildEchoSetSearchItems(): SearchItem[] {
  return ECHO_SETS.map((s) => ({
    kind: "echo-set",
    label: s.name,
    href: `/echo-sets#set-${s.id}`,
    hint: `Echo set · ${s.role}`,
    keywords: `sonata ${s.pill} ${s.members.flatMap((m) => m.echoes.map((e) => e.name)).join(" ")}`,
    image: s.icon,
  }));
}

export function buildOutfitSearchItems(): SearchItem[] {
  const colorOf = new Map(characters.map((c) => [c.slug, elementColor(c.profile.element)]));
  return outfits.map((o) => ({
    kind: "outfit",
    label: o.name,
    href: `/outfits#${o.id}`,
    hint: o.character ? `${o.kind} · ${o.character}` : o.kind,
    keywords: `skin cosmetic ${o.version}`,
    color: o.characterSlug ? colorOf.get(o.characterSlug) : undefined,
  }));
}

export function buildGlossarySearchItems(): SearchItem[] {
  return GLOSSARY.flatMap((g) =>
    g.terms.map(([term, def]) => ({
      kind: "term" as const,
      label: term,
      href: `/glossary#term-${termSlug(term)}`,
      hint: clip(def),
      keywords: g.title,
    })),
  );
}

export function buildGuideSearchItems(): SearchItem[] {
  return GUIDE_PAGES.map((p) => ({ kind: "guide", label: p.label, href: p.href, hint: p.hint, keywords: p.keywords }));
}

export function buildSearchIndex(): SearchItem[] {
  return [
    ...buildCharacterSearchItems(),
    ...buildGuideSearchItems(),
    ...buildEventSearchItems(),
    ...buildWeaponSearchItems(),
    ...buildEchoSetSearchItems(),
    ...buildOutfitSearchItems(),
    ...buildGlossarySearchItems(),
  ];
}
