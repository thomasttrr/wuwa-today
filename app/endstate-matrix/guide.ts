import type { Guide, TeamRow } from "@/lib/guide";

/* The Endstate Matrix guide's content, drawn by components/guide/GuidePage.
   Nightmare's End Phase I board checked Dec 28, 2026, before the Dec 29
   opening: bosses and dates from two guides, circuit and team detail from
   GachaFans alone and labelled on the page until checked live. */

const team = (faces: [string, string, string], why?: string): TeamRow => (why ? { why, faces } : { faces });

export const guide: Guide = {
  title: "Endstate Matrix",
  sub: "The boss-rush endgame. Nightmare's End Phase I opens December 29 at 04:00 server time.",
  quest: { id: "endstate-matrix-nightmares-end", period: "phase" },
  facts: [
    { value: "400", text: "Astrite for clearing the phase. Stage rewards now count enemy waves defeated, not points." },
    { value: "Dec 29", text: "Phase I of Nightmare's End opens at 04:00 server time and runs to the 4.1 maintenance." },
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
          text: "Every Resonator has 1 Vigor and spends it by fighting. Healers and pure supports have 2, so they can fight twice. GachaFans lists Rebecca with extra Vigor in Phase I; that is single-source until checked live on December 29. Weapons and Echo sets stay locked to each Resonator for the run.",
        },
        {
          lead: "Computational Support",
          text: "New this cycle. Twice per phase, pick three of your own 5-star Resonators with full Vigor to support the deployed team. They spend all their Vigor and enemies take 45% more total damage. Spend it on a team that can finish its boss, and decide before the first run, because a Resonator who has fought no longer qualifies.",
        },
        {
          lead: "Phases",
          text: "Nightmare's End runs five phases across Versions 4.0 to 4.4, one per version. Phase I opens December 29, 2026 at 04:00 server time and runs until the Version 4.1 maintenance. Scoring 56,000 points in Singularity Expansion skips Stability Accords in the next phase and grants its rewards at once.",
        },
      ],
      note: "Stage reward tasks changed with 4.0: they count enemy waves defeated in total, not accumulated points. Cycle tasks reset each phase; challenge tasks can each be done once per cycle.",
    },
    {
      id: "rewards",
      chip: "Rewards",
      title: "Rewards",
      intro: "A phase pays 400 Astrite in stage rewards, Stability Accords included. The wave table below is GachaFans' reading of Kuro's notice, checked December 28; the exact split between the two zones is not settled between guides yet, so treat the rows as the Singularity Expansion tasks and the 400 total as the firm number.",
      kind: "rewards",
      groups: [
        {
          head: "Singularity Expansion waves",
          rows: [
            { value: "2", unit: "waves", astrite: 50, rest: "Premium Resonance Potion x5, Shell Credit" },
            { value: "3", unit: "waves", astrite: 50, rest: "Premium Energy Core x5, Shell Credit" },
            { value: "4", unit: "waves", astrite: 50, rest: "Modifiers x5, Shell Credit" },
            { value: "6", unit: "waves", astrite: 0, rest: "Premium Tuner x100, Premium Sealed Tube x15" },
            { value: "9", unit: "waves", astrite: 0, rest: "The timed title Echo of Dedication" },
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
      intro: "Each team takes one circuit, so match it to how the team deals damage. These Phase I effects are from GachaFans' December 28 guide alone and get checked live after the December 29 opening.",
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
          text: "First boss of the round. Leave Havoc teams for later bosses.",
        },
        {
          lead: "Hyvatia",
          tag: "Resists Spectro",
          element: "Spectro",
          text: "Second boss. Tune Rupture answers it well, so Aemeath teams belong here.",
        },
        {
          lead: "Feilian Beringal",
          tag: "Resists Aero",
          element: "Aero",
          text: "Third boss. Leave Aero teams for the other bosses.",
        },
        {
          lead: "Suhsin the Inevitable",
          tag: "Resists Electro",
          element: "Electro",
          text: "Fourth boss. Unison answers it well, so Hsin with Suoming belongs here. Leave Electro teams for earlier bosses.",
        },
        {
          lead: "Matrix Mimic",
          tag: "Resists none",
          text: "Singularity Expansion only, closing each round, with no resistance listed. Keep one strong team for it, because it comes last when most of your roster is out of Vigor.",
        },
      ],
      note: "Board checked December 28 against GachaFans and GachaCalculator, which agree on the order and resistances. Boss mechanics beyond resistances are not published yet and get checked live after December 29.",
    },
    {
      id: "teams",
      chip: "Teams",
      title: "Teams for Phase I",
      intro: "Ten teams without repeats from GachaFans' December 28 guide, grouped by circuit. Shorekeeper, Verina and Mornye appear twice because they have 2 Vigor. You do not need ten: three good teams clear Stability Accords, and five or six take most of the stage rewards.",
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
      note: "Team picks are one guide's pre-opening list, not live results. They get rechecked after Phase I opens on December 29.",
    },
    {
      id: "bonuses",
      chip: "Bonuses",
      title: "Cycle bonuses",
      intro: "Older Resonators are enhanced for the whole Nightmare's End cycle, on top of each stage's circuit. The list below is GachaFans' December 28 reading; GachaCalculator names the same thirteen.",
      kind: "rows",
      rows: [
        {
          lead: "13 enhanced Resonators",
          text: "Carlotta, Changli, Brant, Jinhsi, Xiangli Yao, Jiyan, Camellya and Cantarella deal 25% more total damage inside the Matrix. Zhezhi, Yinlin, Phoebe and Roccia deal 20% more and add a team buff after their Liberation. Rebecca is the thirteenth, with extra Vigor in Phase I.",
        },
        {
          lead: "The Emergency Resonator",
          text: "Phase I's extra-Vigor seat is Rebecca, per GachaFans. She is also on her final collab rerun for the whole of Version 4.0, so owners get two fights from her this phase.",
        },
      ],
    },
  ],
  sources:
    "Sources: Kuro's Nightmare's End notice as reported Dec 19 to 21, 2026 (dates, unlock, Computational Support, wave rewards, 56,000-point skip); GachaFans' Endstate Matrix guide updated Dec 28, 2026 (bosses, circuits, teams, wave table, Rebecca extra Vigor); GachaCalculator's 4.0 endgame guide (boss order, enhanced list, 400 Astrite). Checked Dec 28, 2026, before the Dec 29 opening. Times are server time (UTC+8).",
};
