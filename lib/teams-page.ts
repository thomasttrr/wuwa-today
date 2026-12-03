/* The Teams page's four modes as pure functions: the rail's tabs, and which
   mode a link's hash opens. The page itself lives in components/. */

import { formatServerWeekday } from "./dates";
import type { Team, TeamsModel } from "./teams";

export type TeamsMode = "best" | "tower" | "wastes" | "budget";

export interface ModeTab {
  id: TeamsMode;
  name: string;
  line: string;
}

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Best, Tower, Wastes, Budget: each with its count or its next reset. */
export function modeTabs(m: Pick<TeamsModel, "general" | "tower" | "wastes" | "budget">): ModeTab[] {
  return [
    { id: "best", name: "Best teams", line: count(m.general.length, "team", "teams") },
    { id: "tower", name: "Tower", line: `Resets ${formatServerWeekday(m.tower.nextReset)}` },
    { id: "wastes", name: "Wastes", line: `Resets ${formatServerWeekday(m.wastes.nextReset)}` },
    { id: "budget", name: "Budget", line: `${m.budget.length} free to build` },
  ];
}

const holds = (teams: Team[], id: string) => teams.some((t) => t.id === id);

/** The mode a hash opens: a mode's own anchor, or the mode holding a team; null for anything else. */
/** The old page's tower anchors were #tw-<id>; today's are #tower-<id>. */
export function teamsAnchor(hash: string): string {
  const h = hash.replace(/^#/, "");
  return h.startsWith("tw-") ? `tower-${h.slice(3)}` : h;
}

export function modeForHash(hash: string, m: TeamsModel): TeamsMode | null {
  const h = hash.replace(/^#/, "");
  if (h === "best" || h === "variants") return "best";
  if (h === "tower" || h === "wastes" || h === "budget") return h;
  // A section inside a mode: its tower, Keep out, Big buffs or a half.
  if (h === "keep-out" || m.tower.towers.some((t) => h === `tower-${t.id}`)) return "tower";
  if (h === "buffs" || m.wastes.halves.some((_, i) => h === `half-${i + 1}`)) return "wastes";
  if (!h.startsWith("team-")) return null;
  const id = h.slice("team-".length);
  if (holds(m.general, id) || holds(m.variants, id)) return "best";
  if (m.tower.towers.some((t) => holds(t.teams, id))) return "tower";
  if (m.wastes.halves.some((x) => holds(x.teams, id))) return "wastes";
  if (holds(m.budget, id)) return "budget";
  return null;
}
