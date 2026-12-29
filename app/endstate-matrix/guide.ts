import type { Guide, TeamRow } from "@/lib/guide";

/* The Endstate Matrix guide's content, drawn by components/guide/GuidePage.
   Nightmare's End Phase I opened Dec 29, 2026. Board, rewards and boss
   effects checked Dec 29 against Slyraf, GachaCalculator and GachaFans.
   The extra-Vigor names conflict between guides and stay labelled. */

const team = (faces: [string, string, string], why?: string): TeamRow => (why ? { why, faces } : { faces });

export const guide: Guide = {
  title: "Endstate Matrix",
  sub: "The boss-rush endgame. Nightmare's End Phase I opened December 29 and runs to the 4.1 maintenance.",
  quest: { id: "endstate-matrix-nightmares-end", period: "phase" },
  facts: [
    { value: "400", text: "Astrite for clearing the phase. Stage rewards now count enemy waves defeated, not points." },
    { value: "Dec 29", text: "Phase I of Nightmare's End opened at 04:00 server time and runs to the 4.1 maintenance." },
    { value: "24", text: "Tower of Adversity Crests to unlock, plus 3,500 points in Whimpering Wastes." },
    { value: "56,000", text: "points in Singularity Expansion skips Stability Accords next phase, rewards included." },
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
          text: "Earn 24 Crests in Tower of Adversity's Hazard Zone and 3,500 points in Whimpering Wastes' Respawning Waters: Torrents, each inside one phase of that mode. After that the Matrix stays open.",
        },
        {
          lead: "Two zones",
          text: "Stability Accords is one round of up to 3 teams against four bosses. Defeat every wave to open Singularity Expansion, where you field as many teams as you need across rounds that get harder, with Matrix Mimic closing each round.",
        },
        {
          lead: "Health carries over",
          text: "A boss keeps the damage your earlier teams dealt, so a team that falls short still helps the next one. Plan which boss each team meets: an Electro team should start on the first, second or third boss, not on Suhsin.",
        },
        {
          lead: "Vigor",
          text: "Every Resonator has 1 Vigor and spends it by fighting. Guides agree Shorekeeper, Verina, Mornye, Baizhi and Buling have 2, so they can fight twice. They disagree on the rest: GachaFans and GachaCalculator list Lily, GachaFans and Slyraf list Suisui, Slyraf alone lists Denia, and GachaFans alone gives Rebecca extra Vigor for Phase I. Check the in-game Vigor display before you plan around any of those four. Weapons and Echo sets stay locked to each Resonator for the run.",
        },
        {
          lead: "Computational Support",
          text: "New this cycle. Twice per phase, pick three of your own 5-star Resonators with full Vigor to support the deployed team. They spend all their Vigor and enemies take 45% more total damage. Spend it on a team that can finish its boss, and decide before the first run, because a Resonator who has fought no longer qualifies.",
        },
        {
          lead: "Phases",
          text: "Nightmare's End runs five phases across Versions 4.0 to 4.4, one per version. Phase I opened December 29, 2026 at 04:00 server time and runs until the Version 4.1 maintenance. Scoring 56,000 points in Singularity Expansion skips Stability Accords in the next phase and grants its rewards at once.",
        },
      ],
      note: "Stage reward tasks changed with 4.0: they count enemy waves defeated in total, not accumulated points. Cycle tasks reset each phase; challenge tasks can each be done once per cycle.",
    },
    {
      id: "rewards",
      chip: "Rewards",
      title: "Rewards",
      intro: "A phase pays 400 Astrite in eight 50-Astrite stage tasks: three in Stability Accords and five in Singularity Expansion. Four solid teams are enough for all of it. Further waves pay materials and the title, not more Astrite.",
      kind: "rewards",
      groups: [
        {
          head: "Stability Accords bosses",
          rows: [
            { value: "2", unit: "bosses beaten", astrite: 50, rest: "Plus stage materials" },
            { value: "3", unit: "bosses beaten", astrite: 50, rest: "Plus stage materials" },
            { value: "4", unit: "bosses beaten", astrite: 50, rest: "Plus stage materials" },
          ],
        },
        {
          head: "Singularity Expansion",
          rows: [
            { value: "2", unit: "waves beaten", astrite: 50, rest: "Premium Resonance Potion x5, Shell Credit" },
            { value: "3", unit: "waves beaten", astrite: 50, rest: "Premium Energy Core x5, Shell Credit" },
            { value: "4", unit: "waves beaten", astrite: 50, rest: "Modifiers x5, Shell Credit" },
            { value: "3", unit: "teams beat a boss", astrite: 50, rest: "Three different teams each defeat at least one boss" },
            { value: "4", unit: "teams beat a boss", astrite: 50, rest: "Four different teams each defeat at least one boss" },
            { value: "6", unit: "waves beaten", astrite: 0, rest: "Premium Tuner x100, Premium Sealed Tube x15" },
            { value: "9", unit: "waves beaten", astrite: 0, rest: "The timed title Echo of Dedication" },
          ],
        },
        {
          head: "Encrypted Data shop",
          sub: "Wiped when the cycle ends",
          rows: [
            { value: "100", unit: "Data", astrite: 0, rest: "The sigil Past the Endstate: Nightmare's End" },
            { value: "250", unit: "Data", astrite: 0, rest: "Premium Tuner x300" },
            { value: "400", unit: "Data", astrite: 0, rest: "A Transducer" },
            { value: "600", unit: "Data", astrite: 0, rest: "A Transducer" },
            { value: "800", unit: "Data", astrite: 0, rest: "The weapon projection Yesterday No More" },
          ],
        },
      ],
      note: "Cycle and challenge tasks pay the Encrypted Data. With the other endgame modes, a version's endgame pays 2,000 Astrite: Tower of Adversity 800, Whimpering Wastes 800 and the Matrix 400.",
    },
    {
      id: "circuits",
      chip: "Circuits",
      title: "Power Circuits",
      intro: "Each team takes one circuit, so match it to how the team deals damage. Phase I has four circuits, checked December 29 after the opening.",
      kind: "rows",
      rows: [
        {
          lead: "General Enhancement",
          text: "20% more total damage and 20% more Resonance Skill damage. No conditions, so any strong team works. GachaFans points Carlotta, Jinhsi and Changli here.",
        },
        {
          lead: "Enhancement: Tune Break",
          text: "25% more team damage after Tunability-Shifting, with more for Tune Rupture and Tune Concord. Built for Luuk Herssen, Qingxiao, Aemeath with Lynae, and Anna.",
        },
        {
          lead: "Basic DMG Enhancement",
          text: "65% more Echo Skill damage, 25% more after a Unison Response, and 25% for 2s after gaining a Shield. Built for Sigrika, Phrolova, Galbrena, Hsin with Suoming, and Augusta with Iuno.",
        },
        {
          lead: "Enhancement: Negative Status",
          text: "25% more damage against a target with a Negative Status, and 80% more Fusion Burst damage. Built for Aemeath with Denia, Cartethyia, Hiyuki, Yangyang Xuanling and Zani.",
        },
      ],
    },
    {
      id: "bosses",
      aliases: ["board"],
      chip: "Bosses",
      title: "Bosses",
      intro: "Phase I runs these four bosses in this order in both zones, with Matrix Mimic closing Singularity Expansion rounds. Each boss resists its own element.",
      kind: "list",
      rows: [
        {
          lead: "Impermanence Heron",
          tag: "Resists Havoc",
          element: "Havoc",
          text: "First boss of the round. Tune Concord Shifting makes it take 30% more total damage for 30s, and Resonators deal 10% more total damage to it for 5s after receiving healing. Anna teams gain the most here. Leave Havoc teams for later bosses.",
        },
        {
          lead: "Hyvatia",
          tag: "Resists Spectro",
          element: "Spectro",
          text: "Second boss. It takes 100% more Tune Rupture damage, and while Tune Rupture Shifting is on it, Tune Break makes it take 15% more total damage for 15s. Aemeath teams belong here. Leave Spectro teams for other bosses.",
        },
        {
          lead: "Feilian Beringal",
          tag: "Resists Aero",
          element: "Aero",
          text: "Third boss. It takes 20% less damage until Tune Break hits it: each Tune Break adds 12.5% damage taken until the end of the battle, stacking four times, so land Tune Breaks early. Leave Aero teams for the other bosses.",
        },
        {
          lead: "Suhsin the Inevitable",
          tag: "Resists Electro",
          element: "Electro",
          text: "Fourth boss. Each nearby Unison Response gives it a Paradox stack, up to two: each stack makes it take 15% more total damage, and at two stacks it has no resistance to any element. Hsin with Suoming belongs here. Leave Electro teams for earlier bosses.",
        },
        {
          lead: "Matrix Mimic",
          tag: "Resists none",
          text: "Singularity Expansion only, closing each round, with the same resistance to every element. Damage dealt to it is worth 1.1 times the points, so hit it as hard as you can to farm score. Keep one strong team for it, because it comes last when most of your roster is out of Vigor.",
        },
      ],
      note: "Board checked December 29. GachaFans and GachaCalculator agree on the order and resistances; the per-boss effects are from Slyraf's Matrix planner. Each new Singularity round brings the same bosses back with more health and damage.",
    },
    {
      id: "teams",
      chip: "Teams",
      title: "Teams for Phase I",
      intro: "Ten teams without repeats from GachaFans, grouped by circuit. Shorekeeper, Verina and Mornye appear twice because guides agree they have 2 Vigor. You do not need ten: three good teams clear Stability Accords, and four solid teams take all 400 Astrite.",
      kind: "teams",
      groups: [
        {
          head: "General Enhancement",
          rows: [
            team(["jingran", "lupa", "mornye"]),
            team(["carlotta", "zhezhi", "shorekeeper"]),
            team(["jinhsi", "yinlin", "verina"], "Any boss but Hyvatia."),
            team(["camellya", "sanhua", "verina"], "Any boss but Impermanence Heron."),
          ],
        },
        {
          head: "Enhancement: Negative Status",
          rows: [
            team(["aemeath", "denia", "chisa"]),
            team(["hiyuki", "lucilla", "suisui"]),
            team(["cartethyia", "ciaccona", "aero-rover"], "Any boss but Feilian Beringal."),
          ],
        },
        {
          head: "Basic DMG Enhancement",
          rows: [
            team(["hsin", "suoming", "lily"], "Send it to the first three bosses."),
            team(["sigrika", "qiuyuan", "shorekeeper"], "Any boss but Feilian Beringal."),
          ],
        },
        {
          head: "Enhancement: Tune Break",
          rows: [team(["luuk-herssen", "lynae", "mornye"], "Any boss but Hyvatia.")],
        },
      ],
      note: "Team picks are GachaFans' list, not a ranking. Send each team to a boss it does not resist, and use the boss effects above to place Anna, Tune Rupture and Unison teams.",
    },
    {
      id: "bonuses",
      chip: "Bonuses",
      title: "Cycle bonuses",
      intro: "Older Resonators are enhanced for the whole Nightmare's End cycle, on top of each stage's circuit. GachaFans and GachaCalculator name the same thirteen.",
      kind: "rows",
      rows: [
        {
          lead: "13 enhanced Resonators",
          text: "Carlotta, Changli, Brant, Jinhsi, Xiangli Yao, Jiyan, Camellya and Cantarella deal 25% more total damage inside the Matrix. Zhezhi, Yinlin, Phoebe and Roccia deal 20% more and add a team buff after their Liberation. Rebecca is the thirteenth enhanced Resonator.",
        },
        {
          lead: "Extra Vigor is not settled",
          text: "Guides conflict here, so this page does not pick a winner. GachaFans gives Rebecca extra Vigor for Phase I and lists Lily and Suisui among the 2-Vigor supports. GachaCalculator lists Lily but not Suisui or Rebecca. Slyraf lists Suisui and Denia but not Lily or Rebecca. Shorekeeper, Verina, Mornye, Baizhi and Buling are the agreed 2-Vigor names; check the in-game display for the rest.",
        },
      ],
    },
  ],
  sources:
    "Sources: Kuro's Nightmare's End notice as reported Dec 19 to 21, 2026 (dates, unlock, Computational Support, 56,000-point skip); GachaCalculator's 4.0 endgame guide (400 Astrite split, boss order, enhanced list); GachaFans' Endstate Matrix guide updated Dec 28, 2026 (circuits, teams, Singularity wave rows, Encrypted Data); Slyraf's Matrix planner checked Dec 29, 2026 (per-boss effects, Mimic points). Extra-Vigor names conflict between the three guides and are stated as a conflict. Checked Dec 29, 2026, after Phase I opened. Times are server time (UTC+8).",
};
