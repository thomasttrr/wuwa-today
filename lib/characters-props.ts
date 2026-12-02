/* What the Characters page hands its client component: faces grouped by our
   tier list, the element chips, and the banner phases for the badges. */

import editorial from "@/data/tier-list.json";
import { castRuns } from "./banner-runs";
import { characters } from "./characters";
import { ELEMENTS, shortName, tierId, tierLabel, type PhaseWindow, type RosterFace, type TierGroup } from "./characters-page";
import { BUILD_NOW } from "./data";
import { formatServerDay } from "./dates";
import { elementColor } from "./elements";
import { buildTierModel } from "./tiers";

export interface RosterProps {
  groups: TierGroup[];
  chips: { key: string; label: string; n: number; color: string | null }[];
  phases: PhaseWindow[];
  sub: string;
  /** May hold [label](href) links. */
  note: string;
  buildNow: number;
}

export function rosterProps(): RosterProps {
  const { phases, runs } = castRuns();
  const bySlug = new Map(characters.map((c) => [c.slug, c]));
  const face = (slug: string, tier: string | null): RosterFace | null => {
    const c = bySlug.get(slug);
    if (!c) return null;
    return {
      slug,
      name: shortName(slug, c.name),
      element: c.profile.element,
      color: elementColor(c.profile.element),
      rarity: c.profile.rarity,
      tier,
      face: `/images/chars/${slug}.webp`,
      runs: runs[slug] ?? [],
    };
  };

  const placed = new Set<string>();
  const groups: TierGroup[] = editorial.tiers.map((t) => ({
    id: tierId(t.tier),
    tier: t.tier,
    label: tierLabel(t.label),
    faces: t.members.flatMap((m) => {
      placed.add(m.slug);
      const f = face(m.slug, t.tier);
      return f ? [f] : [];
    }),
  }));

  // Everyone the list hasn't placed yet: the next version's new Resonators.
  const rest = characters.filter((c) => !placed.has(c.slug)).sort((a, b) => a.name.localeCompare(b.name));
  if (rest.length > 0) {
    const versions = new Set(rest.map((c) => c.game_version));
    groups.push({
      id: tierId(null),
      tier: versions.size === 1 ? [...versions][0] : "New",
      label: "Not ranked yet",
      faces: rest.flatMap((c) => face(c.slug, null) ?? []),
    });
  }

  const chips = [
    { key: "all", label: "All", n: characters.length, color: null },
    ...ELEMENTS.map((e) => ({
      key: e,
      label: e,
      n: characters.filter((c) => c.profile.element === e).length,
      color: elementColor(e),
    })),
  ];

  return {
    groups,
    chips,
    phases,
    sub: `Ranked for ${editorial.version} and checked ${formatServerDay(editorial.updatedAt)}. Tap a face for the build.`,
    note: `${editorial.note} Within a tier, the order is the ranking. Community rankings by game mode are on [Prydwen](${buildTierModel().meta.sourceUrl}).`,
    buildNow: BUILD_NOW,
  };
}
