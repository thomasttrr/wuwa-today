import { formatServerDate, formatServerDay } from "@/lib/dates";
import type { Guide, GuideRow, TeamRow } from "@/lib/guide";
import { buildTeamsModel, type Team, type Tower } from "@/lib/teams";

/* The Tower of Adversity guide's content, drawn by components/guide/GuidePage.
   The cycle (dates, tower effects, teams) comes from data/teams.json, the
   same numbers /teams reads, farmed fresh after every Hazard Zone reset. */

const T = buildTeamsModel().tower;

/** The farmed copy is written for /teams; the guides take no em dashes. */
const plain = (text: string) => text.replace(/\s*\u2014\s*/g, ": ");

const teamRow = (t: Team): TeamRow => ({
  name: t.variant ? `${t.name} (${t.variant})` : t.name,
  ...(t.badge ? { tag: t.badge.text } : {}),
  why: plain(t.how),
  faces: t.members.map((m) => m.slug),
});

const towerHead = (tw: Tower) =>
  tw.floors ? `${tw.name}: ${tw.floors}` : `${tw.name} (${tw.position.toLowerCase()})`;

const resistLine = (tw: Tower) =>
  tw.resist
    .map((r) =>
      r.elements.length
        ? `${r.label}: bosses resist ${r.elements.join(" and ")}`
        : `${r.label}: no boss resistance`,
    )
    .join(". ");

const towerRow = (tw: Tower): GuideRow => ({
  lead: towerHead(tw),
  text: `${tw.effects.join(" ")} ${resistLine(tw)}.`,
});

/** The page's meta description, dated from the farmed cycle. */
export const description = `Wuthering Waves Tower of Adversity: the Hazard Zone cycle (${formatServerDay(T.resetStart)} to ${formatServerDate(T.resetEnd)}), 800 Astrite per cycle, tower effects, and the best teams for every tower.`;

export const guide: Guide = {
  title: "Tower of Adversity",
  sub: "The original endgame: three towers of boss fights in the Hazard Zone. Its effects and enemies reset every 28 days, and a full clear pays 800 Astrite a cycle.",
  facts: [
    { value: "800", text: "Astrite every 28-day cycle from a full Hazard Zone clear." },
    { value: formatServerDay(T.resetEnd), text: "This cycle ends at 04:00 ET on this date, when the Hazard Zone resets." },
    { value: "15", text: "Union Level unlocks it, through the Alone in the Abyss quest." },
    { value: "4+", text: "different teams needed for a full clear. Vigor stops one team from clearing everything." },
  ],
  sections: [
    {
      id: "cycle",
      chip: "This cycle",
      title: "This cycle",
      intro: `The cycle below began ${formatServerDay(T.resetStart)}. ${plain(T.resetLine)}`,
      kind: "rows",
      rows: T.towers.map(towerRow),
      note: plain(T.notes[0]),
    },
    {
      id: "how",
      chip: "How it works",
      title: "How it works",
      intro:
        "The mode is permanent and sits in zones of rising difficulty. Only one of them is on a timer.",
      kind: "rows",
      rows: [
        {
          lead: "Stable and Experiment Zones",
          tag: "One-time",
          text: "The permanent zones. The same three towers at lower difficulty: clear them once, bank the rewards, and they never reset.",
        },
        {
          lead: "Hazard Zone",
          tag: "Every 28 days",
          text: "The recurring endgame. Resonant Tower on the left, Hazard Tower in the middle, Echoing Tower on the right, four floors each. Every reset brings new effects and new enemies, and the rewards pay out again.",
        },
        {
          lead: "Vigor",
          text: plain(T.notes[1]),
        },
      ],
      note: "Each floor is a boss fight against the clock: clear it inside the time limit for the full Crest reward. The middle Hazard Tower's last two floors are the cycle's real damage check, and the teams below are built for them.",
    },
    {
      id: "rewards",
      chip: "Rewards",
      title: "Rewards",
      intro:
        "800 Astrite refreshed every 28-day cycle, paid for Crests across the Hazard Zone's twelve floors.",
      kind: "rows",
      rows: [
        {
          lead: "Hazard Zone full clear",
          tag: "Every cycle",
          text: "800 Astrite per cycle, plus Hazard Records for the Adversity Exchange: tuners, upgrade materials and Shell Credit.",
        },
        {
          lead: "Stable and Experiment Zones",
          tag: "Once",
          text: "Astrite and materials the first time you clear them. Worth doing once; nothing there comes back.",
        },
      ],
    },
    {
      id: "keep-out",
      chip: "Watch out",
      title: "Where teams struggle",
      intro: "This cycle's resistances push some elements out of some towers. Send each element where it is welcome.",
      kind: "rows",
      rows: T.keepOut.map((k) => ({ lead: `${k.element} teams`, text: plain(k.text) })),
    },
    {
      id: "teams",
      chip: "Teams",
      title: "Best teams",
      intro:
        "This cycle's teams, tower by tower. Each team lists its main damage dealer first, then the sub-DPS and the support.",
      kind: "teams",
      groups: T.towers.map((tw) => ({ head: towerHead(tw), rows: tw.teams.map(teamRow) })),
      note: "The same teams, with roster filtering and every other endgame mode, are on [Teams](/teams#tower). For the score-attack mode, see the [Whimpering Wastes guide](/whimpering-wastes), and for the boss rush, the [Endstate Matrix guide](/endstate-matrix).",
    },
  ],
  sources:
    "Sources: Season 43 cycle December 7, 2026 to January 4, 2027, checked December 22, 2026. Dates cross-checked across GachaFlex and genshin-builds; tower effects checked against in-game screenshots from December 7 to 22; per-tower teams are Game8 only so far. Hazard Floors 3 and 4 effect text is not yet verified, so its numbers are left out rather than guessed.",
};
