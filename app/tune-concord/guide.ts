import type { Guide } from "@/lib/guide";

/* Tune Concord, the Version 4.0 Resonance Mode. Official rule from Kuro's
   4.0 patch notes; mode mapping and pick rule checked Dec 29, 2026 against
   GachaFans' Anna guide, GachaCalculator's Tune Concord guide and Kuro's
   own Anna guide. */

export const guide: Guide = {
  title: "Tune Concord",
  sub: "Version 4.0's new Resonance Mode: damage over time that ignores enemy DEF. Anna runs it today; Lucielle answers it from January 14.",
  facts: [
    { value: "4.0", text: "The version that added Tune Concord, the third Off-Tune mode after Tune Rupture and Tune Strain." },
    { value: "DEF", text: "Response damage ignores the target's DEF, so it gains most against high-DEF bosses and elites." },
    { value: "1", text: "Shifting type per enemy at a time. A new Shifting replaces the old one, so modes do not stack." },
    { value: "Jan 14", text: "Lucielle arrives in Phase 2 and answers both Tune Concord and Tune Rupture." },
  ],
  sections: [
    {
      id: "how",
      chip: "How it works",
      title: "How it works",
      kind: "rows",
      rows: [
        { lead: "Shifting", text: "Hits fill the enemy's Off-Tune Level. A Resonator in Resonance Mode - Tune Concord marks the enemy with Tune Concord - Shifting while that gauge fills." },
        { lead: "Interfered", text: "A Tune Break from anyone on the team turns the mark into Tune Concord - Interfered for a limited time. That window is when the mode pays out." },
        { lead: "Response", text: "A Resonator who can respond attacks into Interfered and deals extra damage over time that ignores the target's DEF, per Kuro's 4.0 patch notes. Small hits over several seconds, not one burst, so the target needs to live long enough for the ticks." },
        { lead: "One mark only", text: "An enemy carries one kind of Shifting at a time. Concord, Rupture and Strain overwrite each other, so a team commits to one mode per fight." },
        { lead: "Defense Level", text: "Since 4.0 the game shows an enemy's Defense Level and attribute RES under its HP bar for 2 seconds when a fight starts. High Defense Level is the signal that DEF-ignoring damage earns its slot." },
      ],
      note: "Normal attacks and skills still go through DEF. Only the Concord response damage skips it, so DEF reduction does nothing for that part.",
    },
    {
      id: "pick",
      chip: "Pick rule",
      title: "Concord or Rupture: the pick rule",
      intro: "Anna is the switch. She locks in one Resonance Mode on her skill page before combat, and the mode decides what her Outro gives the next Resonator.",
      kind: "rows",
      rows: [
        { lead: "The rule", text: "If your damage dealer inflicts Tune Rupture - Shifting, run Anna in Tune Rupture. If not, run Tune Concord. Anna's own Shifting does not count toward the Rupture bonus." },
        { lead: "Tune Concord Outro", text: "16 seconds of 15% All DMG Amplification plus 25% Basic Attack DMG Amplification. No condition to meet, which makes Concord the safer default when you are not sure." },
        { lead: "Tune Rupture Outro", text: "16 seconds of 15% All DMG Amplification, rising to 40% once the next Resonator inflicts Tune Rupture - Shifting. Without a partner who can do that, more than half the Outro is lost." },
        { lead: "Damage shape", text: "Concord pays in small DEF-ignoring hits over several seconds. Rupture pays in one large hit, at most every 8 seconds per enemy. Long boss fights favour Concord ticks; short windows favour the Rupture hit." },
        { lead: "Best partners", text: "Concord suits Basic Attack damage dealers such as Suoming. Rupture suits Aemeath and other Resonators who inflict Tune Rupture - Shifting themselves." },
      ],
    },
    {
      id: "anna",
      chip: "Anna's sets",
      title: "Anna's set for each mode",
      intro: "Each mode wears its own five-piece set. Farming one set locks Anna to that mode until the second set is built; Moonlit Clouds covers either mode while you farm. Full build on [Anna's page](/characters/anna).",
      kind: "rows",
      rows: [
        { lead: "Concord: Thorns of Ambition", text: "Main Echo Polemos. Self-healing grants Truce and inflicting Tune Concord - Shifting grants Compulsion; Outro with both gives the incoming Resonator 40% ATK for 15 seconds, and Polemos adds 10% more. The 2-piece is Fusion DMG +10%, which Anna uses." },
        { lead: "Rupture: Pact of Neonlight Leap", text: "Main Echo Hyvatia. Outro gives the incoming Resonator 15% ATK, plus 0.3% per point of their Tune Break Boost up to 15% more, for 15 seconds. Hyvatia adds 10% All-Attribute DMG Bonus. The 2-piece Spectro DMG does not help Fusion Anna; the 5-piece is the point." },
        { lead: "Off-Tune Buildup Rate", text: "Anna turns the next Resonator's Off-Tune Buildup Rate into Tune Break Boost: 8 points for every 10% above 100%, capped at 40 points at 150%. The buffed Resonator needs the rate, not Anna. Mornye's Syntony Field adds 50% nearby, which reaches the cap from the base 100%." },
      ],
    },
    {
      id: "who",
      chip: "Who uses it",
      title: "Who uses it",
      kind: "rows",
      rows: [
        { lead: "Anna", text: "Live now, on banner to January 14. The first Resonator who can inflict Tune Concord - Shifting, and she responds to it too. She also carries the Rupture mode, so one slot covers both team types." },
        { lead: "Lucielle", text: "Phase 2, from January 14. Official Combat Roles list Tune Concord Response, Tune Rupture Response and Off-Tune Buildup Rate, on top of support and healing. She answers the mark; she does not set it." },
        { lead: "Mornye", text: "No Concord mark of her own. Her value here is the Syntony Field raising Off-Tune Buildup Rate, which feeds Anna's Tune Break Boost conversion and speeds up Tune Breaks." },
        { lead: "Everyone else", text: "Until Lucielle lands, Anna is the only Concord user. A team without her gets nothing from this mode yet, and Strain or Fusion Burst teams are not her home in either mode." },
      ],
      note: "Endgame relevance is real but narrow today: the Endstate Matrix Phase I board already rewards Tune Concord play on its first boss, and high-DEF bosses are where the ticks gain most. See the [Endstate Matrix guide](/endstate-matrix).",
    },
  ],
  sources:
    "Sources: Kuro's Version 4.0 patch notes (official Concord rule, Anna and Lucielle Combat Roles, Defense Level display); GachaFans' Anna guide updated Dec 29, 2026 (mode table, pick rule, sets); GachaCalculator's Tune Concord guide published Dec 28, 2026 (damage shape, Off-Tune conversion, Mornye field); Kuro's official Anna guide (Thorns of Ambition text, mode set mapping). Checked Dec 29, 2026.",
};
