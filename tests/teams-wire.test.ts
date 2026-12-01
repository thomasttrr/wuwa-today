import { describe, expect, it } from "vitest";
import { buildTeamsModel } from "@/lib/teams";
import { packTeams, TEAM_ROLES, unpackTeams } from "@/lib/teams-wire";

describe("teams wire format", () => {
  const model = buildTeamsModel();

  it("round-trips the real teams model, including through JSON", () => {
    const packed = packTeams(model);
    expect(unpackTeams(packed)).toEqual(model);
    expect(unpackTeams(JSON.parse(JSON.stringify(packed)))).toEqual(model);
  });

  it("sends each Resonator once and is smaller than the full model", () => {
    const packed = packTeams(model);
    expect(JSON.stringify(packed).length).toBeLessThan(JSON.stringify(model).length);
    for (const t of packed.general) for (const slug of t.members) expect(packed.cast[slug]).toBeDefined();
  });

  it("every team has exactly three members in role order", () => {
    const all = [
      ...model.general,
      ...model.variants,
      ...model.budget,
      ...model.tower.towers.flatMap((t) => t.teams),
      ...model.wastes.halves.flatMap((h) => h.teams),
      ...model.matrix.stages.flatMap((s) => s.teams),
    ];
    expect(all.length).toBeGreaterThan(0);
    for (const t of all) {
      expect(t.members, t.name).toHaveLength(3);
      expect(t.members.map((m) => m.role), t.name).toEqual([...TEAM_ROLES]);
    }
  });
});
