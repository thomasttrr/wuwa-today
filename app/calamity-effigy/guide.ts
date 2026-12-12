import type { Guide, RewardRow } from "@/lib/guide";

/* The Calamity Effigy guide's content, drawn by components/guide/GuidePage.
   A permanent fight, so no tick. Checked against Kuro's 3.8 posts, Game8
   and the wiki on Nov 13, 2026. */

const stage = (value: string, level: number, coins: number, tuners: number, echo: 4 | 5, tail = ""): RewardRow => ({
  value,
  unit: `Level ${level}`,
  astrite: 20,
  rest: `Sparring Coin ×${coins}, Premium Tuner ×${tuners}, a ${echo}-star Calamity Effigy Echo item${tail}`,
});

export const guide: Guide = {
  title: "Calamity Effigy",
  sub: "Tactical Hologram: Sparring's third boss, a rematch with Muyu's transformed form. It resists Aero and punishes slow fights.",
  facts: [
    { value: "120", text: "Astrite for first clears, 20 a stage." },
    { value: "27", text: "Union Level unlocks it, after the Four Chime Shaftpost." },
    { value: "+100%", text: "damage from Electro Flare, its biggest weakness." },
    { value: "5 min", text: "a try. At 4 minutes damage doubles both ways and healing stops." },
  ],
  sections: [
    {
      id: "unlock",
      chip: "Unlock",
      title: "How to unlock it",
      intro: "A permanent fight behind two gates, both from Kuro's official 3.8 posts.",
      kind: "list",
      rows: [
        {
          lead: "Reach Union Level 27",
          text: "The same gate as the rest of the Tactical Hologram system. If the other holograms are open to you, this one is too.",
        },
        {
          lead: "Light the Four Chime Shaftpost",
          text: "During the main quest “The Wind Before the Storm” (Chapter IV Act I), activate the Four Chime Shaftpost. The fight is at the simulator at Fogveil Pagoda, Eastern Xuan Peaks, Mengzhou, and like the other Sparring challenges it can also be started from the Guidebook.",
        },
      ],
    },
    {
      id: "boss",
      chip: "The boss",
      title: "Know the boss",
      intro: "An Overlord-class Autopuppet that deals Aero damage: Muyu's transformed form, the story boss of Chapter IV. Not the world boss of the same name in Xuanfang Hold, which is the same enemy in a different fight with different rewards. This guide is about the hologram.",
      kind: "rows",
      rows: [
        {
          lead: "High Aero resistance",
          text: "Aero supports are fine, but an Aero main damage dealer will feel like hitting a wall.",
        },
        {
          lead: "+100% from Electro Flare",
          text: "Its biggest weakness, straight from its in-game description: it takes double damage from Electro Flare. Build around it if you can.",
        },
        {
          lead: "+20% under any status",
          text: "While it carries any Negative Status, it takes 20% more damage for 6 seconds. Glacio Chafe, Spectro Frazzle and Havoc Bane also shred its Vibration Strength fast, opening up knockdowns.",
        },
      ],
      note: "It's fast and aggressive: spear combos and lunges, with very little idle time. At 65% health, with about 20% of its Vibration Strength left, it stops, heals back to full, and Phase 2 begins with new moves, including a two-part attack at 80% health. You can't drain its Vibration Strength during the heal, so build energy then instead of burning cooldowns. Stagger it before 65% and a Jade Construct combo triggers instead; pushing it to 65% first skips that combo.",
    },
    {
      id: "mechanism",
      aliases: ["unknowns"],
      chip: "Mechanism",
      title: "Stages V and VI",
      intro: "The first four stages are a straight fight. The last two add Kuro's Special Mechanism.",
      kind: "rows",
      rows: [
        {
          lead: "Forged Might",
          text: "Your team gains 1 stack of Impeccable every second, each worth +1% total damage, up to 100%. A Dodge Counter or Counterattack adds 10 stacks at once. A Basic Attack, Heavy Attack, Resonance Skill or Echo Skill removes 2, and a Resonance Liberation removes 10. So dodge and counter to build stacks, spend them on your biggest hits, and time Liberations for when the count can afford them.",
        },
        {
          lead: "Way of the Forged Empyrean",
          text: "The clock. At 3 minutes, damage dealt and taken starts climbing every 10 seconds, up to +60%. At 4 minutes it jumps to +100% damage dealt and taken, and healing stops working (100% less healing). With a 5-minute limit, the last minute is a pure damage race. Stalling is the one plan this fight is built to beat.",
        },
      ],
      note: "The stack values are the fight's own in-game text, confirmed by Game8's full guide on Nov 13, 2026. They replaced the launch-day summary this page carried until then.",
    },
    {
      id: "stages",
      chip: "Stages",
      title: "Stages and rewards",
      intro: "Six difficulties, five minutes each, cleared in order. Rewards are for first clears only; replays are for clear times. The levels match Game8's stage table, and Stage VI at level 100 matches player clear screens.",
      kind: "rewards",
      groups: [
        {
          head: "First clears",
          rows: [
            stage("I", 60, 300, 10, 4),
            stage("II", 65, 300, 10, 4),
            stage("III", 70, 400, 20, 5),
            stage("IV", 80, 400, 20, 5),
            stage("V", 90, 400, 30, 5, ". The mechanism starts here."),
            stage("VI", 100, 450, 30, 5),
          ],
        },
        {
          head: "Trophies",
          rows: [
            { value: "Any", unit: "stage cleared", astrite: 5, rest: "the Inhuman trophy" },
            { value: "VI", unit: "cleared", astrite: 20, rest: "The Fall of the Immortal One trophy" },
          ],
        },
      ],
      note: "Shell Credits rise from 30,000 to 60,000 a stage, 250,000 in all. A full clear also pays the Calamity Effigy icon, the same mask as the boss, and Reminiscence Echo items. The coin total (2,250) and the credit total match player full-clear screens exactly.",
    },
    {
      id: "teams",
      chip: "Who to bring",
      title: "Who to bring",
      intro: "There's no settled best-team list yet. What's settled is which traits the fight rewards.",
      kind: "rows",
      rows: [
        {
          lead: "An Electro Flare applier",
          text: "The biggest lever in the fight: +100% damage taken from Electro Flare. Rover (Electro) and Buling both apply it.",
        },
        {
          lead: "A Negative Status applier",
          text: "Any status turns on the +20% damage window, and Chafe, Frazzle and Bane teams also break its Vibration Strength fast. Glacio, Spectro and Havoc status teams all qualify.",
        },
        {
          lead: "Not an Aero carry",
          text: "Build your damage around any other element. Aero units in support slots are fine; it's the Aero damage itself that the resistance eats.",
        },
      ],
      note: "Players are already clearing Stage VI: a Hiyuki team has done it in under three minutes, and even a solo Chixia has cleared it, so a well-built team of any element but Aero has the damage. Proven teams will be added here as they settle.",
    },
    {
      id: "tips",
      chip: "Tips",
      title: "Tips",
      intro: "The short list that changes clears.",
      kind: "rows",
      rows: [
        {
          lead: "Play the clock, not the boss",
          text: "Five minutes, and the Way of the Forged Empyrean makes a slow fight worse twice over: more damage taken, less healing. Bring damage up front instead of a stall team.",
        },
        {
          lead: "Parry the round swings",
          text: "In the world-boss fight, which shares the moveset, Game8's advice is to parry the circular melee swings to cut Vibration Strength fast. The glides and lunges are for dodging, not parrying.",
        },
        {
          lead: "Never stand in front of it after a knockdown",
          text: "It gets up firing a straight-line projectile barrage. Sidestep first, then go back in.",
        },
        {
          lead: "Learn the fight on stages I to IV",
          text: "The mechanism only exists on V and VI, so the early stages are free practice with the real moveset, and they pay their first-clear rewards either way.",
        },
      ],
    },
  ],
  sources:
    "Sources: Kuro's official 3.8 posts (Nov 10, 2026), Game8 and the Wuthering Waves wiki, cross-checked Nov 13, 2026. That check settled the three gaps this page launched with: the Impeccable numbers, the per-stage rewards and the mid-fight heal, which is the Phase 2 trigger. See also [Version 3.8](/version) and [Teams](/teams).",
};
