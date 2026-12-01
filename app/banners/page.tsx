import type { Metadata } from "next";
import BannersPage, { type FiveRow, type PhaseRows, type PickOne } from "@/components/banners/BannersPage";
import reruns from "@/data/reruns.json";
import { getCharacterByName } from "@/lib/characters";
import { leakNext } from "@/lib/banners-page";
import { bannerMeta, banners, BUILD_NOW, nextVersion, nextVersionPending, questEvents, selectors, type Banner } from "@/lib/data";
import { buildHero, tileArtFor } from "@/lib/hero-data";
import { backAfter, lastRuns, phaseNumber, type RerunData, type Run } from "@/lib/reruns";
import { V4_PHASES } from "@/lib/v4-banners";
import "./banners-select.css";

export const metadata: Metadata = {
  title: "Wuthering Waves banners — current, upcoming & who to pull",
  description:
    "Current Wuthering Waves banners with live countdowns: who is featured, who to pull for your account, whether you can afford it, and who is waiting longest for a rerun.",
  alternates: { canonical: "/banners" },
};

const data = reruns as RerunData;

/** "Yangyang: Xuanling" shows as "Xuanling". */
const shortName = (name: string) => name.split(": ").pop() ?? name;

const numberOf = (b: Pick<Banner, "version" | "phase">) =>
  phaseNumber(b.version, b.phase === "Phase 2" ? 2 : 1, data.versions);

/** Every 5-star run banners.json and the pick-one banners know about. */
function knownRuns(): Run[] {
  const runs: Run[] = [];
  for (const b of banners) {
    const n = numberOf(b);
    if (n === null) continue;
    for (const c of b.characters) if (c.rarity === 5) runs.push({ name: c.name, phase: n, element: c.element, weapon: c.weaponType });
  }
  // A pick-one banner counts as a run in every phase it overlaps.
  for (const s of selectors) {
    if (s.kind !== "resonator") continue;
    for (const b of banners) {
      const n = numberOf(b);
      if (n === null || Date.parse(b.startsAt) >= Date.parse(s.endsAt) || Date.parse(b.endsAt) <= Date.parse(s.startsAt)) continue;
      for (const p of s.pool) {
        const rec = getCharacterByName(p.name);
        runs.push({ name: p.name, phase: n, pickOne: b.version, element: rec?.profile.element, weapon: rec?.profile.weapon_type });
      }
    }
  }
  return runs;
}

/** The phase before `n` each character last ran in, for "Back after N phases". */
const backBefore = (runs: Run[], name: string, n: number): number | null => {
  const last = lastRuns(data, runs.filter((r) => r.phase < n)).get(name)?.phase;
  return last === undefined ? null : backAfter(n, last);
};

/** Banners: the phase rail, Who to pull, Can you afford it, and the rerun
 *  tracker. The build seeds every clock; the client takes over on mount. */
export default function BannersRoute() {
  // The live version's phases, then the next version's once its banners are in.
  const hero = buildHero(nextVersion && !nextVersionPending ? [bannerMeta.version, nextVersion.version] : [bannerMeta.version]);
  const next = leakNext(nextVersion ?? null, nextVersionPending);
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

  const sel = selectors.find((s) => s.kind === "resonator");
  const pickOne: PickOne | null = sel
    ? { name: sel.name, startsAt: sel.startsAt, endsAt: sel.endsAt, pool: sel.pool.map((p) => ({ name: p.name, pickIf: p.pickIf ?? "" })) }
    : null;

  // The leaked 4.0 reruns: how long each will have waited.
  const leakBack: Record<string, number> = {};
  const leakArt = Object.fromEntries(V4_PHASES.flatMap((p) => p.five).map((c) => [c.name, tileArtFor(c.name)]));
  V4_PHASES.forEach((p, i) => {
    const n = phaseNumber("4.0", i === 0 ? 1 : 2, data.versions);
    if (n === null) return;
    for (const c of p.five) {
      const back = c.isNew ? null : backBefore(runs, c.name, n);
      if (back !== null) leakBack[c.name] = back;
    }
  });

  return (
    <BannersPage
      phases={hero.phases}
      cast={hero.cast}
      rows={rows}
      pickOne={pickOne}
      next={next}
      leakBack={leakBack}
      leakArt={leakArt}
      reruns={{ data, runs }}
      quests={questEvents()}
      version={bannerMeta.version}
      buildNow={BUILD_NOW}
    />
  );
}
