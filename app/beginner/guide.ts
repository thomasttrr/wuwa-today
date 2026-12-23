import type { Guide } from "@/lib/guide";

/* The Beginner guide's content, drawn by components/guide/GuidePage. One
   guide in place of the old hub and its four pages (Start here, the Convene
   guide, First teams, Mistakes); their anchors live on as section ids and
   aliases, and their URLs redirect to the matching chip. Facts unchanged
   from those pages, rewritten to the guides' copy rules. */

export const guide: Guide = {
  title: "Beginner guide",
  sub: "New to Solaris-3? Your free roster, the beginner banners, three starter teams and the mistakes that cost Astrite.",
  facts: [
    { value: "5", text: "Resonators you can own without spending, plus Sanhua when her login event runs." },
    { value: "UL 45", text: "A free 5★ weapon, once per account." },
    { value: "80", text: "pulls at most to your Beginner's Choice 5★." },
    { value: "160", text: "pulls is the worst case for a limited 5★." },
  ],
  sections: [
    /* ---------- First week ---------- */
    {
      id: "first-week",
      aliases: ["roster"],
      chip: "First week",
      title: "Your free roster",
      intro: "Five of these are earnable without spending, a full team before you touch a banner; Sanhua depends on her login event.",
      kind: "rows",
      rows: [
        {
          lead: "Rover",
          tag: "Spectro",
          element: "Spectro",
          text: "Your protagonist. Rover starts Spectro; follow the main story to unlock more elemental forms.",
        },
        { lead: "Yangyang", tag: "Aero", element: "Aero", text: "Joins you in the Prologue, alongside [Chixia](/characters/chixia)." },
        { lead: "Chixia", tag: "Fusion", element: "Fusion", text: "Joins you in the Prologue, alongside [Yangyang](/characters/yangyang)." },
        {
          lead: "Baizhi",
          tag: "Glacio",
          element: "Glacio",
          text: "From the tutorial Convene at Huaxu Academy (talk to Mortefi).",
        },
        {
          lead: "Sanhua",
          tag: "Glacio",
          element: "Glacio",
          text: "Originally a day-5 login reward (Gifts of Thawing Frost). Check your current login events in-game to see if she is active.",
        },
        { lead: "Yuanwu", tag: "Electro", element: "Electro", text: "Clear the Stable Zone in the Tower of Adversity." },
      ],
    },
    {
      id: "milestones",
      chip: "First week",
      title: "Union Level milestones",
      intro:
        "Union Level is your account level. It gates content, Echoes and some of the best free pulls. The main story is the fastest way up; side content and exploration fill the gaps.",
      kind: "rewards",
      groups: [
        {
          head: "Awakening Journey rewards",
          rows: [
            { value: "UL 5", unit: "milestone", astrite: 200, rest: "Lustrous Tide ×5. Opens the New Voyage Companions Convene once the story reaches it." },
            { value: "UL 15", unit: "milestone", astrite: 400, rest: "Lustrous Tide ×5. Keep pushing the main story." },
            { value: "UL 25", unit: "milestone", astrite: 0, rest: "Lustrous Tide ×15, Crystal Solvent ×2. Hold the Solvent for now (see [Mistakes](/beginner#mistakes))." },
            { value: "UL 35", unit: "milestone", astrite: 0, rest: "Lustrous Tide ×15, Crystal Solvent ×4. Still too early to spend on refills." },
            { value: "UL 45", unit: "milestone", astrite: 1000, rest: "Winter Brume selector: a free 5★ weapon, once per account." },
          ],
        },
        {
          head: "Content unlocks",
          sub: "",
          rows: [
            { value: "UL 8", unit: "unlocks", astrite: 0, rest: "Daily activities and the Guidebook" },
            { value: "UL 10", unit: "unlocks", astrite: 0, rest: "Tacet Fields, where you farm Echoes" },
            { value: "UL 14", unit: "unlocks", astrite: 0, rest: "Main Quest Chapter 1, Act 4" },
            { value: "UL 20", unit: "unlocks", astrite: 0, rest: "The SOL3 Phase Ascension I quest" },
            { value: "UL 22", unit: "unlocks", astrite: 0, rest: "Co-op" },
            { value: "UL 40", unit: "unlocks", astrite: 0, rest: "SOL3 Phase II" },
            { value: "UL 60", unit: "unlocks", astrite: 0, rest: "SOL3 Phase III" },
          ],
        },
      ],
    },
    {
      id: "echoes",
      chip: "First week",
      title: "Echoes and the Data Bank",
      intro: "The system beginners underestimate, and the one that gates your gear.",
      kind: "rows",
      rows: [
        { lead: "Cost", text: "Common Echoes cost 1, Elites 3, Overlords and Calamities 4. The usual layouts across five slots are 4-3-3-1-1 or 4-4-1-1-1." },
        { lead: "Rarity", text: "Green 2★, then blue 3★, purple 4★ and gold 5★. A gold Echo levels to 25 and holds five substats." },
        { lead: "Substats", text: "They roll every 5 levels with Tuners. Invest in purple and gold Echoes, not greens." },
        {
          lead: "The Data Bank is the gate",
          text: "Union Level raises your SOL3 Phase, the Phase caps your Data Bank, and the Data Bank sets your Echo rarity. Raise UL, finish the ascension quests, then level the Data Bank.",
        },
        {
          lead: "4★ and 5★ Echoes",
          text: "4★ Echoes need roughly Phase 3, and 5★ Echoes roughly Phase 4. Parked on a low world phase, your Echo rarity stays capped however much you farm.",
        },
      ],
    },

    /* ---------- Convene ---------- */
    {
      id: "convene",
      aliases: ["flow"],
      chip: "Convene",
      title: "The beginner banners",
      intro: "Whichever starter flow your account shows hands you a guaranteed 5★. Check your Convene list in game to see which one applies to you.",
      kind: "rows",
      rows: [
        {
          lead: "Utterance of Marvels",
          tag: "Classic flow",
          text: "Ten pulls cost 8 Lustrous Tides. Within 50 pulls you get one random 5★ from the standard pool: Verina, Encore, Calcharo, Jianxin or Lingyang. Once it resolves, Beginner's Choice Convene replaces it, and its pity doesn't carry over to other banners.",
        },
        {
          lead: "Beginner's Choice Convene",
          tag: "Classic flow",
          text: "Choose one of five 5★s (Calcharo, Encore, Jianxin, Lingyang, Verina) and it's guaranteed within 80 pulls. Characters only, no 5★ weapons, and no time limit. Once your pick arrives, the banner is gone for good.",
        },
      ],
    },
    {
      id: "new-voyage",
      chip: "Convene",
      title: "A note on the newer flow",
      intro: "Not yet verified for fresh accounts: check in game before planning around it.",
      kind: "rows",
      rows: [
        {
          lead: "New Voyage Companions",
          tag: "Unverified",
          text: "A newer beginner banner that opens at Union Level 5 (after reaching Jinzhou City Gate in the story) and stays open for 31 days.",
        },
        {
          lead: "What it offers",
          text: "A pick of eight limited 5★s (Shorekeeper, Camellya, Jinhsi, Changli, Jiyan, Yinlin, Zhezhi, Xiangli Yao), guaranteed within 160 pulls. Pulls and pity don't carry over once the window closes.",
        },
        {
          lead: "Which one you'll see",
          text: "We haven't verified which flow fresh accounts see first in 4.0. If yours shows New Voyage Companions instead of Beginner's Choice, that's your current flow.",
        },
      ],
    },
    {
      id: "pity",
      chip: "Convene",
      title: "Pity rules, in one pass",
      intro: "How the guarantees work on every kind of banner.",
      kind: "rows",
      rows: [
        { lead: "The guarantees", text: "A 4★ within 10 pulls, a 5★ within 80. Soft pity ramps up from about pull 65 to 70." },
        {
          lead: "Character banners are 50/50",
          text: "At 80 pulls it's a coin flip for the featured Resonator. Lose it and the next 80 guarantee them, so 160 pulls is the true worst case.",
        },
        { lead: "Pity carries over", text: "To the next banner of the same family." },
        { lead: "Weapons have no 50/50", text: "On Absolute Pulsation and Drawn Edges, the 5★ within 80 pulls is always the weapon you targeted." },
        {
          lead: "Drawn Edges",
          tag: "Permanent",
          text: "Pick one of five standard weapons (Emerald of Genesis, Lustrous Razor, Static Mist, Abyss Surges, Cosmic Ripples), guaranteed within 80 pulls.",
        },
      ],
    },
    {
      id: "spend",
      chip: "Convene",
      title: "Where your pulls go",
      intro: "The short version of the whole game.",
      kind: "rows",
      rows: [
        {
          lead: "Beginner banners first",
          tag: "Do this",
          text: "Use the pulls the game gives you on Utterance of Marvels, then Beginner's Choice (or New Voyage Companions, if that's your flow).",
        },
        {
          lead: "Limited banners with the rest",
          tag: "Do this",
          text: "Spend Radiant Tides and Astrite on limited featured character Convenes, the only place to get limited 5★s. [Banners](/banners) shows what's up now.",
        },
        {
          lead: "Never the standard banner",
          tag: "Don't",
          text: "It gives the same Resonators as Beginner's Choice, slowly, forever. Limited banners don't come back on a schedule.",
        },
      ],
    },

    /* ---------- First teams ---------- */
    {
      id: "first-teams",
      aliases: ["teams"],
      chip: "First teams",
      title: "Three starter teams",
      intro: "Two are fully free; the third needs only your Beginner's Choice pick. Pick one, invest only in it, and don't spread resources across the bench.",
      kind: "teams",
      groups: [
        {
          rows: [
            {
              name: "Day-one roster",
              tag: "All free",
              why: "Rover leads and deals the damage. Swap to Yangyang for support, and to Baizhi whenever the team needs healing. Use skills as they come off cooldown; there's no strict combo.",
              faces: ["spectro-rover", "yangyang", "baizhi"],
            },
            {
              name: "Beginner's Choice upgrade",
              tag: "Beginner banners",
              why: "Pick Calcharo on Beginner's Choice (or land Encore). Sanhua sets up with her skills, then Calcharo takes the field while her buffs are live. Swap to Baizhi to heal, then loop.",
              faces: ["calcharo", "sanhua", "baizhi"],
            },
            {
              name: "Tower unlock crew",
              tag: "All free",
              why: "Yuanwu drops his coordinated damage, then Chixia takes over at range for her damage window. Baizhi swaps in to heal.",
              faces: ["chixia", "yuanwu", "baizhi"],
            },
          ],
        },
      ],
      note: "Each team runs Main DPS, Sub-DPS, then Support. Rotations are simple on purpose: you're learning the game, not a combo.",
    },
    {
      id: "rules",
      chip: "First teams",
      title: "Team rules for beginners",
      kind: "rows",
      rows: [
        {
          lead: "Every team needs a healer",
          text: "Baizhi covers every team above until you pull a 5★ support. Verina, on the beginner selector, is the usual next step.",
        },
        {
          lead: "One carry, one support, one healer",
          text: "Feed your limited materials to those three. Leveling a fourth or fifth Resonator early starves the core team.",
        },
        {
          lead: "Use Beginner's Choice to fill a gap",
          text: "The five options are Calcharo, Encore, Jianxin, Lingyang and Verina. A carry (Calcharo, Encore) or the healer everyone uses (Verina) covers the most common gaps on a fresh roster. [How the selector works](/beginner#convene).",
        },
      ],
    },

    /* ---------- Mistakes ---------- */
    {
      id: "mistakes",
      chip: "Mistakes",
      title: "Five mistakes to avoid",
      intro: "Each of these costs resources you can't get back. Each fix is one decision, made once.",
      kind: "list",
      rows: [
        {
          lead: "Spending Astrite on the standard banner",
          text: "It gives the same 5★s as Beginner's Choice, slowly, with no featured Resonator to work toward. Instead, save Astrite and Radiant Tides for limited character Convenes: limited Resonators return only on reruns, and standard ones never leave.",
        },
        {
          lead: "Leveling every character",
          text: "Materials are scarce early, and spreading them across six or seven Resonators leaves a bench of half-built units. Instead, pick one core team (carry, sub-DPS, healer) and invest only in those three until they're stable.",
        },
        {
          lead: "Raising SOL3 Phase before you're ready",
          text: "The ascension quest (UL 20, then Phase II at 40 and III at 60) raises the world level, and every enemy scales with it; your Resonators don't. Instead, max your core team's levels, weapons and skills before each quest. If overworld fights feel spongy, you rushed it.",
        },
        {
          lead: "Burning Crystal Solvent and Astrite refills early",
          text: "A Waveplate refill at a low Union Level buys fewer drops than the same refill later. Instead, hoard Solvent until a high UL; the UL 25 and UL 35 chests hand you more for free.",
        },
        {
          lead: "Ignoring the Data Bank",
          text: "Echo quality is your main gear progression, and the Data Bank gates it: if you farm on a low SOL3 Phase, you won't see a 5★ Echo. Instead, level the Data Bank as it unlocks, and save Tuners and EXP for purple and gold Echoes.",
        },
      ],
      note: "Back after a break? 3.8 made farming kinder: a Material Locator in the Guidebook and the Ascension Planner jump you to the challenge that drops what you need, and Rover keeps one saved Echo set per element. In 4.0 the Planner Recommended Lineup feature is temporarily unavailable while it is upgraded. Pioneer Experience lets eligible players start the Chapter V Prologue early without touching their Main Quest progress, featured 5-stars get Path of Growth Team Tutorials, and HP Lock in Combat (on by default) protects story fights in 4.0 Main Quests. Returning-player Support Resonators rotated to Carlotta, Cantarella, Cartethyia, Lupa and Phrolova; reselect them after updating.",
    },
  ],
  sources:
    "Sources: Game8 (Beginner's Choice, New Voyage Companions, Union Level), Rock Paper Shotgun (pity, the voucher), Eurogamer (the banner list), ScreenRant and shattered.io (pity rules), beebom (the Echo system), Pocket Tactics and Siliconera (Union Level rewards), and beginner guides by sportskeeda, techbloat and z2u. Baizhi's tutorial Convene has one strong source so far. Beginner banners last re-verified in 3.7; Echo details as of 3.8; Version 4.0 left beginner banners and pity unchanged but added Pioneer Experience, Team Tutorials, Journey Log and Chronicle navigation, HP Lock, and the Support Resonator rotation (Kuro 4.0 patch notes, checked Dec 22, 2026).",
};
