import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { faceFor, facesFor } from "@/lib/faces";
import { guide as effigy } from "@/app/calamity-effigy/guide";
import { guide as matrix } from "@/app/endstate-matrix/guide";
import { guide as lahai } from "@/app/lahai-roi-blocks/guide";
import { guide as solaris } from "@/app/solaris-endings/guide";
import { guide as wastes } from "@/app/whimpering-wastes/guide";
import { guide as leaks } from "@/app/leaks/guide";
import {
  buildLayout,
  checkGuide,
  chipGroups,
  chipScrollLeft,
  footerId,
  groupAstrite,
  groupSub,
  guideFaceSlugs,
  guideTiming,
  splitLinks,
  spyIndex,
  type Guide,
  type GuideClaim,
  type GuideSection,
  type RewardGroup,
} from "@/lib/guide";
import type { LeakTag } from "@/lib/leak-tags";

const at = (iso: string) => Date.parse(iso);
const S = "2026-11-19T04:00:00+08:00";
const E = "2026-12-22T03:59:00+08:00";

describe("guideTiming", () => {
  it("counts down to the end while the phase is live", () => {
    expect(guideTiming(S, E, at("2026-11-30T21:00:00+08:00"))).toEqual({
      state: "live",
      when: "Ends Tue Dec 22, 03:59",
      left: "21d 6h left",
    });
  });

  it("counts down to the opening before it opens", () => {
    expect(guideTiming(S, E, at("2026-11-18T04:00:00+08:00"))).toEqual({
      state: "soon",
      when: "Opens Thu Nov 19, 04:00",
      left: "in 1d",
    });
    expect(guideTiming(S, E, at(S) - 1).state).toBe("soon");
  });

  it("is live from the opening minute to the last millisecond", () => {
    expect(guideTiming(S, E, at(S)).state).toBe("live");
    expect(guideTiming(S, E, at(E) - 1)).toMatchObject({ state: "live", left: "1m left" });
  });

  it("closes at the end", () => {
    expect(guideTiming(S, E, at(E))).toEqual({ state: "ended", when: "Ended Tue Dec 22", left: "Closed" });
  });
});

describe("spyIndex", () => {
  const page = { line: 160, viewH: 800, docH: 4000 };

  it("lights the first chip at the top of the page", () => {
    expect(spyIndex({ ...page, tops: [500, 1500, 2500], scrollY: 0 })).toBe(0);
  });

  it("lights the last heading that has passed the line", () => {
    expect(spyIndex({ ...page, tops: [-800, 120, 2000], scrollY: 1200 })).toBe(1);
  });

  it("lights the last chip at the bottom, even when its heading is below the line", () => {
    expect(spyIndex({ ...page, tops: [-2000, -900, 400], scrollY: 3200 })).toBe(2);
  });

  it("keeps the first chip on a short page that hasn't scrolled", () => {
    expect(spyIndex({ ...page, tops: [100, 400, 600], scrollY: 0, docH: 700 })).toBe(0);
  });

  it("copes with no headings", () => {
    expect(spyIndex({ ...page, tops: [], scrollY: 300 })).toBe(0);
  });
});

describe("chipGroups", () => {
  it("folds consecutive sections with one chip into one chip", () => {
    expect(
      chipGroups([
        { id: "first-week", chip: "First week" },
        { id: "milestones", chip: "First week" },
        { id: "convene", chip: "Convene" },
      ]),
    ).toEqual([
      { id: "first-week", chip: "First week", ids: ["first-week", "milestones"] },
      { id: "convene", chip: "Convene", ids: ["convene"] },
    ]);
  });
  it("keeps a chip used again later as its own group", () => {
    expect(chipGroups([{ id: "a", chip: "X" }, { id: "b", chip: "Y" }, { id: "c", chip: "X" }]).map((g) => g.id)).toEqual(["a", "b", "c"]);
  });
  it("leaves every existing guide with one chip per section", () => {
    for (const g of [effigy, matrix, lahai, solaris, wastes]) expect(chipGroups(g.sections)).toHaveLength(g.sections.length);
  });
});

describe("chipScrollLeft", () => {
  it("brings the lit chip to 16px from the row's left edge on a phone", () => {
    expect(chipScrollLeft({ scrollLeft: 0, rowLeft: 0, chipLeft: 200 })).toBe(184);
  });
  it("ignores where the centred row sits on a wide window", () => {
    // 1280 wide: the 640px row starts at 320. The lit first chip was scrolled
    // 115px out of view to the left; the row must come back to its start.
    expect(chipScrollLeft({ scrollLeft: 131, rowLeft: 320, chipLeft: 205 })).toBe(0);
    expect(chipScrollLeft({ scrollLeft: 0, rowLeft: 320, chipLeft: 620 })).toBe(284);
  });
  it("adds to what the row has already scrolled", () => {
    expect(chipScrollLeft({ scrollLeft: 100, rowLeft: 0, chipLeft: 300 })).toBe(384);
  });
  it("never goes below 0", () => {
    expect(chipScrollLeft({ scrollLeft: 0, rowLeft: 320, chipLeft: 330 })).toBe(0);
  });
});

describe("reward groups", () => {
  const row = (astrite: number) => ({ value: "4,800", unit: "points", astrite, rest: "Shell Credit ×60,000" });

  it("totals the Astrite for the heading", () => {
    const g: RewardGroup = { head: "Stability Accords", rows: [row(50), row(50), row(50)] };
    expect(groupAstrite(g)).toBe(150);
    expect(groupSub(g)).toBe("150 Astrite");
  });

  it("keeps a heading's own note, and shows nothing for a group with no Astrite", () => {
    expect(groupSub({ head: "Encrypted Data shop", sub: "Wiped Dec 22", rows: [row(0)] })).toBe("Wiped Dec 22");
    expect(groupSub({ head: "Shop", rows: [row(0)] })).toBe("");
  });

  it("writes big totals with a thousands comma", () => {
    expect(groupSub({ head: "All", rows: [row(1000), row(200)] })).toBe("1,200 Astrite");
  });
});

describe("splitLinks", () => {
  it("turns [label](href) into links, site and outside", () => {
    expect(splitLinks("See [Teams](/teams) and [the clear](https://www.youtube.com/watch?v=RIq__HS370k).")).toEqual([
      { text: "See " },
      { text: "Teams", href: "/teams", external: false },
      { text: " and " },
      { text: "the clear", href: "https://www.youtube.com/watch?v=RIq__HS370k", external: true },
      { text: "." },
    ]);
  });

  it("keeps a link to anywhere else as its plain label", () => {
    expect(splitLinks("[bad](javascript:alert(1))")).toEqual([{ text: "bad" }]);
    expect(splitLinks("[bad](http://example.com)")).toEqual([{ text: "bad" }]);
    expect(splitLinks("[bad](//evil.example)")).toEqual([{ text: "bad" }]);
    expect(splitLinks("[bad](/\\evil.example)")).toEqual([{ text: "bad" }]);
  });

  it("leaves stray brackets alone", () => {
    expect(splitLinks("a [b] c")).toEqual([{ text: "a [b] c" }]);
    expect(splitLinks("[open(")).toEqual([{ text: "[open(" }]);
    expect(splitLinks("")).toEqual([]);
  });
});

describe("faces", () => {
  it("finds a face by slug, cropped from the character icon", () => {
    expect(faceFor("luuk-herssen")).toEqual({
      slug: "luuk-herssen",
      name: "Luuk Herssen",
      element: "Spectro",
      color: "#efc84d",
      src: "/images/chars/luuk-herssen.webp",
      href: "/characters/luuk-herssen",
    });
    expect(faceFor("yangyang-xuanling")?.name).toBe("Yangyang Xuanling");
  });

  it("has no face for a slug the data doesn't know", () => {
    expect(faceFor("nobody")).toBeNull();
    expect(Object.keys(facesFor(["hsin", "nobody", "hsin"]))).toEqual(["hsin"]);
  });
});

/* ---------- the checker ---------- */

const valid = (): Guide => ({
  title: "Endstate Matrix",
  sub: "Adversity Vanguard, Phase IV.",
  quest: { id: "matrix", period: "phase" },
  facts: [
    { value: "400", text: "Astrite a phase." },
    { value: "Dec 22", text: "The cycle ends." },
    { value: "24", text: "Crests to unlock." },
    { value: "5,000", text: "points a team." },
  ],
  sections: [
    { id: "how", chip: "How it works", title: "How it works", kind: "rows", rows: [{ lead: "Vigor", text: "Each fights once." }], note: "See [Teams](/teams)." },
    {
      id: "teams",
      chip: "Teams",
      title: "Teams",
      kind: "teams",
      groups: [{ head: "General", rows: [{ why: "No conditions.", faces: ["hsin", "lily", "suoming"] }] }],
    },
  ],
  sources: "Sources: Game8.",
});
const known = {
  faces: new Set(["hsin", "lily", "suoming"]),
  quests: new Set(["matrix"]),
  routes: new Set(["/", "/teams", "/events"]),
};

describe("checkGuide", () => {
  it("passes a sound guide", () => {
    expect(checkGuide(valid(), known)).toEqual([]);
  });

  it("collects the face slugs a guide's teams use", () => {
    expect(guideFaceSlugs(valid())).toEqual(["hsin", "lily", "suoming"]);
  });

  const broken = (change: (g: Guide) => void) => {
    const g = valid();
    change(g);
    return checkGuide(g, known);
  };

  it("catches two sections with one id", () => {
    expect(broken((g) => (g.sections[1].id = "how"))).toEqual(["two sections use the id how"]);
  });

  it("catches an id that can't be a link target", () => {
    expect(broken((g) => (g.sections[0].id = "How it"))).toEqual(['section id "How it" must be lowercase letters, digits and dashes']);
  });

  it("gives the footer #sources unless a section owns it, so old links to a guide's sources land", () => {
    expect(footerId(valid())).toBe("sources");
    expect(footerId({ ...valid(), sections: [{ ...valid().sections[0], aliases: ["sources"] }] })).toBeUndefined();
    expect(footerId(leaks)).toBeUndefined();
    const page = readFileSync("components/guide/GuidePage.tsx", "utf8");
    expect(page).toMatch(/<footer className="gd-foot" id=\{footerId\(guide\)\}/);
  });

  it("catches an old id that another section already uses", () => {
    expect(broken((g) => (g.sections[1].aliases = ["how"]))).toEqual(["two sections use the id how"]);
  });

  it("catches an old id that can't be a link target", () => {
    expect(broken((g) => (g.sections[0].aliases = ["Great Rover"]))).toEqual(['section id "Great Rover" must be lowercase letters, digits and dashes']);
  });

  it("catches a link that won't work", () => {
    expect(broken((g) => (g.sources = "See [x](http://example.com), [y](teams) and [z](mailto:a@b.c)."))).toEqual([
      "a link that won't work: [x](http://example.com)",
      "a link that won't work: [y](teams)",
      "a link that won't work: [z](mailto:a@b.c)",
    ]);
  });

  it("catches a chip too long for the row", () => {
    expect(broken((g) => (g.sections[0].chip = "How it all works out"))).toEqual(['chip "How it all works out" is over 14 characters']);
  });

  const withSwitch = (ids: string[]) =>
    broken((g) => {
      g.sections.push({
        id: "pick",
        chip: "What to pick",
        title: "What to pick",
        kind: "switch",
        options: ids.map((id) => ({ id, label: id, rows: [{ lead: "A", text: "B." }] })),
      });
    });

  it("passes a switch of two to four options", () => {
    expect(withSwitch(["a", "b"])).toEqual([]);
    expect(withSwitch(["a", "b", "c", "d"])).toEqual([]);
  });

  it("catches a switch with too few or too many options", () => {
    expect(withSwitch(["a"])).toEqual(["the switch in What to pick has 1 option; it needs 2 to 4"]);
    expect(withSwitch(["a", "b", "c", "d", "e"])).toEqual(["the switch in What to pick has 5 options; it needs 2 to 4"]);
  });

  it("catches two switch options with one id", () => {
    expect(withSwitch(["a", "a"])).toEqual(["two options in What to pick use the id a"]);
  });

  const withBuild = (costs: number[]) =>
    broken((g) => {
      g.sections.push({
        id: "sets",
        chip: "Sets",
        title: "Sets",
        kind: "sets",
        sets: [
          {
            id: "a",
            name: "Set A",
            icon: "/a.webp",
            role: "Carry",
            twoPc: "One.",
            fivePc: "Two.",
            faces: ["hsin"],
            text: "Who.",
            builds: [{ main: "Echo", slots: costs.map((cost) => ({ cost: cost as 1 | 3 | 4, stat: "ATK%" })), subs: "Crit." }],
          },
        ],
      });
    });

  it("passes a set build of five slots that costs 12", () => {
    expect(withBuild([4, 3, 3, 1, 1])).toEqual([]);
    expect(withBuild([3, 4, 3, 1, 1])).toEqual([]);
  });

  it("catches a set build with the wrong slots or cost", () => {
    expect(withBuild([4, 3, 3, 1])).toEqual(["a build for Set A has 4 slots; it needs 5", "a build for Set A costs 11; the cap is 12"]);
    expect(withBuild([4, 4, 3, 1, 1])).toEqual(["a build for Set A costs 13; the cap is 12"]);
  });

  it("writes a build's layout main slot first", () => {
    const slots = [3, 4, 3, 1, 1].map((cost) => ({ cost: cost as 1 | 3 | 4, stat: "ATK%" }));
    expect(buildLayout({ main: "Formrender", slots, subs: "Crit." })).toBe("3-4-3-1-1");
  });

  const claim: GuideClaim = { lead: "She opens 4.0.", text: "Every roadmap puts her first.", tag: "Repeated leak" };
  const media = { src: "/a.webp", alt: "A", width: 2, height: 3, spoiler: true };
  const withSection = (s: GuideSection, files: (src: string) => boolean = () => true) => {
    const g = valid();
    g.sections.push(s);
    return checkGuide(g, { ...known, files });
  };
  const withClaims = (claims: GuideClaim[], files?: (src: string) => boolean) =>
    withSection({ id: "anna", chip: "Anna", title: "Anna", kind: "claims", claims }, files);

  it("passes claims with a lead, a leak tag and an image that exists", () => {
    expect(withClaims([{ ...claim, media }])).toEqual([]);
  });

  it("catches a claim with no lead", () => {
    expect(withClaims([{ ...claim, lead: " " }])).toEqual(["a claim in Anna has no lead"]);
  });

  it("catches a claim tagged outside the leak tags", () => {
    expect(withClaims([{ ...claim, tag: "Rumor" as LeakTag }])).toEqual(['the claim "She opens 4.0." has the tag "Rumor", not a leak tag']);
  });

  it("catches a claim's image missing from public/", () => {
    expect(withClaims([{ ...claim, media }], () => false)).toEqual(["no file in public/ for /a.webp"]);
  });

  it("catches a card whose art is missing from public/, and lets a plain card through", () => {
    const cards = [
      { name: "Anna", art: "/b.webp", alt: "Anna", element: "Fusion", lines: [] },
      { name: "Amethyst", art: null, alt: "", element: null, lines: [] },
    ];
    expect(withSection({ id: "cast", chip: "Cast", title: "Cast", kind: "cards", cards }, (src) => src !== "/b.webp")).toEqual([
      "no file in public/ for /b.webp",
    ]);
  });

  it("catches a link in the sub, which the header prints as plain text", () => {
    expect(
      broken((g) => {
        g.sub = "See [Teams](/teams) first.";
      }),
    ).toEqual(["the sub prints plain text, so it can't hold the link [Teams](/teams)"]);
  });

  it("wants exactly four facts", () => {
    expect(broken((g) => g.facts.pop())).toEqual(["a guide has 4 facts, this one has 3"]);
  });

  it("catches a face the data doesn't know", () => {
    expect(
      broken((g) => {
        const s = g.sections[1];
        if (s.kind === "teams") s.groups[0].rows[0].faces[2] = "nobody";
      }),
    ).toEqual(["no character for the face nobody"]);
  });

  it("wants three faces in a team", () => {
    expect(
      broken((g) => {
        const s = g.sections[1];
        if (s.kind === "teams") s.groups[0].rows[0].faces.pop();
      }),
    ).toEqual(["a team in Teams has 2 faces, not 3"]);
  });

  it("catches an em dash, a middle dot or an arrow anywhere", () => {
    expect(broken((g) => (g.sub = "Phase IV — the last"))).toEqual(['an em dash in "Phase IV — the last"']);
    expect(broken((g) => (g.facts[0].text = "Astrite · a phase"))).toEqual(['a middle dot in "Astrite · a phase"']);
    expect(broken((g) => (g.sources = "See Teams →"))).toEqual(['an arrow in "See Teams →"']);
  });

  it("catches a tick on an event that isn't a quest event", () => {
    expect(broken((g) => (g.quest = { id: "nope", period: "event" }))).toEqual(["nope is not a quest event"]);
  });

  it("catches a link to a page that doesn't exist", () => {
    expect(broken((g) => (g.sections[0].note = "See [Nope](/nope#x)."))).toEqual(["a link points at a page that doesn't exist: /nope#x"]);
  });

  it("with a lands check, catches a link to a spot the page doesn't draw", () => {
    const g = valid();
    g.sections[0].note = "See [Teams](/teams#nope) and [Wastes](/teams#wastes).";
    const lands = (href: string) => href !== "/teams#nope";
    expect(checkGuide(g, { ...known, lands })).toEqual(["a link points at a spot that doesn't exist: /teams#nope"]);
    expect(checkGuide(g, known)).toEqual([]);
  });
});
