import fs from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { characterSlugs, getCharacter } from "@/lib/characters";
import type { PhaseWindow } from "@/lib/characters-page";
import { bannerLine, erGlance, glance, headSize, levelFirst, materialTiers, plain, pullBadge, RP_SECTIONS, teamName, type PullInfo } from "@/lib/resonator-page";
import { plainCopy, resonatorProps } from "@/lib/resonator-props";

/** Each page's props, built once: three sweeps below read every Resonator's page. */
const built = new Map<string, ReturnType<typeof resonatorProps>>();
const propsOf = (slug: string) => {
  if (!built.has(slug)) built.set(slug, resonatorProps(slug));
  return built.get(slug)!;
};

const P1: PhaseWindow = { startsAt: "2026-11-12T09:41:00+08:00", endsAt: "2026-12-03T09:59:00+08:00", number: 45 };
const P2: PhaseWindow = { startsAt: "2026-12-03T10:00:00+08:00", endsAt: "2026-12-21T11:59:00+08:00", number: 46 };
const NOW = Date.parse("2026-12-01T12:00:00+08:00");
const base: PullInfo = { name: "Someone", rarity: 5, runs: [], phases: [P1, P2], last: null, pickOne: null, leak: null };
const info = (over: Partial<PullInfo>): PullInfo => ({ ...base, ...over });

describe("plain", () => {
  it("takes out em dashes, arrows and middle dots", () => {
    expect(plain("3.8 selector — Havoc carry")).toBe("3.8 selector, Havoc carry");
    expect(plain("NW beacon → SE lakeshore")).toBe("NW beacon to SE lakeshore");
    expect(plain("Crit · ATK")).toBe("Crit, ATK");
  });
  it("empties a placeholder made only of dashes, so no stray comma shows", () => {
    expect(plain("—")).toBe("");
    expect(plain(" — ")).toBe("");
    expect(plain("-")).toBe("");
  });
});

describe("levelFirst", () => {
  const fp = (slug: string) => getCharacter(slug)!.build.fast_path;
  it("reads the skill to level first from the fast path", () => {
    expect(levelFirst(fp("chisa"))).toBe("Liberation");
    expect(levelFirst(fp("hsin"))).toBe("Forte Circuit");
    expect(levelFirst(fp("lily"))).toBe("Forte, then Liberation, then Intro, then Basic ATK, then Skill");
    expect(levelFirst(fp("camellya"))).toBeNull();
  });
  it("finds one for exactly six records", () => {
    const found = characterSlugs().filter((s) => levelFirst(fp(s)) !== null);
    expect(found.sort()).toEqual(["chisa", "hsin", "iuno", "lily", "lynae", "suoming"]);
  });
});

describe("erGlance", () => {
  it("splits the target from its note", () => {
    expect(erGlance("120%")).toEqual({ v: "120%", sub: "" });
    expect(erGlance("150% (plus 1800+ ATK)")).toEqual({ v: "150%", sub: "Plus 1800+ ATK" });
    expect(erGlance("128–138% (per Prydwen). Aim low.")).toEqual({ v: "128–138%", sub: "Per Prydwen. Aim low." });
    expect(erGlance("not published; top substat priority")).toEqual({ v: "Not published", sub: "Top substat priority" });
    expect(erGlance("No fixed target in current guides. Run a moderate amount.")).toEqual({
      v: "No fixed target in current guides",
      sub: "Run a moderate amount.",
    });
  });
  it("cuts at an em dash too, before the copy rules turn it into a comma", () => {
    expect(erGlance("Not needed — multiple guides agree she keeps Liberation available without it")).toEqual({
      v: "Not needed",
      sub: "Multiple guides agree she keeps Liberation available without it",
    });
    expect(resonatorProps("lucilla")!.glance[3]).toMatchObject({ k: "Energy Regen", v: "Not needed" });
    for (const slug of ["changli", "zani"]) expect(resonatorProps(slug)!.glance[3].v, slug).not.toContain(",");
  });
});

describe("glance", () => {
  it("gives Hsin's four lines", () => {
    expect(resonatorProps("hsin")!.glance).toEqual([
      { k: "Weapon", v: "Blooming Jadehaven", sub: "Signature, or Lethean Elegy" },
      { k: "Echoes", v: "Heart of Sworn Vigil", sub: "5-piece, 4-3-3-1-1 costs" },
      { k: "Main stats", v: "Crit DMG, Electro DMG Bonus, ATK%", sub: "For the 4-cost, 3-cost and 1-cost Echoes" },
      { k: "Level first", v: "Forte Circuit", sub: "" },
    ]);
  });
  it("falls back to Energy Regen when the fast path names no skill", () => {
    expect(resonatorProps("camellya")!.glance[3]).toMatchObject({ k: "Energy Regen", v: "No fixed target in current guides" });
  });
  it("is empty without weapons", () => {
    expect(glance(getCharacter("anna")!.build)).toEqual([]);
  });
  it("names each main stat and piece once, though a build lists two 3-costs", () => {
    expect(resonatorProps("galbrena")!.glance[2]).toEqual({
      k: "Main stats",
      v: "Crit DMG, Fusion DMG, ATK%",
      sub: "For the 4-cost, 3-cost and 1-cost Echoes",
    });
  });
  it("reads every set's pieces in full", () => {
    const pc = characterSlugs().flatMap((slug) => {
      const p = propsOf(slug)!;
      return [...p.glance.map((g) => g.sub), ...p.echoes.map((e) => e.pieces)].filter((s) => /\d-pc\b/.test(s)).map((s) => `${slug}: ${s}`);
    });
    expect(pc).toEqual([]);
  });
});

describe("resonatorProps", () => {
  it("builds Hsin's page", () => {
    const p = resonatorProps("hsin")!;
    expect(p.weapons).toHaveLength(3);
    expect(p.echoes.map((e) => e.name)).toEqual(["Heart of Sworn Vigil", "Flash of Electric Reflection"]);
    expect(p.subs).toHaveLength(4);
    expect(p.teams.map((t) => t.name)).toEqual(["Premium", "Alternative"]);
    for (const t of p.teams) expect(t.faces).toHaveLength(3);
    expect(p.chain!.stops.map((s) => s.stop)).toEqual(["S0", "S2", "S3", "S6"]);
    expect(p.farming.map((f) => [f.head, f.sub])).toEqual([
      ["Ascension", "Level 1 to 90"],
      ["Forte", "Every skill to max"],
    ]);
    expect(p.meta).toBe("Electro, Rectifier, 5★ main DPS");
    expect(p.tier).toEqual({ text: "SS tier", href: "/characters#tier-ss" });
  });

  it("gives each weapon, echo set and material its icon, and null where there is none", () => {
    const p = resonatorProps("hsin")!;
    expect(p.weapons.map((w) => w.icon)).toEqual([
      "/images/weapons/blooming-jadehaven.png",
      "/images/weapons/lethean-elegy.png",
      "/images/weapons/stringmaster.png",
    ]);
    expect(p.echoes.map((e) => e.icons.map((i) => i.src))).toEqual([
      ["/images/echoes/heart-of-sworn-vigil.webp"],
      ["/images/echoes/flash-of-electric-reflection.webp"],
    ]);
    expect(p.farming[0].items.map((m) => m.icon)).toEqual([
      "/images/items/solidaritys-loneflame.png",
      null,
      "/images/items/ff-autopuppet-kernel.png",
      "/images/items/shell-credit.png",
    ]);
    expect(resonatorProps("lingyang")!.weapons.find((w) => w.name === "Hollow Mirage")!.icon).toBeNull();
  });

  it("splits a tiered material into its tiers, named for what it is", () => {
    const forte = resonatorProps("hsin")!.farming[1].items;
    expect(forte[0]).toMatchObject({
      name: "Autopuppet Kernel",
      tiers: [
        { label: "LF", qty: "25" },
        { label: "MF", qty: "28" },
        { label: "HF", qty: "40" },
        { label: "FF", qty: "57" },
      ],
    });
    expect(forte[1].name).toBe("Melodic String");
    expect(forte[2]).toMatchObject({ name: "Remnant of the Wheel", qty: "26", tiers: null });
  });
});

describe("materialTiers", () => {
  it("reads tiers named before the material", () => {
    expect(materialTiers("LF / MF / HF / FF Howler Core", "4 / 12 / 12 / 4")).toEqual({
      name: "Howler Core",
      tiers: [
        { label: "LF", qty: "4" },
        { label: "MF", qty: "12" },
        { label: "HF", qty: "12" },
        { label: "FF", qty: "4" },
      ],
    });
    expect(materialTiers("Broken / Monowing / Polywing / Layered Wing Polarizer", "25 / 28 / 55 / 67")).toMatchObject({
      name: "Layered Wing Polarizer",
      tiers: [{ label: "Broken" }, { label: "Monowing" }, { label: "Polywing" }, { label: "Layered" }],
    });
  });

  it("reads tiers named after the material", () => {
    expect(materialTiers("Waveworn Residue 210 / 226 / 235 / 239", "25 / 28 / 55 / 67")).toMatchObject({
      name: "Waveworn Residue",
      tiers: [{ label: "210", qty: "25" }, { label: "226" }, { label: "235" }, { label: "239", qty: "67" }],
    });
    expect(materialTiers("Cadence Seed / Bud / Leaf / Blossom", "25 / 28 / 55 / 67")).toMatchObject({
      name: "Cadence Blossom",
      tiers: [{ label: "Seed" }, { label: "Bud" }, { label: "Leaf" }, { label: "Blossom" }],
    });
  });

  it("is null for a single material, or tiers and amounts that don't pair up", () => {
    expect(materialTiers("Shell Credits", "170,000")).toBeNull();
    expect(materialTiers("LF / MF / HF / FF Howler Core", "4 / 12")).toBeNull();
    expect(materialTiers("Redbell", "60 / 60")).toBeNull();
  });

  it("shows a thin page for Resonators Kuro hasn't released", () => {
    for (const slug of ["anna", "lucielle"]) {
      const p = resonatorProps(slug)!;
      const name = getCharacter(slug)!.name;
      expect(p.thin).toBe(
        `Kuro hasn’t released ${name} yet, so there’s no build to show. Builds and teams come after launch; the farming list below is from Kuro’s official material card.`,
      );
      expect(p.glance).toEqual([]);
      expect(p.weapons).toEqual([]);
      expect(p.teams).toEqual([]);
      // Farming is not part of the thin gate: both material lists were
      // published at the Dec 11, 2026 broadcast, so both pages farm.
      expect(p.farming.map((f) => f.head)).toEqual(["Ascension", "Forte"]);
      expect(p.chain).toBeNull();
      // Art is not part of the thin gate: a supplied render runs on the
      // page like any other (Tom, 2026-12-06).
      expect(p.art).not.toBeNull();
      expect(p.tier.text).toBe("Not ranked yet");
    }
  });

  // Electro Rover and Qingxiao were the last released gaps (#7, Dec 2026).
  it("gives every released Resonator a Farming section", () => {
    const slugs = fs.readdirSync("data/characters").map((f) => f.replace(/\.json$/, ""));
    const gaps = slugs.filter((slug) => {
      const p = propsOf(slug)!;
      return p.thin === null && p.farming.length === 0;
    });
    expect(gaps).toEqual([]);
  });

  it("gives the Rovers their pair render as art, since the pair is the one Resonator", () => {
    for (const slug of ["aero-rover", "electro-rover", "havoc-rover", "spectro-rover"]) {
      expect(resonatorProps(slug)!.art).not.toBeNull();
    }
    expect(resonatorProps("hsin")!.art).not.toBeNull();
  });

  it("is null for a slug the data doesn't hold", () => {
    expect(resonatorProps("nobody")).toBeNull();
  });

  it("holds no em dash, middle dot or arrow, and every team face resolves", () => {
    const walk = (v: unknown, out: string[]) => {
      if (typeof v === "string") out.push(v);
      else if (Array.isArray(v)) v.forEach((x) => walk(x, out));
      else if (v && typeof v === "object") Object.values(v).forEach((x) => walk(x, out));
      return out;
    };
    for (const slug of characterSlugs()) {
      const p = propsOf(slug);
      expect(p, slug).not.toBeNull();
      // A placeholder dash must not survive as a lone comma either.
      const bad = walk(p, []).filter((s) => /[—·→]/.test(s) || /^[\s,.;:]+$/.test(s));
      expect(bad, slug).toEqual([]);
      for (const t of p!.teams) for (const f of t.faces) expect(p!.faces[f], `${slug} ${f}`).toBeDefined();
    }
  });
});

describe("the build's clock", () => {
  it("is the WUWA_BUILD_NOW day on a preview build, as on Characters", async () => {
    vi.resetModules();
    vi.stubEnv("WUWA_BUILD_NOW", "2026-12-22T12:00:00Z");
    try {
      const { resonatorProps: at } = await import("@/lib/resonator-props");
      expect(at("hsin")!.buildNow).toBe(Date.parse("2026-12-22T12:00:00Z"));
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});

describe("plainCopy", () => {
  it("rewrites copy but leaves addresses, ids and times as they are", () => {
    const kept = {
      slug: "a—b",
      href: "/echo-sets#a—b",
      art: { src: "/images/x·y.webp", srcSet: "/images/x·y.webp 640w" },
      info: { runs: [{ startsAt: "2026-12-03T10:00:00+08:00", endsAt: "2026-12-21T11:59:00+08:00" }] },
      sources: "Data current as of version 3.8. Sources: [a.com](https://a.com/x—y).",
    };
    expect(plainCopy({ ...kept, note: "Best — by far", items: [{ where: "—" }] })).toEqual({
      ...kept,
      note: "Best, by far",
      items: [{ where: "" }],
    });
  });
});

describe("headSize and teamName", () => {
  it("sizes the name to its longest word", () => {
    expect(headSize("Lily")).toEqual({ phone: 60, desk: 76 });
    expect(headSize("Cartethyia")).toEqual({ phone: 39, desk: 51 });
  });
  it("keeps the team's name before the colon", () => {
    expect(teamName("Premium: Hsin + Suoming + Lily")).toBe("Premium");
    expect(teamName("Quick swap")).toBe("Quick swap");
  });
});

describe("bannerLine", () => {
  it("says when a run is on now or starts", () => {
    expect(bannerLine(info({ runs: [P1] }), NOW)).toBe("On the banner now, until Thu Dec 3, 09:59.");
    expect(bannerLine(info({ runs: [P2] }), NOW)).toBe("On the banner from Thu Dec 3, 10:00.");
  });
  it("turns over at the phase flip: Phase 1 ends 09:59, Phase 2 opens 10:00", () => {
    const at = (hhmm: string) => Date.parse(`2026-12-03T${hhmm}:00+08:00`);
    const leaving = info({ runs: [P1], last: { phase: 45, label: "3.8 Phase 1" } });
    expect(bannerLine(leaving, at("09:58"))).toBe("On the banner now, until Thu Dec 3, 09:59.");
    expect(bannerLine(leaving, at("09:59"))).toBe("Last ran in 3.8 Phase 1, 1 phase ago.");
    const arriving = info({ runs: [P2] });
    expect(bannerLine(arriving, at("09:59"))).toBe("On the banner from Thu Dec 3, 10:00.");
    expect(bannerLine(arriving, at("10:00"))).toBe("On the banner now, until Mon Dec 21, 11:59.");
  });
  it("reports 4.0 leaks", () => {
    expect(bannerLine(info({ leak: { phase: "4.0 Phase 1", isNew: true } }), NOW)).toBe(
      "New in 4.0 Phase 1, going by a repeated leak. Kuro hasn’t announced the order.",
    );
    expect(bannerLine(info({ leak: { phase: "4.0 Phase 2", isNew: false }, last: { phase: 39, label: "3.5 Phase 1" } }), NOW)).toBe(
      "A rerun is leaked for 4.0 Phase 2. Last ran in 3.5 Phase 1.",
    );
  });
  it("names the pick-one pool while it runs", () => {
    const pickOne = { startsAt: P1.startsAt, endsAt: P2.endsAt, pool: ["Phoebe", "Brant", "Camellya", "Roccia"] };
    expect(bannerLine(info({ pickOne }), NOW)).toBe("On the pick-one banner now, with Phoebe, Brant, Camellya and Roccia to choose from.");
  });
  it("counts phases since the last run", () => {
    expect(bannerLine(info({ last: { phase: 39, label: "3.5 Phase 1" } }), NOW)).toBe("Last ran in 3.5 Phase 1, 6 phases ago.");
    expect(bannerLine(info({ last: { phase: 39, label: "3.5 Phase 1", pickOne: "3.5" } }), NOW)).toBe(
      "Last ran on the 3.5 pick-one banner, 6 phases ago.",
    );
    expect(bannerLine(info({ last: { phase: 44, label: "3.7 Phase 2" } }), NOW)).toBe("Last ran in 3.7 Phase 2, 1 phase ago.");
  });
  it("explains 4★ drops, and says nothing for a standard 5★", () => {
    expect(bannerLine(info({ rarity: 4 }), NOW)).toBe("A 4★, so a rate-up on some phases and a random drop on the rest.");
    expect(bannerLine(info({}), NOW)).toBe("");
  });
});

describe("pullBadge", () => {
  it("follows the banner state", () => {
    expect(pullBadge(info({ runs: [P1] }), NOW)).toBe("On the banner now");
    expect(pullBadge(info({ runs: [P2] }), NOW)).toBe("On the banner next");
    expect(pullBadge(info({}), NOW)).toBeNull();
  });
});

describe("RP_SECTIONS", () => {
  it("names the five sections, with the old ids as aliases", () => {
    expect(RP_SECTIONS.map((s) => [s.id, s.chip, s.title, s.aliases])).toEqual([
      ["build", "Build", "Build", ["plain-words"]],
      ["teams", "Teams", "Best teams", []],
      ["chain", "Chain", "Sequences", ["resonance-chain"]],
      ["farming", "Farming", "Farming", []],
      ["pull", "Pull", "Should you pull?", ["pull-verdict"]],
    ]);
  });
  it("keeps #farming, where the pre-farm links land", () => {
    expect(RP_SECTIONS.map((s) => s.id)).toContain("farming");
  });
});
