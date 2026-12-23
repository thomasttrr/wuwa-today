/* Everything a Resonator page shows, read from the data at build time:
   the build, teams, Resonance Chain stops, farming, the pull verdict and the
   banner facts the page re-reads by the clock. Server-side. */

import { leakNext } from "./banners-page";
import { castRuns, knownRuns, RERUN_DATA } from "./banner-runs";
import { characterSlugs, getCharacter, getCharacterByName } from "./characters";
import { shortName, tierId, type PhaseWindow } from "./characters-page";
import { banners, BUILD_NOW, nextVersion, nextVersionPending, selectors } from "./data";
import { echoGuideHref } from "./echo-guide";
import { elementColor } from "./elements";
import { facesFor, type Face } from "./faces";
import { echoSetIcons, materialIcon, weaponIcon } from "./game-icons";
import type { LiveRig } from "./live-art";
import { fullRender } from "./renders";
import { andList, fullPieces, glance, headSize, materialTiers, plain, teamName, type GlanceLine, type PullInfo } from "./resonator-page";
import { lastRuns, phaseLabel } from "./reruns";
import { liveFor } from "./rigs";
import { buildTierModel } from "./tiers";
import { V4_PHASES } from "./v4-banners";

export interface ResonatorProps {
  slug: string;
  name: string;
  element: string;
  color: string;
  meta: string;
  tier: { text: string; href: string };
  /** The full render; `live` is its animated art (lib/rigs.ts), when the character has one. */
  art: { src: string; srcSet: string; w: number; h: number; fx: number; live: LiveRig | null } | null;
  face: string;
  size: { phone: number; desk: number };
  /** Set when there is no build yet: the page shows this instead of a build. */
  thin: string | null;
  /** Their banner has started, so empty sections say advice is still to come, not "until launch". */
  released: boolean;
  glance: GlanceLine[];
  weapons: { name: string; rarity: number; signature: boolean; note: string; icon: string | null }[];
  /** One icon per set the row names (two for a 2+3 split). */
  echoes: { name: string; pieces: string; line: string; href: string | null; icons: { name: string; src: string }[] }[];
  echoNote: string | null;
  /** "4-3-3-1-1". */
  layout: string | null;
  mains: { piece: string; stat: string }[];
  subs: string[];
  er: string | null;
  teams: { name: string; faces: string[] }[];
  faces: Record<string, Face>;
  chain: { note: string; stops: { stop: string; tag: string; why: string }[] } | null;
  /** A tiered material carries one amount per tier; its own `qty` is then the raw "4 / 12 / 12 / 4". */
  farming: {
    head: string;
    sub: string;
    items: { name: string; qty: string; where: string; icon: string | null; tiers: { label: string; qty: string }[] | null }[];
  }[];
  pull: { label: string; text: string; info: PullInfo };
  /** RichText: the data's version and one link per source site. */
  sources: string;
  buildNow: number;
}

const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const sentence = (s: string) => `${s.trim().replace(/\.+$/, "")}.`;

/** What every page shares, worked out once per build. */
let shared:
  | {
      cast: ReturnType<typeof castRuns>;
      last: Map<string, { phase: number; pickOne?: string }>;
      tiers: Map<string, string>;
      sharedArt: Set<string>;
      leaking: boolean;
    }
  | undefined;

function common() {
  if (shared) return shared;
  const last = new Map<string, { phase: number; pickOne?: string }>();
  for (const [name, run] of lastRuns(RERUN_DATA, knownRuns())) {
    const rec = getCharacterByName(name);
    if (rec) last.set(rec.slug, run);
  }
  const tiers = new Map<string, string>();
  for (const c of buildTierModel().chars) if (c.ours) tiers.set(c.slug, c.ours.tier);
  // A render whose largest file belongs to several Resonators is a group
  // shot, not this one's art. The four Rovers are the exception: their
  // pages are one Resonator in four elements, and the pair art is that
  // Resonator (both Rovers, as in the game's own icon), so it runs as
  // their page art like any solo render (Tom, 2026-12-06).
  const owners = new Map<string, string[]>();
  for (const slug of characterSlugs()) {
    const r = fullRender(slug);
    if (!r) continue;
    const big = r.srcSet.split(", ").at(-1)!.split(" ")[0];
    owners.set(big, [...(owners.get(big) ?? []), slug]);
  }
  const sharedArt = new Set(
    [...owners.values()]
      .filter((s) => s.length > 1 && !s.every((slug) => slug.endsWith("-rover")))
      .flat(),
  );
  shared = { cast: castRuns(), last, tiers, sharedArt, leaking: leakNext(nextVersion, nextVersionPending) !== null };
  return shared;
}

function pullInfo(slug: string, name: string, rarity: number): PullInfo {
  const { cast, last, leaking } = common();
  const ran = last.get(slug);
  const isMe = (n: string) => getCharacterByName(n)?.slug === slug;
  const pick = selectors
    .filter((s) => s.kind === "resonator" && s.pool.some((p) => isMe(p.name)))
    .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt))[0];
  let leak: PullInfo["leak"] = null;
  if (leaking) {
    for (const p of V4_PHASES) {
      const five = p.five.find((c) => isMe(c.name));
      if (five) leak = { phase: p.short, isNew: five.isNew };
    }
  }
  return {
    name,
    rarity,
    runs: cast.runs[slug] ?? ([] as PhaseWindow[]),
    phases: cast.phases,
    last: ran ? { phase: ran.phase, label: phaseLabel(ran.phase, RERUN_DATA.versions), ...(ran.pickOne ? { pickOne: ran.pickOne } : {}) } : null,
    pickOne: pick ? { startsAt: pick.startsAt, endsAt: pick.endsAt, pool: pick.pool.map((p) => p.name) } : null,
    leak,
  };
}

/** One link per source site, labelled by its host. */
function sourcesLine(version: string, refs: readonly { file: string; record: string }[]): string {
  const links = new Map<string, string>();
  for (const ref of refs) {
    for (const url of [ref.file, ref.record]) {
      if (!/^https:\/\//.test(url)) continue;
      const host = new URL(url).host.replace(/^www\./, "");
      if (!links.has(host)) links.set(host, `[${host}](${url})`);
    }
  }
  const head = `Build last checked in Version ${version}.`;
  return links.size ? `${head} Sources: ${andList([...links.values()])}.` : head;
}

/** Fields that hold addresses, ids or times, not copy. The sources line is
 *  built here from hosts and links, so it has no data copy to rewrite. */
const NOT_COPY = new Set(["slug", "color", "src", "srcSet", "face", "href", "icon", "startsAt", "endsAt", "sources"]);

/** Every copy string through plain(), so data copy follows the site's rules;
 *  addresses, ids and times stay exactly as the data has them. */
export function plainCopy<T>(v: T): T {
  if (typeof v === "string") return plain(v) as T;
  if (Array.isArray(v)) return v.map(plainCopy) as T;
  if (v && typeof v === "object") {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, NOT_COPY.has(k) ? x : plainCopy(x)])) as T;
  }
  return v;
}

export function resonatorProps(slug: string): ResonatorProps | null {
  const c = getCharacter(slug);
  if (!c) return null;
  const { sharedArt, tiers } = common();
  const name = shortName(slug, c.name);
  const { element, weapon_type, rarity, role } = c.profile;
  const b = c.build;
  const thin = b.ranked_weapons.length === 0;
  const banner = banners.find((x) => x.id === c.pull_verdict.banner_id);
  const released = !!banner && Date.parse(banner.startsAt) <= BUILD_NOW;
  const tier = tiers.get(slug) ?? null;
  // A thin (unreleased) page has no build yet, but its art is independent
  // of that: when a render exists it runs like any other page's (Tom,
  // 2026-12-06, for Anna and Lucielle).
  const render = sharedArt.has(slug) ? null : fullRender(slug);
  const teams = thin ? [] : c.teams.slice(0, 2).map((t) => ({ name: teamName(t.name), faces: t.members.map((m) => m.slug) }));
  const farming = (
    [
      ["Ascension", "Level 1 to 90", c.materials?.ascension ?? []],
      ["Forte", "Every skill to max", c.materials?.forte ?? []],
    ] as const
  )
    // Farming is not part of the thin gate: once Kuro publishes a material
    // list (Anna and Lucielle at the Dec 11, 2026 broadcast), the list shows
    // even though the build and teams still wait for launch.
    .filter(([, , items]) => items.length > 0)
    .map(([head, sub, items]) => ({
      head,
      sub,
      items: items.map((m) => {
        const t = materialTiers(m.name, m.qty);
        return { name: t?.name ?? m.name, qty: m.qty, where: m.farm, icon: materialIcon(m.name), tiers: t?.tiers ?? null };
      }),
    }));

  return plainCopy<ResonatorProps>({
    slug,
    name,
    element,
    color: elementColor(element),
    meta: `${element}, ${weapon_type}, ${rarity}★${role === "Unannounced" ? ", role not announced yet" : ` ${role.charAt(0).toLowerCase()}${role.slice(1)}`}`,
    tier: { text: tier ? `${tier} tier` : "Not ranked yet", href: `/characters#${tierId(tier)}` },
    art: render ? { src: render.src, srcSet: render.srcSet, w: render.w, h: render.h, fx: render.fx, live: liveFor(slug) } : null,
    face: `/images/chars/${slug}.webp`,
    size: headSize(name),
    thin: thin
      ? released
        ? `${name} is live, but the full build, teams and sequence advice are still to come. The farming list below is from Kuro’s official material card.`
        : farming.length
          ? `Kuro hasn’t released ${name} yet, so there’s no build to show. Builds and teams come after launch; the farming list below is from Kuro’s official material card.`
          : `Kuro hasn’t released ${name} yet, so there’s no build to show. Builds, teams and farming come after launch.`
      : null,
    released,
    glance: glance(b),
    weapons: thin ? [] : b.ranked_weapons
          .slice(0, 3)
          .map((w) => ({ name: w.name, rarity: w.rarity, signature: w.signature, note: w.note, icon: weaponIcon(w.name) })),
    echoes: thin
      ? []
      : b.echo_sets
          .filter((e) => e.usage !== "placeholder")
          .slice(0, 2)
          .map((e) => ({
            name: e.name,
            pieces: fullPieces(e.pieces),
            line: `${sentence(cap(e.usage))}${e.main_echo ? ` Main Echo: ${sentence(e.main_echo)}` : ""}`,
            href: echoGuideHref(e.name),
            icons: echoSetIcons(e.name),
          })),
    echoNote: !thin && b.echo_set_note ? b.echo_set_note : null,
    layout: !thin && b.cost_layout ? b.cost_layout : null,
    mains: thin ? [] : b.stat_priorities.map((s) => ({ piece: s.piece, stat: s.main_stat })),
    subs: thin ? [] : b.substat_priority.slice(0, 4),
    er: !thin && b.energy_regen_target ? sentence(`Energy Regen: ${b.energy_regen_target}`) : null,
    teams,
    faces: facesFor(teams.flatMap((t) => t.faces)),
    chain:
      !thin && c.sequences
        ? { note: c.sequences.verdict, stops: c.sequences.pull_path.map((s) => ({ stop: s.stop, tag: s.tag, why: s.why })) }
        : null,
    farming,
    pull: { label: c.pull_verdict.verdict_label, text: c.pull_verdict.verdict, info: pullInfo(slug, c.name, rarity) },
    sources: sourcesLine(c.game_version, c.sources),
    buildNow: BUILD_NOW,
  });
}
