import { formatServerDate, formatServerDay } from "@/lib/dates";
import type { Guide, TeamRow } from "@/lib/guide";
import { buildTeamsModel, type Team } from "@/lib/teams";

/* The Whimpering Wastes guide's content, drawn by components/guide/GuidePage.
   The cycle (dates, tokens, teams) comes from data/teams.json, the same
   numbers /teams reads, farmed fresh after every Respawning Waters reset. */

const W = buildTeamsModel().wastes;

/** The farmed copy is written for /teams; the guides take no em dashes. */
const plain = (text: string) => text.replace(/\s*\u2014\s*/g, ": ");

const teamRow = (t: Team): TeamRow => ({
  name: t.variant ? `${t.name} (${t.variant})` : t.name,
  ...(t.badge ? { tag: t.badge.text } : {}),
  why: plain(t.how),
  faces: t.members.map((m) => m.slug),
});

/** The page's meta description, dated from the farmed cycle. */
export const description = `Wuthering Waves Whimpering Wastes: the Respawning Waters cycle (${formatServerDay(W.resetStart)} to ${formatServerDate(W.resetEnd)}), Golden Tokens, 800 Astrite per cycle, and best Infinite Torrents teams.`;

export const guide: Guide = {
  title: "Whimpering Wastes",
  sub: "A score-attack endgame on the waters of Rinascita. The last six stages reset every 28 days with new Golden Tokens.",
  facts: [
    { value: "800", text: "Astrite every 28-day cycle, plus 800 once from Forbidden Waters." },
    { value: formatServerDay(W.resetEnd), text: "This cycle ends at 04:00 server time." },
    { value: "30", text: "Union Level unlocks it." },
    { value: "12", text: "stages. You clear the first 6 once; the last 6 reset every cycle." },
  ],
  sections: [
    {
      id: "cycle",
      chip: "This cycle",
      title: "This cycle",
      intro: `This cycle began ${formatServerDay(W.resetStart)}. ${plain(W.resetLine)}`,
      kind: "rows",
      rows: [
        {
          lead: "1st half",
          text: "Starts with Concerto Energy restored to 100%. Enemies: Abyssal Gladius, Calcified Junrock, Glacio Predator and Roseshroom.",
        },
        {
          lead: "2nd half",
          text: "Starts with Resonance Energy restored to 100%. Enemies: Abyssal Gladius, Calcified Junrock, Glacio Dreadmane and Mining Drone.",
        },
      ],
    },
    {
      id: "how",
      chip: "How it works",
      title: "How it works",
      intro: "The mode itself is permanent. Its 12 stages sit in three areas.",
      kind: "rows",
      rows: [
        {
          lead: "Forbidden Waters (stages 1–6)",
          tag: "One-time",
          text: "The permanent half of the mode. Clear each stage once, bank the rewards, and it never resets. Nothing here is on a timer.",
        },
        {
          lead: "Respawning Waters: Chasm (stages 7–11)",
          tag: "Every 28 days",
          text: "Five score stages that refresh each cycle. Your score follows your clear speed, and the point milestones pay out again every reset.",
        },
        {
          lead: "Respawning Waters: Infinite Torrents (stage 12)",
          tag: "Every 28 days",
          text: "The final stage, and the one the teams below are built for. Two halves, each fought with its own team of three, chasing the highest score before the timer ends.",
        },
      ],
      note: "Every stage is scored on clear speed: faster clears earn more points, and points pay out at set milestones. Before a stage you pick Golden Tokens, strong buffs tied to mechanics like Havoc Bane or Echo Skill damage. The tokens change every cycle, which is why the best teams change with them. In Infinite Torrents, tokens have unlimited uses, so the whole run is about building around this cycle's set.",
    },
    {
      id: "rewards",
      chip: "Rewards",
      title: "Rewards",
      intro: "800 Astrite refreshed every 28-day cycle, and 1,600 the first time you clear everything, counting the one-time Forbidden Waters.",
      kind: "rewards",
      groups: [
        {
          head: "Every cycle",
          rows: [
            { value: "7–11", unit: "Chasm stages", astrite: 625, rest: "" },
            { value: "12", unit: "Infinite Torrents", astrite: 175, rest: "" },
          ],
        },
        {
          head: "Once",
          rows: [{ value: "1–6", unit: "Forbidden Waters", astrite: 800, rest: "if you've never cleared them" }],
        },
      ],
      note: "Milestones also pay Shell Credit, tuners and upgrade materials.",
    },
    {
      id: "tokens",
      chip: "Tokens",
      title: "Golden Tokens",
      intro: "This reset's big buffs, then the final stage's own effect.",
      kind: "rows",
      rows: [
        ...W.tokens.map((t) => ({ lead: t.name, tag: "Golden Token", text: plain(t.text) })),
        { lead: "Infinite Torrents", tag: "Stage effect", text: plain(W.stageEffect) },
      ],
      note: plain(W.harder.text),
    },
    {
      id: "teams",
      chip: "Teams",
      title: "Best teams",
      intro: `${plain(W.teamsLine)} Each team lists its main damage dealer first, then the sub-DPS and the support.`,
      kind: "teams",
      groups: W.halves.map((h) => ({ head: h.name, rows: h.teams.map(teamRow) })),
      note: "The same teams, with roster filtering and every other endgame mode, are on [Teams](/teams#wastes). For the boss-rush mode, see the [Endstate Matrix guide](/endstate-matrix).",
    },
  ],
  sources:
    "Sources: cycle data farmed Dec 22, 2026 from Game8 Version 4.0 Whimpering Wastes pages; reset dates and all three token effects cross-checked against genshin-builds Season 25 data. Enemy lineups and teams are Game8 only so far, and its resistance warning conflicts with itself, so the conflict is labelled above rather than settled.",
};
