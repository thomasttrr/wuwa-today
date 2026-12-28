import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import BannersPage, { type FiveRow, type PhaseRows, type PickOne } from "@/components/banners/BannersPage";
import { farmHrefs } from "@/lib/prefarm";
import teamsRaw from "@/data/teams.json";
import { knownRuns, liveVersions, phaseNumberOf, RERUN_DATA } from "@/lib/banner-runs";
import { characters, getCharacterByName } from "@/lib/characters";
import { banners, bannerMeta, BUILD_NOW, nextVersion, questEvents, selectors } from "@/lib/data";
import { buildHero } from "@/lib/hero-data";
import { backAfter, lastRuns, phaseNumber, type Run } from "@/lib/reruns";
import "../guide-select.css";
import "./banners-select.css";

export const metadata: Metadata = pageMeta({
  path: "/banners",
  title: "Wuthering Waves banners and who to pull",
  description: "Current and announced banners with live countdowns: who is featured now, Anna and Lucielle in 4.0, who to pull, and the longest rerun waits.",
});

const data = RERUN_DATA;

/** "Yangyang: Xuanling" shows as "Xuanling". */
const shortName = (name: string) => name.split(": ").pop() ?? name;

const numberOf = phaseNumberOf;

/** The phase before `n` each character last ran in, for "Back after N phases". */
const backBefore = (runs: Run[], name: string, n: number): number | null => {
  const last = lastRuns(data, runs.filter((r) => r.phase < n)).get(name)?.phase;
  return last === undefined ? null : backAfter(n, last);
};

/** Banners: the phase rail, Who to pull, Can you afford it, and the rerun
 *  tracker. The build seeds every clock; the client takes over on mount. */
export default function BannersRoute() {
  // The live version's phases, then the next version's once its banners are in.
  const hero = buildHero(liveVersions());
  const next = nextVersion?.launchAt ? { version: nextVersion.version, launchAt: nextVersion.launchAt } : null;
  const runs = knownRuns();
  const byId = new Map(banners.map((b) => [b.id, b]));

  const rows: PhaseRows[] = hero.phases.map((p) => {
    const b = byId.get(p.id);
    const n = b ? numberOf(b) : null;
    const fives = b?.characters.filter((c) => c.rarity === 5) ?? [];
    const cast = hero.cast.filter((c) => c.phaseId === p.id);
    const five: FiveRow[] = cast.map((char, i) => ({
      char,
      back: !char.isNew && n !== null && fives[i] ? backBefore(runs, fives[i].name, n) : null,
    }));
    return {
      id: p.id,
      title: `Version ${b?.version ?? ""}, ${p.label}`,
      number: n,
      five,
      four: (b?.characters ?? []).filter((c) => c.rarity === 4).map((c) => c.name),
      weapons: (b?.weapons ?? []).map((w) => ({ name: w.name, meta: `${w.rarity}★ ${w.type}, for ${shortName(w.featuredFor ?? "")}` })),
    };
  });

  const slugByName: Record<string, string> = {};
  for (const c of characters) {
    slugByName[c.name] = c.slug;
    const short = shortName(c.name);
    if (short !== c.name) slugByName[short] = c.slug;
  }
  const matchMentionedSlug = (text: string): { slug: string; name: string } | null => {
    const low = text.toLowerCase();
    for (const c of characters) {
      if (low.includes(c.name.toLowerCase())) return { slug: c.slug, name: c.name };
    }
    return null;
  };

  const sel = selectors.find((s) => s.kind === "resonator");
  // The version the pick-one window sits inside, when it sits inside just one.
  const selVersions = sel
    ? [...new Set(banners.filter((b) => Date.parse(b.startsAt) < Date.parse(sel.endsAt) && Date.parse(b.endsAt) > Date.parse(sel.startsAt)).map((b) => b.version))]
    : [];
  const pickOne: PickOne | null = sel
    ? {
        name: sel.name,
        version: selVersions.length === 1 ? selVersions[0] : null,
        startsAt: sel.startsAt,
        endsAt: sel.endsAt,
        pool: sel.pool.map((p) => {
          const hit = matchMentionedSlug(p.pickIf ?? "");
          return {
            name: p.name,
            pickIf: p.pickIf ?? "",
            slug: getCharacterByName(p.name)?.slug ?? slugByName[p.name] ?? null,
            ifSlug: hit?.slug ?? null,
            ifName: hit?.name ?? null,
          };
        }),
      }
    : null;

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Banners", path: "/banners" }])} />
      <BannersPage
        phases={hero.phases}
        cast={hero.cast}
        rows={rows}
        pickOne={pickOne}
        next={next}
        reruns={{ data, runs }}
        slugByName={slugByName}
        cycles={{ towerResetEnd: teamsRaw.tower.resetEnd, wastesResetEnd: teamsRaw.wastes.resetEnd }}
        quests={questEvents()}
        version={bannerMeta.version}
        buildNow={BUILD_NOW}
        farm={farmHrefs(hero.cast.map((c) => c.slug))}
      />
    </>
  );
}
