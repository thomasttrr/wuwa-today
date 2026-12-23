import type { Guide, SetCard } from "@/lib/guide";
import { ECHO_SETS, type EchoSet } from "@/lib/echo-sets";

/* The Echo sets guide's content, drawn by components/guide/GuidePage. The
   five sets come from lib/echo-sets.ts (shared with the Resonator pages'
   links and the search), each card at #set-<id>; then the new echoes and
   the farming plan. Old anchors #sets, #new-echoes and #farming stay. */

/** An echo's icon, found among the set's members. */
const iconOf = (s: EchoSet, name: string) => s.members.flatMap((m) => m.echoes).find((e) => e.name === name)?.icon;

const card = (s: EchoSet): SetCard => ({
  id: s.id,
  name: s.name,
  icon: s.icon,
  role: s.pillBis ? `${s.role}, best in slot` : s.role,
  twoPc: s.twoPc,
  fivePc: s.fivePc,
  faces: s.faces,
  text: s.who,
  builds: s.builds.map((b) => ({ ...b, mainIcon: iconOf(s, b.main) })),
  members: s.members,
  details: [{ label: "Where to farm", text: s.farm }],
});

/** The new echoes' icons, by name, from the sets that roll them. */
const echoIcon = (name: string) => ECHO_SETS.map((s) => iconOf(s, name)).find(Boolean);

export const guide: Guide = {
  title: "Echo sets",
  sub: "The Sonata sets worth farming in Version 4.0: the two new sets, the five recent farms, who wears each and where it drops.",
  facts: [
    { value: "2", text: "new sets in 4.0: Thorns of Ambition for Anna, Vow for Tomorrow for Lucielle." },
    { value: "3", text: "weekly claims of Suhsin, the 4-cost both Electro sets want." },
    { value: "90", text: "free echoes a day at most from the Tacet Discord Nest." },
    { value: "Jan 25", text: "Chord Cleansing doubles Tacet Field drops for a week, from January 25." },
  ],
  sections: [
    {
      id: "sets",
      chip: "Sets to farm",
      title: "The sets to farm",
      intro:
        "Version 4.0 added two Sonata sets in the New Federation. Thorns of Ambition is Anna's Tune Concord set: 2-piece Fusion DMG +10%, and at 5 pieces a self-heal (Truce) plus Tune Concord Shifting (Compulsion) makes her Outro give the incoming Resonator +40% ATK for 15s, with Polemos as the main Echo. Vow for Tomorrow is built for Lucielle: 2-piece Healing Bonus +10%, and at 5 pieces healing allies (Dusk) plus deducting her own HP (Dawn) grants nearby teammates up to +25% All-Attribute DMG Bonus for 30s, scaling with her Energy Regen. In Tune Rupture Anna instead runs the older Pact of Neonlight Leap with Hyvatia. The five sets below are the recent farms for Hsin, Suoming, Lily, Xuanling, Suisui and Hiyuki.",
      kind: "sets",
      sets: ECHO_SETS.map(card),
    },
    {
      id: "new-echoes",
      chip: "New echoes",
      title: "The 3.7 echoes, still farmed",
      intro: "3.7 added five new echoes plus a weekly-boss Reminiscence. Only the main-slot effects matter for builds; the rest are set pieces.",
      kind: "rows",
      rows: [
        {
          lead: "Reminiscence: Suhsin the Inevitable",
          icon: echoIcon("Reminiscence: Suhsin the Inevitable"),
          tag: "4-cost",
          text: "Rolls Sworn Vigil or Electric Reflection. Cast to deal Electro DMG. In the main slot it grants the wearer +10% Electro DMG, plus another +10% for 30s after inflicting Electro Flare, gaining Unison, or triggering Unison Response. The main Echo for both new Electro sets: farm it from the Ordinance of the Inevitable weekly boss.",
        },
        {
          lead: "Formrender",
          icon: echoIcon("Formrender"),
          tag: "3-cost",
          text: "Rolls Sworn Vigil or Tinged Yearning. Summons a Formrender dealing Fusion DMG; the wearer gains +10% Energy Regen while it sits in the main slot. CD 20s. The Energy Regen makes it a quiet support pick, and it is one of the two consensus 3-costs for Sworn Vigil builds.",
        },
        {
          lead: "Soulfrayer",
          icon: echoIcon("Soulfrayer"),
          tag: "3-cost",
          text: "Rolls Sworn Vigil or Electric Reflection. Summons a Soulfrayer dealing Electro DMG 3 times. Casting Outro within 15s after summoning grants the incoming Resonator +12% Electro DMG Bonus for 15s. CD 20s. The support main-Echo pick for Electro Flare teams.",
        },
        {
          lead: "Skywatch Lancer",
          icon: echoIcon("Skywatch Lancer"),
          tag: "3-cost",
          text: "Rolls Electric Reflection or Tinged Yearning. Summons a Skywatch Lancer to attack the target, dealing Aero DMG 6 times. CD 15s. Mostly a set piece for its two Sonatas. 3.7's new Phantom (shiny) Echo is Skywatch Lancer, for collectors.",
        },
        {
          lead: "Jade Nether Serpent",
          icon: echoIcon("Jade Nether Serpent"),
          tag: "1-cost",
          text: "Rolls Sworn Vigil. Bombards the target with fireballs: five small Fusion DMG hits, then one larger one. CD 8s. A Sworn Vigil 1-cost filler with a fast, cheap skill.",
        },
        {
          lead: "Bloomburst Puppet",
          icon: echoIcon("Bloomburst Puppet"),
          tag: "1-cost",
          text: "Rolls Sworn Vigil. Startles the target with a quick burst of Glacio DMG hits. CD 8s. The other new Sworn Vigil 1-cost; run whichever of the two rolls with the better substats.",
        },
      ],
    },
    {
      id: "farming",
      chip: "Farming plan",
      title: "The farming plan",
      intro: "The New Federation feeds the two 4.0 sets; Mengzhou and Lahai-Roi feed the five below. Spend Waveplates in this order.",
      kind: "list",
      rows: [
        {
          lead: "New Federation fields and nests",
          tag: "Version 4.0",
          text: "Thorns of Ambition and Vow for Tomorrow drop only on the new New Federation Echoes (Polemos, Ceto, Wreck Shark, Wreckborn Siren and friends). Farm these first if you pulled Anna, and bank Vow pieces ahead of Lucielle on January 14.",
        },
        {
          lead: "Heart of Flames Tacet Field",
          tag: "Simulacrum Nexus",
          text: "Drops both Electro sets. The default daily farm for anyone building Hsin, Suoming or Electro Rover.",
        },
        {
          lead: "Ordinance of the Inevitable",
          tag: "Weekly boss",
          text: "The only source of Reminiscence: Suhsin the Inevitable, the 4-cost both Electro sets want. Three claims a week; start now, it is the real bottleneck.",
        },
        {
          lead: "Simulacrum Nexus Tacet Discord Nest",
          text: "Free daily echo hunting (up to 90 a day, no Waveplates) across Mengzhou's Sonata Effects. Slower per set, but it costs nothing.",
        },
        {
          lead: "Heart of Stillness Tacet Field",
          text: "Flower of Tinged Yearning's field. The farm if you're building Lily; otherwise your Waveplates are worth more in Heart of Flames.",
        },
        {
          lead: "Eastern Xuan Peaks and Western Fang Peaks Tacet Fields",
          tag: "Mengzhou",
          text: "Song of Feathered Trace. The set for Xuanling and Suisui; Suisui wants Energy Regen rolls above all.",
        },
        {
          lead: "Mount Gjallar Tacet Field",
          tag: "Lahai-Roi",
          text: "Wishes of Quiet Snowfall for Hiyuki and Lucilla. It shares the field with Reel of Spliced Memories, so expect split drops.",
        },
        {
          lead: "Chord Cleansing, Jan 25 to Feb 1",
          tag: "Event",
          text: "The recurring event doubles Tacet Field echo drops and echo leveling materials for a week. You get three double claims a day at the usual 60 Waveplates each. Claims refresh at the 04:00 server reset and do not carry over, so spend all three every day. The Version 4.0 run is January 25 to February 1, 2027 (server time), per Kuro's official 4.0 calendar. Unlock is Union Level 19. Aim them at the field for the set you are building: it is the cheapest window of the patch to finish both Electro sets and Flower.",
        },
      ],
      note: "Echoes roll their Sonata from the set list above when they drop, so a member echo found in the overworld can land on either of its two Sonatas. Tacet Fields are how you aim at one set.",
    },
  ],
  sources:
    "Set bonuses, member lists and farm routes checked against the official Version 3.7 patch notes, Game8's Sonata Effect pages, the Wuthering Waves Wiki, EnjoyGM's 3.7 echo sets guide, Mone's 3.7 echoes guide and Prydwen's echo database. Feathered Trace and Quiet Snowfall checked against Game8 and the Wiki on November 13, 2026; Feathered Trace's Heavy Attack bonus is +35% (the Wiki and three guides), and Game8's 25% is the outlier. Flower of Tinged Yearning's numbers match Lily's live build at the 3.8 launch. The 4.0 sets were checked December 22, 2026 against Kuro's official Version 4.0 patch notes (5-piece text) plus Game8, wuwabuild and tlnd.cc for the 2-piece bonuses and main Echoes. The [Hsin](/characters/hsin) and [Suoming](/characters/suoming) pages carry the per-character versions.",
};
