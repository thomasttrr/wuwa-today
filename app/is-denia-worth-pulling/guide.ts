import type { Guide } from "@/lib/guide";

/* Denia rerun pull guide, Version 4.0 Phase 2. Drafted Dec 30, 2026 from
   the sources in the footer; every number has two independent sources
   unless the row labels it conflicting or unconfirmed. Tom approved
   publishing as its own guide page Dec 30, 2026. */

export const guide: Guide = {
  title: "Is Denia worth pulling?",
  sub: "Near must-pull with her partners, easy skip without them. Denia reruns in Version 4.0 Phase 2, January 14 to February 1, 2027.",
  facts: [
    { value: "Jan 14", text: "Phase 2 rerun start, alongside Lucielle and a Qingxiao rerun. Ends February 1, 11:59 server time." },
    { value: "SS", text: "Sub-DPS rating in both endgame modes on current lists, for Fusion Burst and Tune Strain teams." },
    { value: "S0", text: "Complete with no dupes. S2 is the spending stop; S1 is comfort only." },
    { value: "2 modes", text: "Fusion Burst for Aemeath, Tune Strain for Qingxiao and Luuk Herssen. Picked before the fight." },
  ],
  sections: [
    {
      id: "verdict",
      chip: "Verdict",
      title: "The short version",
      intro: "Full build, teams and materials live on [Denia's page](/characters/denia). This guide is the pull call.",
      kind: "rows",
      rows: [
        { lead: "Who she is", text: "A 5-star Fusion Rectifier sub-DPS. Her rerun banner, False Promise for Tomorrow, runs January 14, 2027 at 10:00 server time to February 1 at 11:59, with Aalto, Yangyang and Buling as the 4-star rate-ups. Her signature, Forged Dwarf Star, is on the Phase 2 weapon banner." },
        { lead: "Why she is strong", text: "Two selectable Resonance Modes, chosen before the fight: Fusion Burst mode for Aemeath, and Tune Strain mode for Qingxiao and Luuk Herssen. One copy upgrades two team types, and current lists rate her SS among sub-DPS in both endgame modes." },
        { lead: "The catch", text: "Her value is conditional. Her buffs only fire when a teammate applies Fusion Burst or Tune Strain - Shifting, so outside those teams she is an expensive off-field damage dealer with dead buff text. Her personal damage at S0 is not main-DPS level." },
      ],
    },
    {
      id: "who",
      chip: "Who pulls",
      title: "Who should pull, who should skip",
      kind: "rows",
      rows: [
        { lead: "Pull: Aemeath", text: "You run Aemeath. Denia is her main Fusion Burst applier and the strongest sub-DPS for that team. Aemeath is on banner now until January 14, so the pair can be collected inside one version if your Astrite covers both." },
        { lead: "Pull: Strain + Mornye", text: "You run Qingxiao or Luuk Herssen and own Mornye. Denia takes Lynae's slot as the Tune Strain buffer in both teams. Mornye is on banner now until January 14, and Qingxiao reruns in the same Phase 2 window, so the whole team is obtainable this version." },
        { lead: "Pull: two carries", text: "You own two of her three carries. One Denia copy upgrades two teams, because the mode switch is free and chosen per fight." },
        { lead: "Skip", text: "You own none of Aemeath, Qingxiao or Luuk Herssen. Or you run Tune Strain without Mornye, where guides say to take Lynae instead. Or your Astrite is earmarked for Lucielle in the same phase, the final Lucy and Rebecca collab rerun ending February 1 with no future reruns, or saving past 4.0. Denia is a rerun, not a one-time banner." },
      ],
    },
    {
      id: "gives",
      chip: "What she gives",
      title: "What she actually gives your team",
      kind: "rows",
      rows: [
        { lead: "Fusion Burst mode", text: "Teamwide 30% Fusion DMG Bonus while her forms are active, and her Outro, Unfinished Lies, amplifies Fusion Burst DMG near the active Resonator by 60% for 30 seconds. She also applies Fusion Burst stacks herself, including off-field through her Erosion Field." },
        { lead: "Tune Strain mode", text: "Her Outro gives the incoming Resonator 15% All DMG Amplification for 16 seconds, rising to 40% once that Resonator inflicts Tune Strain - Shifting, and it ends early if they swap out. Etched Colors grants the team 10 Tune Break Boost, plus 8 more for every 10% of Off-Tune Buildup Rate over 100%, up to 40." },
        { lead: "Erosion Field", text: "After her second Liberation she leaves a field that deals Resonance Liberation DMG and pulls enemies together every 4 seconds for 30 seconds while she is off-field. The grouping helps single-target carries such as Qingxiao in wave content." },
        { lead: "No universal buff", text: "Outside Fusion Burst and Tune Strain teams she gives no general DMG buff beyond Fusion DMG. That is the whole pull question: do you own a carry who switches her on?" },
      ],
    },
    {
      id: "build",
      chip: "Build",
      title: "Build in one paragraph",
      intro: "Echoes change with her mode, which is the hidden cost of running both team types: two sets to farm. Layout is 4-3-3-1-1 either way: Crit Rate or Crit DMG on the 4-cost, Fusion DMG Bonus on both 3-costs, ATK% on both 1-costs. Substats chase Energy Regen to target, then Crit Rate and Crit DMG, then ATK% and Resonance Liberation DMG Bonus.",
      kind: "rows",
      rows: [
        { lead: "Fusion Burst set", text: "5-piece Chromatic Foam with Reminiscence: Denia. The incoming Resonator gets up to 37% Fusion DMG Bonus through the set and main Echo." },
        { lead: "Tune Strain set", text: "5-piece Reel of Spliced Memories with Voidwing Moth is the default in most current guides, giving the team 20 Tune Break Boost for 30 seconds." },
        { lead: "Conflict: Strain set", text: "Guides disagree, so this is not settled. Most put Reel of Spliced Memories first, with Pact of Neonlight Leap situational and needing Mornye to make its 5-piece work. One guide ranks Pact first with Mornye and Reel without her. Treat Pact as the Mornye option, not the settled best set." },
        { lead: "Conflict: Energy Regen", text: "Guides split, so there is no single target to print. Two say 108% to 122% depending on team, one says comfortable at 120%, and Kuro's official build guide recommends 130% or more. Build to the higher end unless your rotation proves her Liberation is ready every time." },
        { lead: "Conflict: skill order", text: "Guides agree Resonance Liberation and Forte Circuit come first and Intro Skill last, then split on Resonance Skill versus Normal Attack order." },
      ],
    },
    {
      id: "stops",
      chip: "Stop points",
      title: "Sequences: where to stop",
      kind: "rows",
      rows: [
        { lead: "S0", text: "Complete. Both modes, the Outro buffs and the Erosion Field all work with no dupes. This is the stop for most accounts." },
        { lead: "S1", text: "Silent Glows in a Dimlit Dream: 30% Crit DMG, interruption immunity on key skills, and she starts combat already in Entropy Shift. Comfort, not a new function. Do not stop here on purpose." },
        { lead: "S2", text: "Tossed in the Tides of Reality, the spending stop. In Fusion Burst mode, a Resonator who inflicts Fusion Burst gains 50% Fusion DMG Bonus for 15 seconds and Denia ignores up to 10% Fusion RES. In Tune Strain mode, the Shifting Resonator gains 20 Tune Break Boost for 15 seconds and the target's Off-Tune Level fills to max once every 300 seconds. It is the only sequence that buffs both of her team types." },
        { lead: "S3", text: "Through Dark and Wind, the Erlking Follows: Final Act - Breakdown Form multiplier up by 80%, Dark Core cap rises to 5, and max-Core finishers gain a 1200% multiplier. Unconfirmed as a ranking: two guides call S3 the point where main-DPS Denia becomes viable. That is an opinion about a niche build, and this guide does not print her as a carry." },
        { lead: "S4 to S6", text: "Personal damage and speed. S4 ticks the Erosion Field every 3 seconds instead of 4, S5 raises Final Act - Stagecraft DMG by 100%, S6 gives 60% ATK and 60% Fusion DMG Bonus in Entropy Shift with a 200% Fusion Burst trigger from the field." },
        { lead: "Weapon or S1", text: "The signature carries a team ATK buff no alternative gives, while S1 is comfort, so the weapon comes first. That ordering is this guide's call from the effects above, not a sourced ranking." },
      ],
    },
    {
      id: "weapon",
      chip: "Weapon",
      title: "Forged Dwarf Star and the alternatives",
      kind: "rows",
      rows: [
        { lead: "Forged Dwarf Star", text: "Her 5-star Rectifier signature: 500 base ATK and 36% Crit Rate at level 90. At R1, ATK up by 12%; inflicting Fusion Burst or Tune Strain - Shifting raises her Resonance Liberation DMG Bonus by 36% for 5 seconds, and while that lasts, teammates who inflict the same gain 24% ATK for 15 seconds. The team ATK buff helps Tune Strain teams more, because Fusion Burst DMG does not scale with ATK." },
        { lead: "Alternatives", text: "Stringmaster first, then Lethean Elegy, both strong stat sticks with no team buff. Cosmic Ripples is the standard-banner comfort option and Augment the 4-star pick. With Aemeath you can calmly skip the signature; with Qingxiao it is worth more." },
        { lead: "Unconfirmed", text: "Weapon benchmark percentages circulating for Stringmaster against the signature trace to one origin, not two independent tests. This guide prints the ranking, not the percentages, until a second test exists." },
      ],
    },
    {
      id: "teams",
      chip: "Teams",
      title: "Team notes",
      kind: "rows",
      rows: [
        { lead: "Fusion Burst", text: "Aemeath plus Denia plus Chisa, with Lupa able to take the third slot. Chisa raises the Negative Status stack cap and adds healing and DEF reduction." },
        { lead: "Tune Strain", text: "Qingxiao plus Denia plus Mornye, or Luuk Herssen plus Denia plus Mornye. Mornye is required in this shape; without her, guides say Lynae is the better sub-DPS pick." },
        { lead: "Budget shape", text: "Denia plus Encore plus Baizhi exists in guides as a standard-banner team, but it is not a reason to pull her. Her value is the three named carries above." },
      ],
      note: "Phase 2 timing matters: if you still need Aemeath or Mornye for her teams, that decision closes on January 14, the day Denia arrives. See [Banners](/banners) for the phase dates.",
    },
    {
      id: "math",
      chip: "Pull math",
      title: "The pull math",
      kind: "rows",
      rows: [
        { lead: "One copy", text: "1 pull is 160 Astrite and a 5-star is guaranteed by pull 80, which is 12,800 Astrite. The Featured Resonator banner is a 50/50, so the worst case for a guaranteed Denia is 160 pulls, or 25,600 Astrite." },
        { lead: "Plus weapon", text: "The weapon banner has no 50/50: Forged Dwarf Star is guaranteed within 80 pulls, or 12,800 Astrite. Worst case for Denia plus her weapon is 240 pulls, or 38,400 Astrite. Add S2 and it is 560 pulls, or 89,600 Astrite. Budget for the piece you actually need, which for most accounts is S0 alone." },
        { lead: "Pity carries", text: "Pity and the featured guarantee carry from Phase 1 into Phase 2, so pity built on Anna, Aemeath or Mornye counts toward Denia. The Lucy and Rebecca collab banners run on their own counter, end February 1, and Kuro has said there will be no future reruns of them or their weapons, so collab Astrite and Denia Astrite compete directly this phase." },
        { lead: "Short phase", text: "Phase 2 is the short half of the version: January 14 to February 1, against Phase 1 running December 22 to January 14. Decide before it opens, not after." },
      ],
    },
    {
      id: "materials",
      chip: "Materials",
      title: "Materials heads-up",
      kind: "rows",
      rows: [
        { lead: "Ascension", text: "Burning Judgment x46 from the Reactor Husk world boss, Dream of Stars x60 as the local specialty, and 170,000 Shell Credits, plus Mech Cores. All farmable now, so she can be built the day she lands." },
        { lead: "Skills", text: "Maxing every skill adds We Who Question x26 from the weekly challenge and 2,030,000 Shell Credits." },
        { lead: "Real cost", text: "Echo EXP and Tuners, twice over if you run both modes and need both a Chromatic Foam set and a Reel of Spliced Memories set. Full list on [Denia's page](/characters/denia)." },
      ],
    },
  ],
  sources:
    "Sources checked Dec 30, 2026: banner dates and lineup from wutheringwaves4.wiki, Kaption and ExitLag; kit and modes from Kaption game data, GachaFans (updated Dec 29) and GachaTide; tier and teams from GachaFans, Mobalytics (updated Dec 18), AllThings and Mythossian; build from GachaFans, Mobalytics and GachaTide, with the set, Energy Regen and skill-order conflicts labelled in the Build section; weapon from Game8, GuruGamer and GachaFans; sequences from Kuro's official Denia build guide, GachaFans and Mobalytics; pull math from GachaFans and WuWa.uk pity guides; materials from Game8, Kaption and U7Buy.",
};
