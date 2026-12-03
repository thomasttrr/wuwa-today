/**
 * echo-sets.ts: the Sonata sets covered by the /echo-sets guide.
 *
 * One list for the guide page, the character pages' links into it
 * (lib/echo-guide.ts) and the search palette. Each card renders at
 * /echo-sets#set-<id>.
 */
import type { SetBuild } from "@/lib/guide";

export interface MemberEcho {
  name: string;
  icon?: string;
}

export interface EchoSet {
  id: string;
  name: string;
  icon: string;
  role: string;
  pill: string;
  pillBis: boolean;
  twoPc: string;
  fivePc: string;
  who: string;
  /** Who wears it, as character slugs: the card's "For" faces. */
  faces: string[];
  members: { cost: string; echoes: MemberEcho[] }[];
  farm: string;
  /** The recommended loadouts, main slot first; the card finds each main
   *  echo's icon among the members. Checked against the wearers' own pages. */
  builds: Omit<SetBuild, "mainIcon">[];
}

export const ECHO_SETS: EchoSet[] = [
  {
    id: "sworn-vigil",
    name: "Heart of Sworn Vigil",
    icon: "/images/echoes/heart-of-sworn-vigil.webp",
    role: "Electro main DPS",
    pill: "Best in slot for Hsin and Suoming",
    pillBis: true,
    twoPc: "Electro DMG +10%.",
    fivePc:
      "Inflicting Electro Flare, gaining Unison, or triggering a Unison Response grants +15% Crit Rate and +22.5% Electro DMG for 30s.",
    who: "The Electro carry set. Hsin triggers it in both of her Resonance Modes, so one build covers Electro Flare and Unison play; Suoming triggers it through Unison in her normal rotation. If you pulled either of 3.7's new Electro Resonators, this is the set you farm: it is best in slot for both, and nothing else is close.",
    faces: ["hsin", "suoming"],
    members: [
      {
        cost: "4-cost",
        echoes: [
          {
            name: "Reminiscence: Suhsin the Inevitable",
            icon: "/images/echoes/reminiscence-suhsin-the-inevitable.webp",
          },
        ],
      },
      {
        cost: "3-cost",
        echoes: [
          { name: "Formrender", icon: "/images/echoes/formrender.webp" },
          { name: "Soulfrayer", icon: "/images/echoes/soulfrayer.webp" },
        ],
      },
      {
        cost: "1-cost",
        echoes: [
          { name: "Jade Nether Serpent", icon: "/images/echoes/jade-nether-serpent.webp" },
          { name: "Bloomburst Puppet", icon: "/images/echoes/bloomburst-puppet.webp" },
          { name: "Kernel Puppet: Joy", icon: "/images/echoes/kernel-puppet-joy.webp" },
          { name: "Fog Lionarch: Body", icon: "/images/echoes/fog-lionarch.webp" },
          { name: "Fog Lionarch: Head", icon: "/images/echoes/fog-lionarch.webp" },
        ],
      },
    ],
    farm: "Heart of Flames Tacet Field in the Simulacrum Nexus of Mengzhou (the 3.7 field for the two Electro sets), the Simulacrum Nexus Tacet Discord Nest, and overworld spawns of the member echoes across the Nexus. The 4-cost is the exception: Reminiscence: Suhsin the Inevitable drops from the Ordinance of the Inevitable weekly boss, unlocked through the 3.7 main story, not from any field.",
    builds: [
      {
        main: "Reminiscence: Suhsin the Inevitable",
        slots: [
          { cost: 4, stat: "Crit DMG", alt: "Crit Rate" },
          { cost: 3, stat: "Electro DMG" },
          { cost: 3, stat: "Electro DMG" },
          { cost: 1, stat: "ATK%" },
          { cost: 1, stat: "ATK%" },
        ],
        subs: "Crit Rate and Crit DMG first, then ATK% and Resonance Skill DMG.",
        aim: "About 120% Energy Regen on Hsin.",
        note: "Take Crit Rate on the 4-cost only if your weapon and substats leave the ratio short: the set, passives and Crit weapons already give a lot of it. The usual 3-costs are Formrender and Soulfrayer; the usual 1-costs are Kernel Puppet: Joy and Fog Lionarch: Body.",
      },
    ],
  },
  {
    id: "electric-reflection",
    name: "Flash of Electric Reflection",
    icon: "/images/echoes/flash-of-electric-reflection.webp",
    role: "Electro sub-DPS",
    pill: "Sub-DPS for Electro Rover and Hsin",
    pillBis: false,
    twoPc: "Electro DMG +10%.",
    fivePc:
      "Inflicting Electro Flare grants +10% Electro DMG Bonus for 15s. While that effect is active, casting Outro Skill grants the incoming Resonator +25% Electro DMG Bonus for 15s.",
    who: "The swap-out set for Electro Flare appliers. Electro Rover is the cleanest user: apply Flare, finish the short rotation, Outro into Hsin with a 25% Electro DMG buff. It is also Hsin's sub-DPS setup, and Buling can run it situationally in Flare teams. Do not farm it first for Suoming: she does not apply Electro Flare reliably, so the 5-piece condition keeps falling off.",
    faces: ["electro-rover", "hsin", "buling"],
    members: [
      {
        cost: "4-cost",
        echoes: [
          {
            name: "Reminiscence: Suhsin the Inevitable",
            icon: "/images/echoes/reminiscence-suhsin-the-inevitable.webp",
          },
        ],
      },
      {
        cost: "3-cost",
        echoes: [
          { name: "Skywatch Lancer", icon: "/images/echoes/skywatch-lancer.webp" },
          { name: "Soulfrayer", icon: "/images/echoes/soulfrayer.webp" },
        ],
      },
      {
        cost: "1-cost",
        echoes: [
          { name: "Porcelain Picket", icon: "/images/echoes/porcelain-picket.webp" },
          { name: "Stone Picket", icon: "/images/echoes/stone-picket.webp" },
          { name: "Aureate Picket", icon: "/images/echoes/aureate-picket.webp" },
          { name: "Kernel Puppet: Worry", icon: "/images/echoes/kernel-puppet-worry.webp" },
        ],
      },
    ],
    farm: "The same route as Sworn Vigil: Heart of Flames Tacet Field in the Simulacrum Nexus, the Simulacrum Nexus Tacet Discord Nest, and overworld spawns in the Nexus. Farm one trip, build both Electro sets. The 4-cost again comes from the Ordinance of the Inevitable weekly boss.",
    builds: [
      {
        main: "Reminiscence: Suhsin the Inevitable",
        slots: [
          { cost: 4, stat: "Crit Rate", alt: "Crit DMG" },
          { cost: 3, stat: "Electro DMG" },
          { cost: 3, stat: "Electro DMG" },
          { cost: 1, stat: "ATK%" },
          { cost: 1, stat: "ATK%" },
        ],
        subs: "Crit Rate and Crit DMG first, then Energy Regen, Resonance Skill DMG and ATK%.",
        aim: "About 120% Energy Regen, so the rotation never stalls.",
        note: "Balance Crit Rate and Crit DMG for the wearer's own sub-DPS damage. Soulfrayer is the standout 3-cost: its own Outro effect stacks another Electro buff on the incoming Resonator.",
      },
    ],
  },
  {
    id: "tinged-yearning",
    name: "Flower of Tinged Yearning",
    icon: "/images/echoes/flower-of-tinged-yearning.webp",
    role: "Healer for Unison teams",
    pill: "Lily's set: farm it for her",
    pillBis: false,
    twoPc: "Healing Bonus +10%.",
    fivePc:
      "Healing a Resonator in the team increases the ATK of all Resonators in the team by 10% for 30s. Effects of the same name cannot be stacked. While the effect is active, if the Resonator gains Unison or triggers Unison Response, their ATK is further increased by 15%.",
    who: "Its user is confirmed: Lily, the 3.8 Spectro healer whose kit Kuro showed at the Nov 6 broadcast: a healer who gathers enemies and triggers Unison. Pick by team, the same split as her build page: Flower for Unison teams, Rejuvenating Glow for Echo teams and general play. Beta calculations found the two close; neither wins everywhere. Older healers (Shorekeeper, Verina) still get more from their existing sets. Flower is Lily's set, not a general healer upgrade.",
    faces: ["lily"],
    members: [
      {
        cost: "4-cost",
        echoes: [
          {
            name: "Thousand-Puppet Pavilion",
            icon: "/images/echoes/thousand-puppet-pavilion.webp",
          },
        ],
      },
      {
        cost: "3-cost",
        echoes: [
          { name: "Skywatch Lancer", icon: "/images/echoes/skywatch-lancer.webp" },
          { name: "Formrender", icon: "/images/echoes/formrender.webp" },
        ],
      },
      {
        cost: "1-cost",
        echoes: [
          { name: "Kernel Puppet: Fright", icon: "/images/echoes/kernel-puppet-fright.webp" },
          { name: "Kernel Puppet: Grief", icon: "/images/echoes/kernel-puppet-grief.webp" },
          { name: "Kernel Puppet: Reflection", icon: "/images/echoes/kernel-puppet-reflection.webp" },
          { name: "Kernel Puppet: Anger", icon: "/images/echoes/kernel-puppet-anger.webp" },
        ],
      },
    ],
    farm: "Heart of Stillness Tacet Field in the Simulacrum Nexus of Mengzhou, plus the Tacet Discord Nests in Mengzhou (up to 90 echoes a day without spending Waveplates, though drops are shared with Mengzhou's other Sonata Effects).",
    builds: [
      {
        main: "Formrender",
        slots: [
          { cost: 3, stat: "Energy Regen" },
          { cost: 4, stat: "Healing Bonus", alt: "HP%" },
          { cost: 3, stat: "Energy Regen" },
          { cost: 1, stat: "HP%" },
          { cost: 1, stat: "HP%" },
        ],
        subs: "Energy Regen first, then HP%, Crit Rate and Crit DMG.",
        aim: "About 260% Energy Regen in total.",
        note: "Formrender headlines this set, so the 3-cost takes the main slot and the 4-cost sits second. These match the build on [Lily's page](/characters/lily), checked against her live kit at the Version 3.8 launch.",
      },
    ],
  },
  {
    id: "feathered-trace",
    name: "Song of Feathered Trace",
    icon: "/images/echoes/song-of-feathered-trace.webp",
    role: "Havoc Bane DPS, Glacio Chafe support",
    pill: "Best in slot for Yangyang: Xuanling and Suisui",
    pillBis: true,
    twoPc: "Energy Regen +10%.",
    fivePc:
      "Upon inflicting Havoc Bane, gain Xuanling's Feather: +20% Crit Rate and +35% Heavy Attack DMG Bonus for 15s. Upon inflicting Glacio Chafe, gain Chongming's Feather: for every 1% of the wearer's Energy Regen, +0.1% ATK to all Resonators in the team (up to +25%), lasting 10s.",
    who: "One set, two jobs, and both belong to the December 3 reruns. Yangyang: Xuanling runs the Havoc Bane half as her damage set. Suisui runs the Glacio Chafe half as a team buffer, and she needs 250%+ Energy Regen to cash the full +25% team ATK. Nobody else in the roster uses this set; if you are not pulling on December 3, skip it.",
    faces: ["yangyang-xuanling", "suisui"],
    members: [
      {
        cost: "4-cost",
        echoes: [
          {
            name: "Thousand-Puppet Pavilion",
            icon: "/images/echoes/thousand-puppet-pavilion.webp",
          },
        ],
      },
      {
        cost: "3-cost",
        echoes: [{ name: "Forbidden Bastion", icon: "/images/echoes/forbidden-bastion.webp" }, { name: "Fog Lionarch", icon: "/images/echoes/fog-lionarch.webp" }],
      },
      {
        cost: "1-cost",
        echoes: [
          { name: "Smiter", icon: "/images/echoes/smiter.webp" },
          { name: "Smolder", icon: "/images/echoes/smolder.webp" },
          { name: "Fog Lionarch: Head", icon: "/images/echoes/fog-lionarch.webp" },
          { name: "Fog Lionarch: Body", icon: "/images/echoes/fog-lionarch.webp" },
          { name: "Kernel Puppet: Joy", icon: "/images/echoes/kernel-puppet-joy.webp" },
        ],
      },
    ],
    farm: "The Eastern Xuan Peaks and Western Fang Peaks Tacet Fields in Mengzhou (reached through the main quest \u201cThe Wind Before the Storm\u201d), plus Mengzhou's Tacet Discord Nests; the nest pool is shared with Mengzhou's other Sonata Effects.",
    builds: [
      {
        label: "Xuanling, damage",
        main: "Thousand-Puppet Pavilion",
        slots: [
          { cost: 4, stat: "Crit Rate", alt: "Crit DMG" },
          { cost: 3, stat: "Havoc DMG" },
          { cost: 3, stat: "Havoc DMG" },
          { cost: 1, stat: "ATK%" },
          { cost: 1, stat: "ATK%" },
        ],
        subs: "Crit Rate and Crit DMG first, then Heavy Attack DMG and ATK%.",
        aim: "About 120% Energy Regen and a Crit ratio near 70:250.",
      },
      {
        label: "Suisui, buffer",
        main: "Forbidden Bastion",
        slots: [
          { cost: 3, stat: "Energy Regen" },
          { cost: 4, stat: "Healing Bonus", alt: "HP%" },
          { cost: 3, stat: "Energy Regen" },
          { cost: 1, stat: "HP%" },
          { cost: 1, stat: "HP%" },
        ],
        subs: "Energy Regen first, then HP% and flat HP.",
        aim: "About 260% Energy Regen: the +25% team ATK caps at 250%.",
        note: "Her team buff scales with Energy Regen, so every piece that can roll it does.",
      },
    ],
  },
  {
    id: "quiet-snowfall",
    name: "Wishes of Quiet Snowfall",
    icon: "/images/echoes/wishes-of-quiet-snowfall.webp",
    role: "Glacio DPS",
    pill: "Best in slot for Hiyuki and Lucilla",
    pillBis: true,
    twoPc: "Glacio DMG +10%.",
    fivePc:
      "Inflicting Glacio Chafe increases Glacio DMG dealt by 10% for 15s and grants the Snowfall effect for 15s (can be triggered once every 25s). While Snowfall is active, dealing Resonance Liberation DMG removes it and increases Crit Rate by 25% for 6s; dealing Liberation DMG again extends that by 4s, up to 6 times. Casting an Outro Skill instead removes Snowfall and grants the incoming Resonator +25% Glacio DMG Bonus for 15s. When Snowfall is removed, only one of the two effects can trigger.",
    who: "Hiyuki's set: she applies Glacio Chafe constantly, so both Snowfall payoffs are built around her rotation, and she headlines the December 3 reruns. Lucilla runs it as a Glacio sub-DPS. Nobody else applies Chafe reliably enough to keep the set fed.",
    faces: ["hiyuki", "lucilla"],
    members: [
      {
        cost: "4-cost",
        echoes: [{ name: "Reminiscence: Threnodian \u2013 Voidborne Construct", icon: "/images/echoes/reminiscence-threnodian-voidborne-construct.webp" }],
      },
      {
        cost: "3-cost",
        echoes: [
          { name: "Ironhoof", icon: "/images/echoes/ironhoof.webp" },
          { name: "Frostbite Coleoid", icon: "/images/echoes/frostbite-coleoid.webp" },
          { name: "Windlash Coleoid", icon: "/images/echoes/windlash-coleoid.webp" },
          { name: "Glommoth", icon: "/images/echoes/glommoth.webp" },
        ],
      },
      {
        cost: "1-cost",
        echoes: [
          { name: "Tremor Warrior", icon: "/images/echoes/tremor-warrior.webp" },
          { name: "Iceglint Dancer", icon: "/images/echoes/iceglint-dancer.webp" },
          { name: "Shadow Stepper", icon: "/images/echoes/shadow-stepper.webp" },
        ],
      },
    ],
    farm: "The Mount Gjallar Tacet Field in Lahai-Roi (eastern Dimmr Plains, reached through the main quest \u201cStarlights from Yesterdays\u201d; the field also drops Reel of Spliced Memories), all Lahai-Roi Tacet Discord Nests, and overworld spawns, densest around Startorch Academy, the Upphaf Forest Ruins, and Dimmr Deep / Sealed Fissure.",
    builds: [
      {
        main: "Reminiscence: Threnodian \u2013 Voidborne Construct",
        slots: [
          { cost: 4, stat: "Crit Rate", alt: "Crit DMG" },
          { cost: 3, stat: "Glacio DMG" },
          { cost: 3, stat: "Glacio DMG" },
          { cost: 1, stat: "ATK%" },
          { cost: 1, stat: "ATK%" },
        ],
        subs: "Crit Rate and Crit DMG first, then ATK% and Resonance Liberation DMG.",
        aim: "About 120% to 130% Energy Regen on Hiyuki.",
      },
    ],
  },
];
