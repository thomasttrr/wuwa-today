import { banners, eventById } from "@/lib/data";
import { formatServerDay } from "@/lib/dates";
import type { Guide, TeamRow } from "@/lib/guide";

/* The Endstate Matrix guide's content, drawn by components/guide/GuidePage.
   Phase IV's dates come from data/events.json; everything else was checked
   against the live phase on Nov 29, 2026. */

const PHASE = eventById("endstate-matrix-adversity-vanguard");
const END_DAY = formatServerDay(PHASE.endsAt!); // "Dec 22"
const OPEN_DAY = formatServerDay(PHASE.startsAt); // "Nov 19"
/** 3.8's launch: its first banner's start. */
const LAUNCH_DAY = formatServerDay(banners.filter((b) => b.version === "3.8").map((b) => b.startsAt).sort()[0]); // "Nov 12"

const team = (faces: [string, string, string], why?: string): TeamRow => (why ? { why, faces } : { faces });

export const guide: Guide = {
  title: "Endstate Matrix",
  sub: "The boss-rush endgame. Adversity Vanguard, Phase IV: the last phase of the cycle.",
  quest: { id: "endstate-matrix-adversity-vanguard", period: "phase" },
  facts: [
    { value: "400", text: "Astrite for clearing the phase. Rewards reset each phase, not each week." },
    { value: END_DAY, text: "Encrypted Data is wiped when the cycle ends. Spend it first." },
    { value: "24", text: "Tower of Adversity Crests to unlock, plus 3,500 points in Whimpering Wastes." },
    { value: "5,000", text: "points per team is the pace to aim for. Boss health carries over." },
  ],
  sections: [
    {
      id: "how",
      aliases: ["phase"],
      chip: "How it works",
      title: "How it works",
      kind: "rows",
      rows: [
        {
          lead: "The unlock",
          text: "Earn 24 Crests in Tower of Adversity and 3,500 points in Whimpering Wastes' Infinite Torrents, each inside one phase of that mode. After that the Matrix stays open.",
        },
        {
          lead: "Two zones",
          text: "Stability Accords is one round of up to 3 teams. Singularity Expansion lets you field as many teams as you need across rounds that get harder. From Round 2 it adds infections, and rounds score ×1.15 and ×1.25.",
        },
        {
          lead: "Health carries over",
          text: "A boss keeps the damage your earlier teams dealt, so a team that falls short still helps the next one. A deep roster pays here.",
        },
        {
          lead: "Vigor",
          text: "Every Resonator has 1 Vigor and spends it by fighting. Healers and supports have 2, so they can fight twice. One Emergency Resonator each phase gets 1 more. Weapons and Echo sets stay locked to each Resonator for the run.",
        },
        {
          lead: "Phases",
          text: `A phase opens 7 days after a version update, at 04:00 server time. Phase IV opened ${OPEN_DAY}, 7 days after 3.8 launched ${LAUNCH_DAY}, as the three phases before it did. Rewards and phase tasks reset with each new phase, and there is one phase per version. Some seller blogs say weekly; Game8 and SenseOS, working from Kuro's own text, both say per phase.`,
        },
      ],
      note: "New in 3.8: you can swap Resonators within your team before a challenge starts. Tower of Adversity and Whimpering Wastes got the same change.",
    },
    {
      id: "rewards",
      chip: "Rewards",
      title: "Rewards",
      intro: "The same table in every phase of the cycle, checked against Kuro's reward pictures. With the other endgame modes, a version's endgame pays 2,000 Astrite: Tower of Adversity 800, Whimpering Wastes 800 and the Matrix 400.",
      kind: "rewards",
      groups: [
        {
          head: "Stability Accords",
          rows: [
            { value: "4,800", unit: "points", astrite: 50, rest: "Premium Resonance Potion ×5, Shell Credit ×60,000" },
            { value: "7,200", unit: "points", astrite: 50, rest: "Premium Energy Core ×5, Shell Credit ×80,000" },
            { value: "10,000", unit: "points", astrite: 50, rest: "Premium Sealed Tube ×5, Shell Credit ×100,000" },
          ],
        },
        {
          head: "Singularity Expansion",
          rows: [
            { value: "12,000", unit: "points", astrite: 50, rest: "Premium Resonance Potion ×5, Shell Credit ×60,000" },
            { value: "16,000", unit: "points", astrite: 50, rest: "Premium Energy Core ×5, Shell Credit ×80,000" },
            { value: "21,000", unit: "points", astrite: 50, rest: "Echo Modifier ×5, Shell Credit ×120,000" },
            { value: "5,000", unit: "with 3 teams", astrite: 50, rest: "Premium Sealed Tube ×15, Shell Credit ×150,000" },
            { value: "5,000", unit: "with 4 teams", astrite: 50, rest: "Echo Modifier ×5, Shell Credit ×150,000" },
            { value: "37,000", unit: "points", astrite: 0, rest: "Premium Tuner ×100, Premium Sealed Tube ×15" },
            { value: "58,000", unit: "points", astrite: 0, rest: "The timed title “Until We Meet Again” and the Rainbow Crown medal" },
            { value: "5,000", unit: "with 6 teams", astrite: 0, rest: "Morphable Overlord Class Echo ×30, Premium Enclosure Tank ×20" },
          ],
        },
        {
          head: "Encrypted Data shop",
          sub: `Wiped ${END_DAY}`,
          rows: [
            { value: "100", unit: "Data", astrite: 0, rest: "The sigil “Past the Endstate: Adversity Vanguard”" },
            { value: "200", unit: "Data", astrite: 0, rest: "Premium Tuner ×300" },
            { value: "400", unit: "Data", astrite: 0, rest: "The weapon projection “Blade of a Thousand Arts”" },
          ],
        },
      ],
      note: `Phase and cycle tasks pay the Encrypted Data. Medals run alongside: Singularity medals from B at 12,000 points up to the Rainbow Crown at 58,000, and cycle medals for finishing 7 Challenge Tasks and for finishing them all. Kuro's 3.8 patch notes end the cycle on ${END_DAY} at 03:59. Unspent Data is wiped, the sigil and the projection can't be earned after, and no third cycle has been announced.`,
    },
    {
      id: "circuits",
      chip: "Circuits",
      title: "Power Circuits",
      intro: "Each stage's buff pays for a certain kind of team, so bring the team the circuit wants, not just your strongest three. Checked against the live Phase IV on Nov 29, 2026 (Game8's stage guide, updated Nov 19). The names match last phase's, but the effects changed, so last phase's team logic doesn't carry over.",
      kind: "rows",
      rows: [
        {
          lead: "General Enhancement",
          text: "Enemies take 20% more total damage, and 20% more Resonance Liberation damage. No conditions, so any strong team works, and Liberation-heavy teams get the most from it.",
        },
        {
          lead: "Enhancement: Negative Status",
          text: "Enemies with a Negative Status take 25% more total damage for 30s, and Glacio Chafe damage against them rises 80%. This phase's status is Glacio Chafe, Hiyuki's ground.",
        },
        {
          lead: "Basic DMG Enhancement",
          text: "Gaining a Shield raises your total damage by 25% for 2s. Echo damage rises 65%, and a Unison Response adds 55% total damage for 30s. That's three kinds of team in one circuit: Echo, Unison and shield teams.",
        },
        {
          lead: "Enhancement: Tune Break",
          text: "Inflicting Tunability-Shifting gives the whole team 25% more total damage for 30s. Dealing Tune Rupture damage gives that Resonator 30% more for 30s. This phase it leans Tune Rupture, Aemeath's ground.",
        },
      ],
    },
    {
      id: "bosses",
      aliases: ["board"],
      chip: "Bosses",
      title: "Bosses",
      intro: "Both zones run these bosses in this order. This is Phase IV's board, checked against the live phase.",
      kind: "list",
      rows: [
        {
          lead: "Feilian Beringal",
          tag: "Resists Aero",
          element: "Aero",
          text: "Takes 20% less damage overall, but each Tune Break landed on it makes it take 12.5% more for the rest of the fight, stacking 4 times. Beating any boss on this board makes your team immune to damage and interruption for 15s.",
        },
        {
          lead: "Denia",
          tag: "Resists Fusion",
          element: "Fusion",
          text: "Takes 25% more total damage from every Negative Status, Glacio Chafe most of all, and 30% more for 15s after Frostbind lands on her.",
        },
        {
          lead: "Crownless",
          tag: "Resists Havoc",
          element: "Havoc",
          text: "Takes 40% more total damage for 30s from whoever triggers a Unison Response on it.",
        },
        {
          lead: "Sigillum",
          tag: "Resists Spectro",
          element: "Spectro",
          text: "Takes 25% less damage overall. Echo Skill hits stack Off Course on it: 10% more damage taken per stack, up to 5, and another 30% at full stacks. Echoes with the same name only count once.",
        },
        {
          lead: "Matrix Mimic",
          tag: "Resists none",
          text: "Singularity Expansion only, and equal to every element. Damage to it scores 1.1× points, beating it pays 1,000 more, and a kill makes your team immune to damage and interruption for 15s.",
        },
      ],
      note: "The October leaks named this board for Phase IV, and the live phase matched. Their phase tasks, 15,000 Singularity points with a team that includes Lily and beating Denia three times, are part of the same picture.",
    },
    {
      id: "teams",
      chip: "Teams",
      title: "Teams for Phase IV",
      intro: "Game8's rated teams for Phase IV, by the circuit they run. Phase III's lists are gone: the circuits changed too much. Each Resonator fights once and healers and supports twice, so swap out anyone you've already used. Shorekeeper is Game8's usual stand-in for a support.",
      kind: "teams",
      groups: [
        {
          head: "General Enhancement",
          rows: [
            team(["iuno", "lynae", "shorekeeper"]),
            team(["xiangli-yao", "yinlin", "shorekeeper"]),
            team(["calcharo", "yinlin", "shorekeeper"]),
            team(["carlotta", "zhezhi", "buling"]),
            team(["jinhsi", "zhezhi", "shorekeeper"]),
            team(["changli", "brant", "lupa"]),
            team(["lingyang", "zhezhi", "shorekeeper"]),
            team(["camellya", "roccia", "shorekeeper"]),
          ],
        },
        {
          head: "Enhancement: Negative Status",
          rows: [
            team(["hiyuki", "lucilla", "chisa"], "Game8's top pick, built for Glacio Chafe."),
            team(["hsin", "electro-rover", "suisui"], "Built for Electro Flare."),
            team(["yangyang-xuanling", "chisa", "suisui"]),
            team(["aemeath", "denia", "chisa"]),
            team(["zani", "phoebe", "shorekeeper"]),
            team(["phoebe", "spectro-rover", "shorekeeper"]),
            team(["cartethyia", "ciaccona", "chisa"]),
          ],
        },
        {
          head: "Basic DMG Enhancement",
          rows: [
            team(["hsin", "suoming", "lily"], "The Unison team."),
            team(["jingran", "iuno", "shorekeeper"]),
            team(["augusta", "iuno", "shorekeeper"]),
            team(["sigrika", "qiuyuan", "lily"]),
            team(["phrolova", "cantarella", "qiuyuan"]),
            team(["galbrena", "qiuyuan", "lily"]),
          ],
        },
        {
          head: "Enhancement: Tune Break",
          rows: [
            team(["aemeath", "lynae", "mornye"], "Game8's pick for Tune Rupture."),
            team(["qingxiao", "denia", "mornye"]),
            team(["luuk-herssen", "denia", "mornye"]),
            team(["lucy", "rebecca", "mornye"]),
          ],
        },
      ],
      note: "A recorded full clear backs the shape of these lists: 137,809 points across 9 teams in Round 3, with healers spread across them. It was Phase III's: Phrolova, Cantarella and Buling; Galbrena, Lupa and Shorekeeper; Hiyuki, Lucilla and Suisui; Luuk, Lynae and Verina; Jingran, Mortefi and Verina; Aemeath, Lynae and Mornye; Qingxiao, Denia and Mornye; Yangyang Xuanling, Chisa and Suisui; Hsin, Suoming and Shorekeeper. The shape still holds for Phase IV. [Watch the clear](https://www.youtube.com/watch?v=RIq__HS370k)",
    },
    {
      id: "bonuses",
      chip: "Bonuses",
      title: "Cycle bonuses",
      intro: "These run for the whole Adversity Vanguard cycle, on top of each stage's circuit.",
      kind: "rows",
      rows: [
        {
          lead: "12 enhanced Resonators",
          text: "Twelve Resonators carry a bonus for the whole cycle. Most deal 20 to 25% more total damage inside the Matrix, and a few add team element buffs on their Liberation: Jiyan, Xiangli Yao, Jinhsi, Changli, Yinlin, Zhezhi, Camellya, Carlotta, Roccia, Phoebe, Brant and Cantarella.",
        },
        {
          lead: "The Emergency Resonator",
          text: "The seat with 1 more Vigor changes each phase: Chisa in Phase I, Denia in Phase II, Lynae in Phase III. Phase IV's is Lucilla. Her Memory Palace enhancement gives the extra Vigor, and it works this phase only.",
        },
      ],
    },
  ],
  sources:
    "Sources: Game8's Endstate Matrix guides (mode, rewards and stage pages), SenseOS's cycle guide, and Kuro's Version 3.8 patch notes for the end date. Checked Nov 29, 2026: Phase IV's stages, circuits and teams against Game8's stage guide, updated Nov 19. Times are server time (UTC+8).",
};
