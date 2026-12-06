/* Build-time farming summary for /farming-index.json. Server-only. */

import { characters } from "./characters";
import { shortName } from "./characters-page";
import { elementColor } from "./elements";
import { facesFor } from "./faces";
import { farmingItemKey, weeklyBossNeed, type FarmingSummary, type FarmingSummaryItem } from "./farming-tracker";
import { materialTiers, plain } from "./resonator-page";

export function buildFarmingIndex(): FarmingSummary[] {
  const allFaces = facesFor(characters.map((c) => c.slug));
  const out: FarmingSummary[] = [];

  for (const c of characters) {
    if (c.build.ranked_weapons.length === 0) continue;
    const groups = [
      ["Ascension", c.materials?.ascension ?? []],
      ["Forte", c.materials?.forte ?? []],
    ] as const;
    const items: FarmingSummaryItem[] = [];
    for (const [head, list] of groups) {
      for (const m of list) {
        const tiered = materialTiers(m.name, m.qty);
        const name = plain(tiered?.name ?? m.name);
        const where = plain(m.farm);
        items.push({
          key: farmingItemKey(head, name),
          name,
          qty: m.qty,
          where,
          weeklyMax: weeklyBossNeed(where, m.qty),
        });
      }
    }
    if (items.length === 0) continue;
    out.push({
      slug: c.slug,
      name: plain(shortName(c.slug, c.name)),
      color: elementColor(c.profile.element),
      face: allFaces[c.slug]?.src ?? c.profile.portrait_url,
      items,
    });
  }

  return out;
}
