/* The guide template (spec, round 3 part 7): one layout for every event and
   endgame guide. The types say what a guide holds; the functions are the
   page's logic, kept free of the DOM so the tests can run them. Client-safe:
   nothing here reads the character or event data. */

import type { StripCard } from "@/lib/cards";
import { formatServerClock, formatServerWeekday, formatSpan } from "@/lib/dates";
import { LEAK_TAG_STRENGTH, type LeakTag } from "@/lib/leak-tags";
import { isHttpsUrl, isSafeSitePath } from "@/lib/url";

/** A big value and the one line that explains it. */
export interface GuideFact {
  value: string;
  text: string;
}

/** A row: a bold lead and its text. `tag` draws a pill, filled in the
 *  element's colour when `element` is set, outlined otherwise. */
export interface GuideRow {
  /** The row's own anchor, for pages that link to a single row. */
  id?: string;
  lead: string;
  text: string;
  tag?: string;
  element?: string;
  /** A small image beside the lead, from public/ (an echo's icon). */
  icon?: string;
}

/** One bar of a visual breakdown: a label, a value and the scale it is
 *  read against ("5 of 5 beacons"). `text` runs under the bar. */
export interface BarRow {
  label: string;
  value: number;
  max: number;
  unit?: string;
  text?: string;
}

/** A reward line: "4,800 points" on the left, Astrite first on the right. */
export interface RewardRow {
  value: string;
  unit: string;
  astrite: number;
  rest: string;
}

/** A reward table. Its heading shows the Astrite total unless `sub` says
 *  something else ("Wiped Dec 22"). */
export interface RewardGroup {
  head: string;
  sub?: string;
  rows: RewardRow[];
}

/** A team: three character slugs, drawn as face tiles. */
export interface TeamRow {
  name?: string;
  tag?: string;
  why?: string;
  faces: string[];
}

export interface TeamGroup {
  head?: string;
  rows: TeamRow[];
}

/** One slot of an echo loadout: its cost and the main stat to roll on it,
 *  with the fallback drawn as "or <alt>". */
export interface SetSlot {
  cost: 1 | 3 | 4;
  stat: string;
  alt?: string;
}

/** A set's recommended loadout: five slots in order, the main slot first,
 *  costing 12 between them. `label` names who it's for when a set carries
 *  more than one build. */
export interface SetBuild {
  label?: string;
  /** The echo for the main slot, and its icon. */
  main: string;
  mainIcon?: string;
  slots: SetSlot[];
  subs: string;
  /** The Energy Regen or Crit target, when there is one. */
  aim?: string;
  note?: string;
}

/** A set's member echoes for one cost ("4-cost"), with their icons. */
export interface SetMembers {
  cost: string;
  echoes: { name: string; icon?: string }[];
}

/** An Echo set: its icon and name, what it does, and who wears it. The card
 *  renders at #set-<id>. `builds` draw as slot strips, `members` as icon
 *  rows; `details` are extra label and text rows. */
export interface SetCard {
  id: string;
  name: string;
  icon: string;
  role: string;
  twoPc: string;
  fivePc: string;
  faces: string[];
  text: string;
  builds?: SetBuild[];
  members?: SetMembers[];
  details?: { label: string; text: string }[];
}

/** The loadout as players write it, main slot first: "4-3-3-1-1". */
export function buildLayout(b: SetBuild): string {
  return b.slots.map((x) => x.cost).join("-");
}

/** The cost cap on a loadout's five echoes. */
const BUILD_COST = 12;

/** An image on a claim, from public/. A spoiler sits under a cover until
 *  it's tapped; `credit` runs under it. */
export interface ClaimMedia {
  src: string;
  alt: string;
  width: number;
  height: number;
  spoiler: boolean;
  credit?: string;
}

/** A leak or rumor: its bold lead, the rest, and News' evidence tag.
 *  `when` is the version it points at ("4.1 Phase 1?"), drawn as a pill. */
export interface GuideClaim {
  lead: string;
  text: string;
  tag: LeakTag;
  when?: string;
  media?: ClaimMedia;
}

/** What joins a claim's bold lead to its text: a space, or nothing when the
 *  text opens on punctuation (the lead is a fragment of the sentence). */
export function claimSep(text: string): string {
  return !text || /^[,.;:)]/.test(text) ? "" : " ";
}

/** One view of a switch section: its label on the control, and its rows. */
export interface SwitchOption {
  id: string;
  label: string;
  /** One line under the control: who this view is for. */
  sub?: string;
  rows: GuideRow[];
}

interface SectionBase {
  /** The heading's id and the chip's #link: lowercase, digits, dashes. */
  id: string;
  /** Ids this section had on the guide's old page, so links shared before
   *  the new layout still land on its heading. */
  aliases?: string[];
  chip: string;
  title: string;
  /** Grey text under the heading. May hold [label](href) links, as may
   *  `note`, a row's `text`, a team's `why` and a reward's `rest`. */
  intro?: string;
  /** The ruled-off note after the rows. */
  note?: string;
}

export type GuideSection =
  | (SectionBase & { kind: "rows"; rows: GuideRow[] })
  | (SectionBase & { kind: "list"; rows: GuideRow[] })
  | (SectionBase & { kind: "rewards"; groups: RewardGroup[] })
  | (SectionBase & { kind: "bars"; rows: BarRow[] })
  | (SectionBase & { kind: "teams"; groups: TeamGroup[] })
  | (SectionBase & { kind: "sets"; sets: SetCard[] })
  | (SectionBase & { kind: "switch"; options: SwitchOption[] })
  | (SectionBase & { kind: "claims"; claims: GuideClaim[] })
  | (SectionBase & { kind: "cards"; cards: StripCard[] });

/** A guide to a quest-log event carries its tick and countdown. The tick is
 *  the event's own, shared with Home and Events. */
export interface GuideQuest {
  id: string;
  period: "phase" | "event";
}

export interface Guide {
  title: string;
  sub: string;
  quest?: GuideQuest;
  facts: GuideFact[];
  sections: GuideSection[];
  sources: string;
}

/* ---------- the header's ruled row ---------- */

export interface GuideTiming {
  state: "soon" | "live" | "ended";
  /** "Ends Tue Dec 22, 03:59", "Opens Thu Nov 19, 04:00", "Ended Tue Dec 22". */
  when: string;
  /** "21d 6h left", "in 1d", "Closed". Never "0m": the last minute reads "1m". */
  left: string;
}

const stamp = (iso: string) => `${formatServerWeekday(iso)}, ${formatServerClock(iso)}`;

export function guideTiming(startsAt: string, endsAt: string, now: number): GuideTiming {
  const start = Date.parse(startsAt);
  const end = Date.parse(endsAt);
  if (now < start) return { state: "soon", when: `Opens ${stamp(startsAt)}`, left: `in ${formatSpan(start - now)}` };
  if (now < end) return { state: "live", when: `Ends ${stamp(endsAt)}`, left: `${formatSpan(end - now)} left` };
  return { state: "ended", when: `Ended ${formatServerWeekday(endsAt)}`, left: "Closed" };
}

/* ---------- the chips' scroll spy ---------- */

/**
 * Which chip to light: the last section whose heading has reached `line`
 * (pixels from the top of the window), the first while none has, and the
 * last once the page is scrolled to its bottom, so a short last section
 * still gets its turn. `tops` are the headings' tops in window pixels.
 */
export function spyIndex({
  tops,
  line,
  scrollY,
  viewH,
  docH,
}: {
  tops: readonly number[];
  line: number;
  scrollY: number;
  viewH: number;
  docH: number;
}): number {
  if (tops.length === 0) return 0;
  if (scrollY > 0 && scrollY + viewH >= docH - 4) return tops.length - 1;
  let at = 0;
  tops.forEach((top, i) => {
    if (top <= line) at = i;
  });
  return at;
}

/**
 * Where the chip row scrolls to put the lit chip 16px from its left edge.
 * Measured from window positions (`rowLeft`, `chipLeft`), so it doesn't
 * depend on where the centred row sits on a wide window.
 */
export function chipScrollLeft({
  scrollLeft,
  rowLeft,
  chipLeft,
}: {
  scrollLeft: number;
  rowLeft: number;
  chipLeft: number;
}): number {
  return Math.max(0, scrollLeft + chipLeft - rowLeft - 16);
}

/* ---------- chips ---------- */

/**
 * The chips and the index: consecutive sections with the same chip share one
 * group, named by its first section's id. A guide whose chips all differ gets
 * one group per section, as before groups existed.
 */
export function chipGroups(sections: readonly { id: string; chip: string }[]): { id: string; chip: string; ids: string[] }[] {
  const out: { id: string; chip: string; ids: string[] }[] = [];
  for (const s of sections) {
    const last = out[out.length - 1];
    if (last && last.chip === s.chip) last.ids.push(s.id);
    else out.push({ id: s.id, chip: s.chip, ids: [s.id] });
  }
  return out;
}

/* ---------- reward tables ---------- */

export const groupAstrite = (g: RewardGroup): number => g.rows.reduce((n, r) => n + r.astrite, 0);

/** The heading's right side: its own `sub`, else "150 Astrite", else nothing. */
export function groupSub(g: RewardGroup): string {
  if (g.sub !== undefined) return g.sub;
  const total = groupAstrite(g);
  return total > 0 ? `${total.toLocaleString("en-US")} Astrite` : "";
}

/* ---------- links in the copy ---------- */

export type RichPart = { text: string } | { text: string; href: string; external: boolean };

// [label](href), where the href may hold one level of brackets.
const LINK = /\[([^\]\n]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g;

/** Splits "See [Teams](/teams)." into text and links. Only site paths and
 *  https links become links; anything else keeps its label as plain text. */
export function splitLinks(text: string): RichPart[] {
  const out: RichPart[] = [];
  const push = (t: string) => {
    if (!t) return;
    const last = out[out.length - 1];
    if (last && !("href" in last)) last.text += t;
    else out.push({ text: t });
  };
  let i = 0;
  for (const m of text.matchAll(LINK)) {
    push(text.slice(i, m.index));
    const [whole, label, href] = m;
    const site = isSafeSitePath(href);
    if (site || isHttpsUrl(href)) out.push({ text: label, href, external: !site });
    else push(label);
    i = m.index + whole.length;
  }
  push(text.slice(i));
  return out;
}

/* ---------- checking a guide ---------- */

/** Every face slug the guide's teams and sets use, once each, in page order. */
export function guideFaceSlugs(g: Guide): string[] {
  const out = new Set<string>();
  for (const s of g.sections) {
    if (s.kind === "teams") for (const group of s.groups) for (const row of group.rows) row.faces.forEach((f) => out.add(f));
    if (s.kind === "sets") for (const card of s.sets) card.faces.forEach((f) => out.add(f));
  }
  return [...out];
}

function strings(v: unknown, out: string[] = []): string[] {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CHIP_MAX = 14;

/** The footer's id: "sources" (the old pages' link to their sources), unless
 *  a section already owns that id. */
export function footerId(g: Guide): string | undefined {
  return g.sections.some((s) => s.id === "sources" || s.aliases?.includes("sources")) ? undefined : "sources";
}

/**
 * What's wrong with a guide, as sentences; empty when it's sound. `known`
 * holds the character slugs, the quest event ids and the site's routes.
 */
export function checkGuide(
  g: Guide,
  known: {
    faces: ReadonlySet<string>;
    quests: ReadonlySet<string>;
    routes: ReadonlySet<string>;
    /** Whether public/ holds a file; images go unchecked without it. */
    files?: (src: string) => boolean;
    /** Whether a site link's #anchor names something its page draws;
     *  anchors go unchecked without it. */
    lands?: (href: string) => boolean;
  },
): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const s of g.sections) {
    for (const id of [s.id, ...(s.aliases ?? [])]) {
      if (ids.has(id)) errors.push(`two sections use the id ${id}`);
      ids.add(id);
      if (!ID.test(id)) errors.push(`section id "${id}" must be lowercase letters, digits and dashes`);
    }
    if (s.chip.length > CHIP_MAX) errors.push(`chip "${s.chip}" is over ${CHIP_MAX} characters`);
    if (s.kind === "bars") {
      for (const r of s.rows) {
        if (!r.label.trim()) errors.push(`a bar in ${s.title} has no label`);
        if (r.max <= 0) errors.push(`the bar "${r.label}" has a max of ${r.max}; it needs a positive scale`);
        if (r.value < 0 || r.value > r.max) errors.push(`the bar "${r.label}" reads ${r.value} of ${r.max}`);
      }
    }
    if (s.kind === "switch") {
      const n = s.options.length;
      if (n < 2 || n > 4) errors.push(`the switch in ${s.title} has ${n} option${n === 1 ? "" : "s"}; it needs 2 to 4`);
      const seen = new Set<string>();
      for (const o of s.options) {
        if (seen.has(o.id)) errors.push(`two options in ${s.title} use the id ${o.id}`);
        seen.add(o.id);
      }
    }
    const image = (src: string) => {
      if (known.files && !known.files(src)) errors.push(`no file in public/ for ${src}`);
    };
    if (s.kind === "claims") {
      for (const c of s.claims) {
        if (!c.lead.trim()) errors.push(`a claim in ${s.title} has no lead`);
        if (!(c.tag in LEAK_TAG_STRENGTH)) errors.push(`the claim "${c.lead}" has the tag "${c.tag}", not a leak tag`);
        if (c.media) image(c.media.src);
      }
    }
    if (s.kind === "cards") for (const c of s.cards) if (c.art) image(c.art);
    if (s.kind === "sets") {
      for (const card of s.sets) {
        if (card.faces.length === 0) errors.push(`the set ${card.name} has no faces`);
        for (const b of card.builds ?? []) {
          if (b.slots.length !== 5) errors.push(`a build for ${card.name} has ${b.slots.length} slots; it needs 5`);
          const cost = b.slots.reduce((n, x) => n + x.cost, 0);
          if (cost !== BUILD_COST) errors.push(`a build for ${card.name} costs ${cost}; the cap is ${BUILD_COST}`);
        }
        for (const f of card.faces) if (!known.faces.has(f)) errors.push(`no character for the face ${f}`);
      }
    }
    if (s.kind !== "teams") continue;
    for (const group of s.groups) {
      for (const row of group.rows) {
        if (row.faces.length !== 3) errors.push(`a team in ${s.title} has ${row.faces.length} faces, not 3`);
        for (const f of row.faces) if (!known.faces.has(f)) errors.push(`no character for the face ${f}`);
      }
    }
  }
  if (g.facts.length !== 4) errors.push(`a guide has 4 facts, this one has ${g.facts.length}`);
  for (const [whole] of g.sub.matchAll(LINK)) errors.push(`the sub prints plain text, so it can't hold the link ${whole}`);
  if (g.quest && !known.quests.has(g.quest.id)) errors.push(`${g.quest.id} is not a quest event`);
  for (const str of strings(g)) {
    if (str.includes("—")) errors.push(`an em dash in "${str}"`);
    if (str.includes("·")) errors.push(`a middle dot in "${str}"`);
    if (str.includes("→")) errors.push(`an arrow in "${str}"`);
    // splitLinks shows any other link as plain text, so a typo would pass quietly.
    for (const [whole, , href] of str.matchAll(LINK)) {
      const site = isSafeSitePath(href);
      if (!site && !isHttpsUrl(href)) errors.push(`a link that won't work: ${whole}`);
    }
    for (const part of splitLinks(str)) {
      if (!("href" in part) || part.external) continue;
      if (!known.routes.has(part.href.split(/[?#]/)[0])) errors.push(`a link points at a page that doesn't exist: ${part.href}`);
      else if (known.lands && part.href.includes("#") && !known.lands(part.href)) errors.push(`a link points at a spot that doesn't exist: ${part.href}`);
    }
  }
  return errors;
}
