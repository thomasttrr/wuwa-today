/* Who ran on which banner phase, read from the data: the rerun tracker's
   runs (Banners) and each Resonator's live and next runs (Characters and the
   Resonator pages). Server-side: it reads banners.json and reruns.json. */

import reruns from "@/data/reruns.json";
import { getCharacterByName } from "./characters";
import type { PhaseWindow } from "./characters-page";
import { bannerMeta, banners, nextVersion, nextVersionPending, selectors, type Banner } from "./data";
import { buildHero } from "./hero-data";
import { phaseNumber, type RerunData, type Run } from "./reruns";

export const RERUN_DATA = reruns as RerunData;

/** The live version, plus the next once its banners are in banners.json. */
export function liveVersions(): string[] {
  return nextVersion && !nextVersionPending ? [bannerMeta.version, nextVersion.version] : [bannerMeta.version];
}

/** 3.8 Phase 1 is 45; null for a version the rerun list doesn't hold. */
export const phaseNumberOf = (b: Pick<Banner, "version" | "phase">): number | null =>
  phaseNumber(b.version, b.phase === "Phase 2" ? 2 : 1, RERUN_DATA.versions);

/** Every 5-star run banners.json and the pick-one banners know about. */
export function knownRuns(): Run[] {
  const runs: Run[] = [];
  for (const b of banners) {
    const n = phaseNumberOf(b);
    if (n === null) continue;
    for (const c of b.characters) if (c.rarity === 5) runs.push({ name: c.name, phase: n, element: c.element, weapon: c.weaponType });
  }
  // A pick-one banner counts as a run in every phase it overlaps.
  for (const s of selectors) {
    if (s.kind !== "resonator") continue;
    for (const b of banners) {
      const n = phaseNumberOf(b);
      if (n === null || Date.parse(b.startsAt) >= Date.parse(s.endsAt) || Date.parse(b.endsAt) <= Date.parse(s.startsAt)) continue;
      for (const p of s.pool) {
        const rec = getCharacterByName(p.name);
        runs.push({ name: p.name, phase: n, pickOne: b.version, element: rec?.profile.element, weapon: rec?.profile.weapon_type });
      }
    }
  }
  return runs;
}

/** The live (and next) version's phases, and each featured 5★'s runs by slug. */
export function castRuns(): { phases: PhaseWindow[]; runs: Record<string, PhaseWindow[]> } {
  const hero = buildHero(liveVersions());
  const byId = new Map(banners.map((b) => [b.id, b]));
  const windows = new Map<string, PhaseWindow>();
  for (const p of hero.phases) {
    const b = byId.get(p.id);
    windows.set(p.id, { startsAt: p.startsAt, endsAt: p.endsAt, number: b ? phaseNumberOf(b) : null });
  }
  const runs: Record<string, PhaseWindow[]> = {};
  for (const c of hero.cast) {
    const w = windows.get(c.phaseId);
    if (w) (runs[c.slug] ??= []).push(w);
  }
  return { phases: [...windows.values()], runs };
}
