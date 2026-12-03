/* The Resonator page's words: the build at a glance, the name's size, and the
   banner line. Client-safe: the page re-reads the banner line by the clock,
   so nothing here may pull in the data files. */

import type { CharacterRecordLoose } from "./characters";
import { bannerState, type PhaseWindow } from "./characters-page";
import { formatServerClock, formatServerWeekday } from "./dates";
import { livePhaseIndex } from "./hero";

/** The site's copy rules: no em dashes, arrows or middle dots. */
export function plain(s: string): string {
  // A placeholder made only of dashes ("farm": "—") means none: it reads as nothing.
  if (/^[\s—–·→-]*$/.test(s)) return "";
  return s
    .replace(/\s*—\s*/g, ", ")
    .replace(/\s*→\s*/g, " to ")
    .replace(/\s*·\s*/g, ", ")
    .replace(/ {2,}/g, " ")
    .replace(/,(\s*,)+/g, ",");
}

const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/** "3-pc + 2-pc" reads "3-piece + 2-piece". */
export const fullPieces = (pieces: string) => pieces.replace(/(\d)-pc\b/g, "$1-piece");

/** "LF / MF / HF / FF Howler Core" with "4 / 12 / 12 / 4": the material and
 *  one amount per tier. Tiers named by code or number keep the plain name
 *  ("Howler Core", "Waveworn Residue"); tiers named by word take the top
 *  tier's ("Melodic String", "Cadence Blossom"). Null for a single material. */
export function materialTiers(name: string, qty: string): { name: string; tiers: { label: string; qty: string }[] } | null {
  const parts = name.split(" / ").map((s) => s.trim());
  const qtys = qty.split(" / ").map((s) => s.trim());
  if (parts.length < 2 || parts.length !== qtys.length) return null;
  const first = parts[0].split(/\s+/);
  const last = parts[parts.length - 1].split(/\s+/);
  let base: string, labels: string[], top: string;
  if (last.length > 1) {
    // "LF / MF / HF / FF Howler Core": the tiers come first.
    base = last.slice(1).join(" ");
    labels = [...parts.slice(0, -1), last[0]];
    top = parts[parts.length - 1];
  } else if (first.length > 1) {
    // "Waveworn Residue 210 / 226 / 235 / 239": the tiers come after.
    base = first.slice(0, -1).join(" ");
    labels = [first[first.length - 1], ...parts.slice(1)];
    top = `${base} ${last[0]}`;
  } else {
    return null;
  }
  const coded = labels.every((l) => /^([A-Z]{2}|\d+)$/.test(l));
  return { name: coded ? base : top, tiers: labels.map((label, i) => ({ label, qty: qtys[i] })) };
}

const SMALL = new Set(["of", "the", "and", "a", "an", "in", "to"]);

/** A tile's stand-in when there's no icon: "Bloom of Hearkening" is "BH". */
export const iconInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => w && !SMALL.has(w.toLowerCase()))
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");

/** "a", "a and b", "a, b and c". */
export function andList(items: readonly string[]): string {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** The skill to level first, when the fast path names one. */
export function levelFirst(fastPath: string): string | null {
  const level = /Level (?:her |his |their )?(.+?) first\./.exec(fastPath);
  if (level) return cap(level[1]);
  const priority = /Skill priority: (.+?)\./.exec(fastPath);
  return priority ? cap(priority[1]) : null;
}

/** "150% (plus 1800+ ATK)" reads 150%, with "Plus 1800+ ATK" under it. It
 *  takes the data's own words: an em dash is a cut, not a comma, here. */
export function erGlance(er: string): { v: string; sub: string } {
  const cuts = [" (", "; ", ". ", " — "].map((c) => [c, er.indexOf(c)] as const).filter(([, i]) => i >= 0);
  if (!cuts.length) return { v: cap(er.replace(/\.$/, "")), sub: "" };
  const [cut, at] = cuts.reduce((a, b) => (b[1] < a[1] ? b : a));
  let sub = er.slice(at + cut.length);
  if (cut === " (") {
    const close = sub.indexOf(")");
    sub = close < 0 ? sub : sub.slice(0, close) + sub.slice(close + 1);
  }
  return { v: cap(er.slice(0, at).trim().replace(/\.$/, "")), sub: cap(sub.trim()) };
}

export interface GlanceLine {
  k: string;
  v: string;
  sub: string;
}

/** The four lines under the art: weapon, Echoes, main stats, then the skill
 *  to level first or, when the guides name none, the Energy Regen target. */
export function glance(build: CharacterRecordLoose["build"]): GlanceLine[] {
  const [w1, w2] = build.ranked_weapons;
  if (!w1) return [];
  const lines: GlanceLine[] = [
    { k: "Weapon", v: w1.name, sub: [w1.signature ? "Signature" : "", w2 ? `or ${w2.name}` : ""].filter(Boolean).join(", ") },
  ];
  const set = build.echo_sets.find((e) => e.usage !== "placeholder");
  if (set) {
    lines.push({ k: "Echoes", v: set.name, sub: cap([fullPieces(set.pieces), build.cost_layout ? `${build.cost_layout} costs` : ""].filter(Boolean).join(", ")) });
  }
  if (build.stat_priorities.length) {
    // A build may list each 3-cost on its own row: name each stat and piece once.
    const once = (xs: string[]) => [...new Set(xs)];
    lines.push({
      k: "Main stats",
      v: once(build.stat_priorities.map((s) => s.main_stat)).join(", "),
      sub: `For the ${andList(once(build.stat_priorities.map((s) => s.piece)))} Echoes`,
    });
  }
  const first = levelFirst(build.fast_path);
  if (first) lines.push({ k: "Level first", v: first, sub: "" });
  else if (build.energy_regen_target) lines.push({ k: "Energy Regen", ...erGlance(build.energy_regen_target) });
  return lines.map((l) => ({ k: l.k, v: plain(l.v), sub: plain(l.sub) }));
}

/** The name's size: as big as fits a 330px line on phones, capped. */
export function headSize(name: string): { phone: number; desk: number } {
  const longest = name.split(" ").reduce((m, w) => Math.max(m, w.length), 0);
  const phone = Math.min(60, Math.floor(330 / (Math.max(longest, 1) * 0.84)));
  return { phone, desk: Math.min(76, Math.round(phone * 1.3)) };
}

/** "Premium: Hsin + Suoming + Lily" is the Premium team. */
export function teamName(name: string): string {
  const i = name.indexOf(":");
  return i > 0 ? name.slice(0, i).trim() : name;
}

export interface PullInfo {
  name: string;
  rarity: number;
  /** This Resonator's runs on the live and next phases. */
  runs: PhaseWindow[];
  phases: PhaseWindow[];
  last: { phase: number; label: string; pickOne?: string } | null;
  pickOne: { startsAt: string; endsAt: string; pool: string[] } | null;
  /** Set only while the 4.0 leak stands in for 4.0's banners. */
  leak: { phase: string; isNew: boolean } | null;
}

const at = (iso: string) => `${formatServerWeekday(iso)}, ${formatServerClock(iso)}`;

/** One line on where this Resonator stands with the banners. */
export function bannerLine(p: PullInfo, now: number): string {
  const run = p.runs.find((r) => now < Date.parse(r.endsAt));
  if (run) {
    return now >= Date.parse(run.startsAt) ? `On the banner now, until ${at(run.endsAt)}.` : `On the banner from ${at(run.startsAt)}.`;
  }
  if (p.leak?.isNew) return `New in ${p.leak.phase}, going by a repeated leak. Kuro hasn’t announced the order.`;
  if (p.leak) return `A rerun is leaked for ${p.leak.phase}.${p.last ? ` Last ran in ${p.last.label}.` : ""}`;
  if (p.pickOne && now >= Date.parse(p.pickOne.startsAt) && now < Date.parse(p.pickOne.endsAt)) {
    return `On the pick-one banner now, with ${andList(p.pickOne.pool)} to choose from.`;
  }
  if (p.last) {
    const current = p.phases.length ? p.phases[livePhaseIndex(p.phases, now)].number : null;
    const gap = current === null ? 0 : current - p.last.phase;
    const where = p.last.pickOne ? `on the ${p.last.pickOne} pick-one banner` : `in ${p.last.label}`;
    return `Last ran ${where}${gap > 0 ? `, ${gap} phase${gap === 1 ? "" : "s"} ago` : ""}.`;
  }
  if (p.rarity === 4) return "A 4★, so a rate-up on some phases and a random drop on the rest.";
  return "";
}

/** The badge on the art, by the clock. */
export function pullBadge(p: PullInfo, now: number): string | null {
  const state = bannerState(p.runs, p.phases, now);
  return state ? `On the banner ${state}` : null;
}

/** The page's sections in order: the chip's word, the heading, and the ids
 *  the old page used, so links shared before still land on the heading. */
export const RP_SECTIONS: { id: string; chip: string; title: string; aliases: string[] }[] = [
  { id: "build", chip: "Build", title: "Build", aliases: ["plain-words"] },
  { id: "teams", chip: "Teams", title: "Best teams", aliases: [] },
  { id: "chain", chip: "Chain", title: "Sequences", aliases: ["resonance-chain"] },
  { id: "farming", chip: "Farming", title: "Farming", aliases: [] },
  { id: "pull", chip: "Pull", title: "Should you pull?", aliases: ["pull-verdict"] },
];
