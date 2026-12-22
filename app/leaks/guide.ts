import { SEVEN } from "@/app/version/preview-40-data";
import type { StripCard } from "@/lib/cards";
import type { ClaimMedia, Guide, GuideClaim, GuideRow } from "@/lib/guide";

/* The Leaks guide's content, drawn by components/guide/GuidePage. Every
   claim carries News' evidence tag (lib/leak-tags.ts). The cast's cards
   reuse Version's official seven; each card's sheet lists the claims that
   name that Resonator (Anna's and Lucielle's take their whole section).
   Old anchors #timeline, #anna, #lucille, #region, #wider-cast and #sources
   are the section ids. */

const ANNA: GuideClaim[] = [
  {
    tag: "Repeated leak",
    lead: "She opens Version 4.0",
    text: "as the Phase 1 banner and the player's guide into the New Federation: every roadmap summary puts her first. Kuro confirmed the slot at the December 11 preview broadcast: Anna opens Phase 1 on December 22.",
  },
  {
    tag: "In-game lore",
    lead: "A noble of the New Federation.",
    text: "Leaks make her the daughter of an aristocratic family; the Federation's upper class is real in-game lore (Mortefi was born into it), and Lily's official profile ties the Federated Cities to the Resonator War.",
  },
  {
    tag: "Single leak",
    lead: "The “Underwater Queen,” and Lily's old friend.",
    text: "Story leaks make Anna a former doctor of the Clotho Doctors Alliance (the alliance named in Lily's official profile) and Lily's classmate before the Resonator War split them up; her Japanese voice is given as Aya Endo (from Lily's 3.8 beta lines, via Tieba). A spoiler-heavy Seele dump (November 20) adds that Resonance left her unfit to practice, that she built a gray-zone underwater “Free Port,” and that she supplies a hallucinogenic canned Resonance energy while harvesting despair. One post: treat it as a sketch, not a script.",
  },
  {
    tag: "Single leak",
    lead: "Sub-DPS on Tune Break (role leak).",
    text: "Kuro confirmed Fusion and Rectifier on November 20. The leaked role tags (@wuwaguy, November 19) list her as a Sub-DPS, DMG Amplifier and Hybrid built around Tune Break. Earlier leaks had her on Pistols or a Broadblade before her Rectifier (which swings like a scythe) was revealed.",
  },
  {
    tag: "Datamined",
    lead: "Her model files circulate three ways.",
    text: "encore.moe (the database mirroring the 4.0 beta client) offers a “3D Model Download” for Anna: a .zip of about 30 MB (mesh, textures, materials, animations, props; the format inside is not labeled). A Garry's Mod playermodel port is on Steam Workshop (SheepyLord, November 10, 81 MB, model credited to Kuro, previews matching the datamined renders). A GitHub PMX/FBX set (Phoshco, November 10) has no provenance and reads as fan-made, as does a Blender recreation (qiqi3d, DeviantArt). Recorded here, never hosted: model files are not hosted on this site.",
  },
  {
    tag: "Speculation",
    lead: "A fan-made 3D model port circulates on Patreon.",
    text: "A port of Anna by Shaoqin (body model from Dab_Neko) is on Patreon (XNeko_258, December 6): a download page with a usage manual and preview images, and no claim of extraction from the beta client, so it reads as fan-made, like the other ports above. Recorded here, never hosted: model files are not hosted on this site. Source: [Patreon post](https://www.patreon.com/XNeko_258/posts/anna-177405471).",
  },
  {
    tag: "Single leak",
    lead: "She may already be in the game.",
    text: "A Seele text graphic (November 9) says Anna (and Amethyst) appear in the Version 3.8 storyline, months before her banner. No screenshots came with it; players finishing the 3.8 story will settle it.",
  },
  {
    tag: "Single leak",
    lead: "Her Resonance Chain names are out.",
    text: "Nanako's beta cards (November 28): Scarlet Verdict, New Moon Eclipsed, Full Moon Crowned, Beyond the Sun, Within the Shade, Flawed Justice, and May My Reverie Never End. Her fourth chain raises her ATK by 20%, and the chain runs through her Bloodthirst stacks and her two Resonance Modes: Tune Rupture and Tune Concord. Beta text; subject to change.",
  },
  {
    tag: "Datamined",
    lead: "Her kit changed in the 4.0.0+2 beta build.",
    text: "Nanoka's database diff between the 4.0.0 and 4.0.0+2 builds (December 5): a new Basic Attack, Crescent Moon Waltz, with damage and interruption immunity while casting; her base Resonance Skill now stagnates enemies, and Voracity: Thorncage stagnates and pulls them in; a new Forte response, Bloom of Voracity, deals Fusion Tune Concord damage that ignores defense and strips a stack of Tune Concord: Interfered. Her Bloodbathed state and Outro buffs now last 16 seconds, up from 14. Her second chain's Tune Break boost rose, its cap up from 40 to 60, and her sixth chain now grants 25% All DMG Amplification for 16 seconds. Beta text; subject to change.",
  },
  {
    tag: "Datamined",
    lead: "Her signature weapon: “Nightmare's Desire.”",
    text: "The beta weapon card (Nanako, November 28) shows a 5-star Rectifier at Attack 588 and 24.3% Crit Rate; a weapon-menu screenshot the same morning read the Attack as 587, so one digit is unsettled. Its effect pays Fusion DMG Bonus and a team damage buff when the wielder inflicts Tune Concord – Shifting or Tune Rupture – Shifting: Anna's two modes.",
  },
  {
    tag: "Single leak",
    lead: "The beta footage pile.",
    text: "Gameplay landed November 28 (Seele; @wuwaguy; cleaner FS copies), with an early kit summary reading her as a Fusion Rectifier sub-DPS on Bloodthirst stacks, switching between Tune Rupture and Tune Concord. Also circulating: her menu animations in full (FS, 1:37: idles, Lv. 90 panel, clawed gauntlet, and a red, hatless second form), second-form attacks that turn on timing inputs (Sleepy), her Tune Break on video (Sleepy), two minutes of idles (Sleepy), more gameplay (Sleepy, November 29), a full showcase at 3:29 (@wuwaguy, November 29), an 11-second English voice clip (pero, November 10; no VA named), a numbers comparison against Lynae (Mawla, November 28), a 13-image photo set (Pero, November 29), a posed shot of Anna and Lucielle together (Pero), and the S6 title template for both chains (Seele, November 29). Videos and images only; none are hosted here.",
  },
  {
    tag: "Single leak",
    lead: "Her accessory: a Crown, and it is paid.",
    text: "Seele's accessories post (November 28) names it; posts via SLL (@wuwaguy) picture the Crown itself and describe it as a paid item, and a Solon render shows her second form wearing it. A text graphic, with no stats or effects attached to any of it.",
  },
  {
    tag: "Single leak",
    lead: "Two team environmental effects.",
    text: "“The Sun, Moon and the Red Crescent” triggers when Augusta, Iuno and Anna all use their Liberations together (@wuwaguy, November 29, explaining an earlier title-only FS post). A second, “Moon Goddess Team,” names Hiyuki, Iuno and Anna (@wuwaguy, November 29). Anna and Iuno sit in both trios, which suggests a whole family of these effects.",
  },
  {
    tag: "Datamined",
    lead: "Her banner splash art, fullscreen and uncropped.",
    text: "Fullscreen stills of Anna's banner splash art surfaced on December 12 (u/NathLWX, Reddit): the same art as the animated banner clip, converted from the game's Spine files, but uncropped and with a transparent background, showing the full birdcage scene. The stills are not hosted here. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1yjmc10/anna_and_lucielle_fullscreen_splash_art/).",
  },
  {
    tag: "Datamined",
    lead: "Her S6 title slot is filled in.",
    text: "The beta data now carries a title for Anna's sixth Resonance Chain node, where the slot sat blank before (Seele, December 20); Lucielle's S6 title was filled in at the same time. The titles themselves are story-flavoured, so they are recorded as existing, not quoted. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1ypl6rz/40_anna_lucielle_s6_titles_via_seele/).",
  },
  {
    tag: "Single leak",
    lead: "A claimed English voice actor.",
    text: "A December 21 post (@Satish_exe, X) names Jennifer Losi as Anna's English voice and Abigail Blythe as Lucielle's. The post was only visible in search results and could not be opened directly, so both names are unverified. Source: [@Satish_exe on X](https://x.com/Satish_exe/status/2134883077734420843).",
  },
];

const LUCIELLE: GuideClaim[] = [
  {
    tag: "Official",
    lead: "The name is settled: Lucielle.",
    text: "Kuro's November 17 drip fixes the spelling: the leaks wrote her as Lucille, Luciel, and Luxier. Not to be confused with Lucilla, the Glacio Rectifier already in the game. Kuro's November 19 archive post calls her a cat-eared Goldrunner from Buffalo Rock, so the ears are official.",
  },
  {
    tag: "Single leak",
    lead: "Her backstory: a Gold Prospector with a mechanical heart.",
    text: "An early profile post (Seele, via the news channel, November 30) makes Lucielle a member of the Gold Prospectors (an occultist and alchemist whose ability bends probability) and says her heart is mechanical, gained through a deal with Prometheus, the Federation's Sentinel. One limit, stated plainly: the post's body sits behind a spoiler blur, so some of its sentences are only partly readable.",
  },
  {
    tag: "Single leak",
    lead: "A leaked bust portrait",
    text: "made the rounds from October 29 (via StepLeaks): green eyes, twin braids, a red outfit, and a black choker. The cat ears and cowboy styling from the written descriptions don't appear in it. Her official card has since shown the full design, ears included; the cowboy styling is at most a hint in the fur trim. The portrait was retired from this page once her design became official.",
  },
  {
    tag: "Repeated leak",
    lead: "Cowboy styling, and an affectionate read",
    text: "That part of the description has been consistent since Seele's original 4.x character list. The ears are official now; the cowboy styling is still the leak.",
  },
  {
    tag: "Single leak",
    lead: "Sub-DPS healer and DMG amplifier on Tune Strain (role leak), Phase 2 slot.",
    text: "Kuro confirmed Spectro and Pistols on November 20. The leaked role tags (@wuwaguy, November 19) place her in Phase 2 as a Sub-DPS healer and DMG amplifier built around Tune Strain.",
  },
  {
    tag: "Speculation",
    lead: "A Hsin + Suoming team link",
    text: "If she is an off-field sub-DPS, she would tighten that rotation rather than replace anyone in it.",
  },
  {
    tag: "Single leak",
    lead: "Her grandfather may be in the trailer, as a boss.",
    text: "A November 18 post (Seele, via @WutheringNews) claims the old man glimpsed in the 4.0 trailer is Lucielle's grandfather, and that he appears as a boss. Nothing backs either part yet beyond the trailer still itself.",
  },
  {
    tag: "Single leak",
    lead: "Her Resonance Chain is out, S1 to S6.",
    text: "Nanako's beta cards (November 28): Quick-Draw Duel, Mind and Heart, A Watch at Storm's End, Beyond the Sunset, Unspoken Understanding, and What I Believe In. Her sixth chain raises her Liberation's damage multiplier by 40% and scales its Crit DMG with her Energy Regen; her third chain has her lose HP in bursts (the cost her healing kit runs on) and names her dog: it speaks of restoring “Moby Jr.'s Watch.” Beta text; subject to change.",
  },
  {
    tag: "Datamined",
    lead: "Her kit changed in the 4.0.0+2 beta build.",
    text: "Nanoka's database diff between the 4.0.0 and 4.0.0+2 builds (December 5): her Heavy Attack, Rod Technique, now costs 20 stamina, up from 10; her Resonance Skill restores 20 Concerto, up from 10, and its cooldown fell from 20 seconds to 16. Her first chain's Quick Draw: Perfect finisher now deals 1450% Spectro damage, up from 720%, counts as Tune Rupture damage instead of Tune Concord, and is unaffected by Off-Tune Level. Her fourth chain gained an effect: Tune Rupture damage from Quick-Draw Duel rises 30%, and defeating a target with it grants Quick Charge, twice per battle at most. Beta text; subject to change.",
  },
  {
    tag: "Datamined",
    lead: "Her signature weapon: “Meow.”",
    text: "The beta weapon card (Nanako, November 28) shows 5-star Pistols at Attack 413 and 77.04% Energy Regen: the same stat line as Lily's Lullaby. Its effect raises Max HP, refunds Concerto Energy off her Liberation, and stacks “Final Blaze” whenever she consumes her own HP, paying out a team ATK buff at three stacks.",
  },
  {
    tag: "Datamined",
    lead: "Her model files circulate two ways.",
    text: "encore.moe offers the same “3D Model Download” for Lucielle: a .zip of about 30 MB (mesh, textures, materials, animations, props; format inside not labeled). A GitHub PMX set (Phoshco, November 29) has no provenance and reads as fan-made; it was updated on December 3 with new textures and a usage note crediting the model to World's Song. Recorded here, not hosted: model files are not hosted on this site.",
  },
  {
    tag: "Single leak",
    lead: "The beta footage pile.",
    text: "Gameplay landed November 28 (Seele; @wuwaguy; the FS copy is partly glitched, with a fixed cut following on November 29), and @wuwaguy's early kit summary reads her as the Spectro Pistols healer her role tags promised, healing off her own HP through her Heartforge mechanic. Also circulating: her menu animations in a longer solo cut (FS, 2:16), a minute of idles (Sleepy), more gameplay (Sleepy, November 29), a full showcase at just under two minutes (@wuwaguy, November 29), an 18-second clip of an exploration mechanism of her own (@wuwaguy, November 29; shown, not described), a numbers comparison against Mornye (Mawla, November 29), and photo collections across two volumes (Pero, November 29).",
  },
  {
    tag: "Datamined",
    lead: "Her dragon is enormous, and she rides it.",
    text: "A GameData Leak render (November 28) sets the dragon's head beside a character for scale: the head alone dwarfs her. An FS post the same day shows her riding it in the open world, which would make it a real exploration mount. That cuts against the November 20 vehicles claim in the region section, which had the dragon working like Augusta's griffon, in skill and idle animations only; the beta will settle it.",
  },
  {
    tag: "Single leak",
    lead: "Stickers, and her dog.",
    text: "A set of Lucielle chibi stickers is in the beta files (Hiragara, November 28): the kind the game uses for its photo and chat features. A Seele image the same day shows her with a small dog: Moby Jr., per her third chain's text above. Images only; none are hosted here.",
  },
  {
    tag: "Single leak",
    lead: "She carries two Vigors in Endstate Matrix.",
    text: "An FS post (November 28, via @WuWa_Verse1) gives Lucielle 2 Matrix Vigors: the same double-Vigor treatment supports and healers get in the live game, which fits her kit. The Matrix season itself is detailed in the region section.",
  },
  {
    tag: "Single leak",
    lead: "Her accessory: an eyepatch.",
    text: "Seele's accessories post (November 28) names it; the first version's image was wrong, and a corrected repost the same afternoon is the one this rests on. A preview via Solon Leaks shows it up close. Readers take it for a sleeping mask; the post just names it. No price or effect details came with any of it.",
  },
  {
    tag: "Datamined",
    lead: "Her banner splash art, fullscreen and uncropped.",
    text: "Fullscreen stills of Lucielle's banner splash art surfaced on December 12 (u/NathLWX, Reddit): the same art as the animated banner clip, converted from the game's Spine files, but uncropped and with a transparent background, showing the full sign-frame and extended ribbons. The stills are not hosted here. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1yjmc10/anna_and_lucielle_fullscreen_splash_art/).",
  },
  {
    tag: "Speculation",
    lead: "A fan-made model download circulates on Patreon.",
    text: "A downloadable Lucielle model by kallenz sits behind a paywall on Patreon (about December 5), with no claim of extraction from the beta client, so it reads as fan-made. Recorded here, never hosted: model files are not hosted on this site. Source: [Patreon post](https://patreon.com/kallenz/posts/model-wuthering-177374612).",
  },  {
    tag: "Single leak",
    lead: "Claimed official Lucielle artwork surfaced.",
    text: "New artwork of Lucielle on a wooden dock by the water, polearm in hand and a small radio beside her, was posted on December 18 (Scyrptor and WuWa Universe, X) with the game logo on it. Neither post credits a source and the official account had not posted it, so whether it is official drip art is unverified. The image is not hosted here. Source: [Scyrptor on X](https://x.com/Scyrptor/status/2134106592035688692).",
  },
  {
    tag: "Datamined",
    lead: "Her S6 title slot is filled in.",
    text: "The beta data now carries a title for Lucielle's sixth Resonance Chain node, where the slot sat blank before (Seele, December 20); Anna's S6 title was filled in at the same time. The titles themselves are story-flavoured, so they are recorded as existing, not quoted. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1ypl6rz/40_anna_lucielle_s6_titles_via_seele/).",
  },
  {
    tag: "Single leak",
    lead: "A claimed English voice actor.",
    text: "A December 21 post (@Satish_exe, X) names Abigail Blythe as Lucielle's English voice and Jennifer Losi as Anna's. The post was only visible in search results and could not be opened directly, so both names are unverified. Source: [@Satish_exe on X](https://x.com/Satish_exe/status/2134883077734420843).",
  },
  {
    tag: "Single leak",
    lead: "A kid Lucielle render.",
    text: "A render of a young Lucielle surfaced on December 21 (Solon Leaks via @Satish_exe, X). What it is for, a story flashback or something else, is not stated. The image is not hosted here. Source: [@Satish_exe on X](https://x.com/Satish_exe/status/2134886630108614798).",
  },
];

const REGION: GuideClaim[] = [
  {
    tag: "In-game lore",
    lead: "The New Federation is established lore.",
    text: "A cyberpunk, technology-worshipping nation (home of Calcharo, Mortefi, Lynae, Verina, Aalto, Encore, and Mornye) with an aristocracy on top and the Lawless Zone, where Calcharo built the Ghost Hounds, at the bottom. Its Sentinel, Prometheus, is named in existing lore dialogue.",
  },
  {
    tag: "Repeated leak",
    lead: "4.0 opens the region.",
    text: "The map leaks describe dense urban districts, heavy industry, and elevated transit, with rougher ground outside the city, and, like Jinzhou and Ragunna before it, only the first slice of the nation at launch.",
  },
  {
    tag: "Datamined",
    lead: "A flying vehicle sits in the game files",
    text: ", labeled as Anna's flying car. Whether it becomes a summonable exploration tool, a story vehicle, or a transit network is unknown: every region so far has shipped its own way of getting around.",
  },
  {
    tag: "Single leak",
    lead: "Vehicles get their own introductions.",
    text: "A November 20 post (@Wutheringnewss, relaying an unnamed CN source) says 4.0's vehicles arrive with introductory videos (an Iron Man-like type and an enhanced AI mecha type among them) and that Lucielle's dragon works like Augusta's griffon, appearing only in her skill and idle animations. The riding post in Lucielle's section disagrees; one relayed screenshot is all that backs this.",
  },
  {
    tag: "Single leak",
    lead: "A reworked Tune Break, and its third branch has a name: Tune Concord.",
    text: "Leaks describe a revision of the Version 3.0 system, with Anna introducing it and Lucielle extending it. Seele's post (November 28, flaired Reliable) explains the new branch: some characters apply “Tune Concord – Shifting”; a Tune Break hit removes it and applies “Tune Concord – Interference” instead, up to 5 stacks for 30 seconds, and matching characters deal special effects to targets carrying it. An FS follow-up adds that a Resonator in Tune Concord mode answers Interference with damage over time that ignores DEF. Anna and Lucielle both run on it, per their weapon and chain text.",
  },
  {
    tag: "Speculation",
    lead: "“Constant Tune” and true damage.",
    text: "WuWa Timeline (November 20) claims a Constant Tune response can trigger percentage-based true damage (from a character's execution, or from Lucielle's Outro) that ignores resistance, DMG bonus, and DMG reduction for a duration. The poster flags the post SUS himself; no second source carries it.",
  },
  {
    tag: "Single leak",
    lead: "Two new effects from Team Gemberry.",
    text: "“Constant Harmony” (relayed November 20): applying the buff to an enemy means the next character to enter the field after a casting skill gains attack power, and switching ends it early, which readers call an anti-quickswap mechanic. A paired effect (November 21): a character who heals while consuming their own HP raises all-attribute DMG for the whole team; the post names no character; the healing points at Lucielle, but that is inference. A November 22 follow-up ties them to two 4.0 Echo sets, whose fuller text is in the sets claim below. One source chain, unofficial translations; the wording is unsettled.",
  },
  {
    tag: "Single leak",
    lead: "Two named 4-cost Echoes.",
    text: "“Lost Beast” (Team Gemberry via Reddit, November 22, flaired Reliable): a Havoc Echo whose skill summons it to deal Havoc damage, and which raises the wearer's Havoc DMG and Echo Skill DMG in the main slot. “Polemos” (November 23): a Fusion Echo that summons a large silver-blue mechanical Echo with twin cannons and raises the ATK of the next Resonator to enter through an Intro Skill. The poster guesses it belongs to Anna, but that is inference. No numbers for either; unofficial translations.",
  },
  {
    tag: "Single leak",
    lead: "The two new Echo sets, in full.",
    text: "Nanako's cards (November 28) print both. “Thorns of Ambition” (the set carried above as Path of Bloodthorn's Ambition): 2-piece Fusion DMG +10%; the 5-piece ties inflicting Tune Concord – Shifting to an ATK buff for the Resonator who enters after an Outro Skill. “Vow for Tomorrow” (carried above as Oath of Tomorrow's Promise): 2-piece Healing +10%; the 5-piece builds “Dusk” by healing and “Dawn” by spending the healer's own HP, and holding both pays the whole team an All-Attribute DMG Bonus scaling with the healer's Energy Regen, up to 25% for 30 seconds. Relayed translation: the short titles may not be the final names.",
  },
  {
    tag: "Single leak",
    lead: "A co-op event, claimed with no details.",
    text: "An X post (November 23, @Apexeaglehsr, citing a source called J4F) claims Version 4.0 adds a co-op event, attached to a short video showing the Strider Mechsuit. No event name, rules, or rewards, and the video's contents could not be verified.",
  },
  {
    tag: "Datamined",
    lead: "The Matrix season update, in detail.",
    text: "Seele's beta post (November 28) names an “Amplification Circuit,” three more Resonators added to the mode, a fatigue reset, a target score of 18,000 points, and five waves after round 2. Encore.moe's beta data prints the season's buffs in four groups. General: enemies take 20% more total damage and 20% more Resonance Skill damage; Negative Status: a target carrying one takes 25% more total damage for 30 seconds, and enemies take 80% more Fusion Burst damage; Basic DMG: gaining a shield pays 25% more total damage for 2 seconds, Echo Skill damage rises 65%, and a Unison Response pays 25% more for 30 seconds; Tune Break: each Shifting state pays the team or the Resonator 20–30% more total damage for 30 seconds. A later post (Seele, November 29) adds one more: +45% end damage, Singularity Expansion only. Datamined from the test build: the live mode's next season, not the current one.",
  },
  {
    tag: "Single leak",
    lead: "Matrix loose ends.",
    text: "A “Special Circuit” (Team Gemberry via Reddit, November 24, flaired Reliable): spend the stamina of three limited five-star characters to gain one “Computing Support” stack (at most two per season) raising the final damage enemies take. Its interface has since surfaced (Seele, November 30): an Amplification loop screen offering a Normal loop or a Special loop, “Enemies take 45% more damage at the end,” a support-role pick, and a counter reading “Number of uses remaining: 2.” Rebecca also carries a bonus Matrix Vigor (Seele, November 28). A rewards-bar screenshot readers call suspect (November 28) may be a test-build bug rather than a feature. And a second Seele detail post the same day overlaps the update claim above, so its specifics stay with the post until a second source repeats them.",
  },
  {
    tag: "Single leak",
    lead: "The Mechsuit: modules, passives, upgrades.",
    text: "An FS post (November 28, flaired Reliable) names five modules (Heavy Strike Enhancement, Pursuit, Bombardment, Rapid-Drive and Block Enhancement) and a Seele post (November 29) gives the passives' descriptions, the first written detail on what they do. A further Seele post (November 30) details the suit's “Tunnel armor”: three movement modes (sprint, flight and hover), each with its own speed limit and energy cost; five special abilities (level flight, propulsion, climb, dive and water skimming, up to four equipped at once); five parts (head, upper body, lower body, propeller/thruster and weapon), each independently equippable with its own buffs; dyeing, with limits on which parts can be dyed; and upgrades to level 90, fed by daily experience points. A Tieba rumor relayed on X (@wuwaguy, November 27) claims the suit works only in certain areas and upgrades like the Motorbike: upgrades change its look and unlock abilities, and skins are planned; the poster flags it himself as grain-of-salt. The Strider Mechsuit itself is official from the November 20 gameplay reveal.",
  },
  {
    tag: "Repeated leak",
    lead: "The 4.0 beta is live.",
    text: "WuWa Universe announced “BETA 4.0 IS OUT” on X (November 28), and Seele's test-server content started landing the same morning. Everything in it is a test build: names, numbers and content can all change before the December 22 launch.",
  },
  {
    tag: "Single leak",
    lead: "The beta database moved to 4.0.0+2.",
    text: "A Nanako CC post relayed by the WuWa News aggregator (December 5) lists the updated build's contents: Anna, Lucielle, Old Fang, Meow and Nightmare's Desire, all already recorded on this page, plus one name not seen before, “Projection: Ocean's Gift.” What it is, weapon, Echo or something else, the post does not say. The same update carried the Anna and Lucielle kit changes recorded in their sections above.",
  },
  {
    tag: "Datamined",
    lead: "The beta database now shows Beta_4.0.3.",
    text: "encore.moe lists a Beta_4.0.3 build (ResVer 4.0.3, checked December 10). Beta_4.0.2 is no longer selectable there, so the newest step cannot be isolated: the only diff on offer runs from Beta_4.0.0 to Beta_4.0.3. One value also conflicts: the encore.moe diff puts Lucielle's Resonance Skill Concerto Regen at 16 to 10, while the December 5 summary above recorded 10 to 20. The kit-change claims in the Anna and Lucielle sections keep the December 5 values until that conflict settles. Source: [encore.moe](https://encore.moe/?lang=en).",
  },
  {
    tag: "Datamined",
    lead: "The beta database moved to Beta_4.0.4.",
    text: "encore.moe now lists a Beta_4.0.4 build (ResVer 4.0.4, checked December 14). This time the newest step can be isolated: the Beta_4.0.3 to Beta_4.0.4 diff touches only Anna and Lucielle, with no weapon changes, one Echo and seven terms besides. Anna's fatal-blow save gains a minimum resource threshold, one Outro effect is limited to its first cast, her Dodge Counter is renamed, and her S6 changes. Lucielle's healing numbers are cut, her Moby Jr. caps come down, and her Resonance Skill Concerto Regen rises from 10 to 12. That still does not match the December 5 summary's 20, so the kit-change claims in the Anna and Lucielle sections keep the December 5 values until the conflict settles. Source: [encore.moe diff](https://encore.moe/diff?lang=en&firstGameVer=4.0.0&secondGameVer=4.0.0&firstVer=Beta_4.0.3&secondVer=Beta_4.0.4).",
  },
  {
    tag: "Datamined",
    lead: "Enemies gain defense tiers and resistance icons.",
    text: "In-game images posted December 14 (FS, via the leaks subreddit, flaired Reliable) show a new enemy UI under the HP bar: a defense tier icon and an elemental resistance icon, on a large red and white mech boss. Comments attribute the underlying data to Rabby datamining and read the tiers as 1 to 3. If it ships, enemy bulk and elemental resistance become readable at a glance instead of hidden. The images are not hosted here. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1yl6hkd/40_new_enemies_def_res_ui_via_fs/).",
  },
  {
    tag: "Single leak",
    lead: "The beta client's size.",
    text: "A Seele installer screenshot (November 19) shows the game updating 3.8.1 to 4.0.0: the full pack downloads at 56.51 GiB and needs 67.81 GB of space. The aggregator post travelling with it says 68.81 GiB, so we print the screenshot's own figure here. The sizes exclude video files, hotfix patches and voice packs. For scale, the 3.0 pack was about 93 GB.",
  },
  {
    tag: "Repeated leak",
    lead: "The 4.0 banners, per Nanoka.",
    text: "Phase 1: Anna, with Aemeath and Mornye rerunning; four-stars Chixia, Mortefi and Lumi. Phase 2: Lucielle, with Qingxiao and Denia rerunning; four-stars Aalto, Yangyang and Buling. One part was disputed in plain sight: an early version also slotted the Cyberpunk pair Lucy and Rebecca into Phase 1; a later version dropped them, and GameData Leaks (November 28) says the pair are “new roles, not collab roles return”, a line readers argue over. (A lone earlier post also tipped Qingxiao for a Phase 1 rerun, which would have been her first; Nanoka's chart puts her in Phase 2.) Kuro confirmed this order at the December 11 preview broadcast, and added the Cyberpunk pair, Lucy and Rebecca, rerunning for the whole version.",
  },
  {
    tag: "Speculation",
    lead: "A second Starpath Reverbs selector.",
    text: "The 3.5 selector let players pick an older five-star outright; a 2.X pool for 4.0 is community reasoning, not a leak. New Echoes and Sonata Effects are likewise expected by pattern (every region has brought them), and the first claimed specifics are the named sets above, still leak-grade.",
  },
  {
    tag: "Single leak",
    lead: "The map: names, size, and now the full picture.",
    text: "Seele's place-name list (translated from Chinese) names them by zone. Former Federation Territory: Abandoned Plains, Iron Whale's Fall, and 21GUNS. The Lawless Zone's surface: Sacramento Underground Settlement, the Underground Central Commercial District, the “Drunken Hound” tavern, the “Ghost Hound” Mercenary Group headquarters, and the Underground Sewers. The Fallen Old Federation City: Dream Road Entrance and Dreamcatcher Settlement. The same source first put the map at roughly Version 3.0's size; fuller material (Seele, November 28) reads bigger, and a demonstration video (FS, November 28) tours the region in motion. On November 29 a Seele image showed the whole global map: the first full-map view. Images only; none are hosted here.",
  },
  {
    tag: "Single leak",
    lead: "Mount Promeus and Buffalo's Scar: the region's history.",
    text: "A Seele lore post (via the news channel, November 30; translated from Chinese, and it carries a spoiler warning) sets the scene about 150 years after the Resonator War and the fall of the Old Federation: the Gold Prospectors' underground city and the Lawless Zone, a New Federation operation some 20 years ago that fired a giant cannon, and Calcharo forming his mercenary group to preserve the underground city. It names Mount Promeus as the hometown of Calcharo and Lynae, and explains Buffalo's Scar: an Overclocked Resonator split the Buffalo Mountains, was pierced by an Anti-Phase Tacetite spear, and was neutralized into Tacetite in the cliff.",
  },
  {
    tag: "Single leak",
    lead: "Old Eden, and the sunken city under her.",
    text: "The name and the title are official: Kuro's November 18 archive post calls Anna “Mistress of Old Eden. A figure of grey who walks between black and white.” The city itself is one leak (Seele, November 13): a drowned entertainment city tied to Anna, abandoned after the Old Federal Civil War, rebuilt by three oligarchs on “Blood of the Age” technology, and now run outside the law (illegal tech, smuggling, underground auctions, human experimentation), with eleven named spots, from the Paradise Main Stage and the Faust Auction House to “Anna's Room,” which would make her “Underwater Queen” title literal.",
  },
  {
    tag: "Single leak",
    lead: "Even the login music has leaked.",
    text: "A clip of the 4.0 login soundtrack is circulating (Brantleaks, November 10). Listeners describe an open, windswept feel with sirens under it: a fit for the Federated Cities. No track name or composer yet, and the description is second-hand, from the post's comments.",
  },
  {
    tag: "Single leak",
    lead: "A “Dark Tide” encounter mode, version unknown.",
    text: "One post (Gamedataleaks, November 11) claims a future version adds random overworld encounter points that trigger boss events: Hyvatia, Sigillum, Hecate, and others. The post is flaired “Questionable,” names no version, and nothing backs it up yet; the 4.x link is commenters guessing.",
  },
  {
    tag: "Datamined",
    lead: "The bosses.",
    text: "Two new boss models surfaced from the beta on November 28 (FS), a GameData render lines the beta's bosses up by size, and posts via Seele and Hiragara (November 29) show them in-game. The Mosasaurus, named by a Seele item reshared November 17 (also called Canglong; the images travelling with that first post were Jurassic World film stills, not game art), gets a moveset showcase via Sleepy (November 29, just under three minutes), and a further video (Sleepy, November 29) shows a new boss's intro animation, the boss unnamed in its title. Renders and videos only; nothing is hosted here.",
  },
  {
    tag: "Datamined",
    lead: "The 4.0 loading screen, in four versions.",
    text: "The beta's loading/login screen leaked on November 28 (Seele), and by the evening four versions of the same scene were circulating (FS, via @WuWa_Verse1): night, dawn, bright day and dusk, so the screen appears to follow the time of day. Images only; none are hosted here.",
  },
  {
    tag: "Single leak",
    lead: "Seele's beta overview names the version's new content.",
    text: "Posted the morning the beta opened (November 28, flaired Reliable): relics named Shadaris, Sunken Ship Saint and Lost Ship Shark; events called “Pioneer Server Test Event” and “Block Battle: Fate's Gambit”; a hologram, “Thousand Puppets, Towering Heights”; a Matrix season update; and two Phantom Echoes, “Lamenting Lady” and “Lost Machine,” with Endstate Matrix reaching Season 3. One overview post: the claims around it fill in the pieces one by one.",
  },
  {
    tag: "Datamined",
    lead: "A 4-star signature for Calcharo: “Old Fang.”",
    text: "The beta weapon card (Nanako, November 28) shows a 4-star Broadblade at Attack 463 and 12.15% Crit Rate, granting Resonance Liberation DMG Bonus and, when Calcharo wields it, +100% Crit DMG while he is in the Lawless Zone, his home turf. A bespoke weapon for a launch character is a first for the game if it holds.",
  },
  {
    tag: "Datamined",
    lead: "Both full kits are readable, and the beta art is out.",
    text: "Nanoka's database published the complete 4.0.0 beta kits for Anna and Lucielle on November 28: every skill, Forte and chain node; the chain names and weapon cards in the Anna and Lucielle sections come straight from that data. It is a test build: Kuro can and does retune kits between beta and launch. The same day brought their beta character art and icons (Seele; Team Gemberry78), Forte bars and skill icons, the Mechsuit's included (Hiragara), two Sonata set icons (FS), and stills of the beta's character and team-menu screens (Reversed Room, November 29). Under this page's standing rule, none of the leaked character images are hosted here; the written record is what stays.",
  },
  {
    tag: "Datamined",
    lead: "A shark elite, and its Echo.",
    text: "A Hiragara render (November 28, via @wuwaguy) shows a shark-like elite enemy and its Echo form: the same shark the beta overview's relic names (“Lost Ship Shark”) point at. Render only; not hosted here.",
  },
  {
    tag: "Single leak",
    lead: "Small beta changes, in one sweep.",
    text: "All from November 28 posts: tutorial stages can be switched (Seele); the weather can be set to sun, rain and storm on demand (FS; a player setting, a photo-mode tool or a debug leftover, the post does not say); the region has its own climate and atmosphere system (Seele); the Story Journal is revised (Seele); the Journey Log screen is redesigned (X post); a new glider exists (Hiragara, flaired Reliable; title only, the design unrecorded); and “Character Encounters” is walked through as a way of meeting the new cast in the world (Seele; the feature's final shape is unconfirmed).",
  },
  {
    tag: "Single leak",
    lead: "Animated namecards and avatars.",
    text: "Posts via Seele (WuWa Universe, @WuWa_Verse1, November 29) show animated namecards and avatars from the beta: profile cosmetics, animated for the first time. Images only; none are hosted here.",
  },
  {
    tag: "Single leak",
    lead: "A new Hologram fight.",
    text: "A Seele post (November 28) shows a new Tactical Hologram boss in the beta: it may be the “Thousand Puppets, Towering Heights” named in the overview above; the posts do not confirm they are the same fight. A gameplay video via Seele (November 29) runs four and a half minutes of it in motion, recorded here from the post's title and length.",
  },
  {
    tag: "Single leak",
    lead: "The leisure event's screen.",
    text: "Screenshots via Seele (Reddit, November 29) show the interface for “Block Battle: Fate's Gambit” (the event named in the beta overview above) with its rewards and a 0/30 progress counter. Images only; not hosted here.",
  },
  {
    tag: "Single leak",
    lead: "New Echoes, pictured.",
    text: "Images via Seele (WuWa News aggregator, November 29) show a grid of new Echoes and large Echo enemies; a Reddit reshare of the same image calls them “New Enemies.” Images only; not hosted here.",
  },
  {
    tag: "Single leak",
    lead: "A Wastes token built for Tune Concord.",
    text: "A Seele post (Reddit, November 28) shows a Whimpering Wastes token (“Tune Concord: Shifting”) for the Sea Ruins of the Dirge stage: +30% final damage and +30% to the team for 15 seconds, up to 2 uses. The first Wastes token aimed squarely at Anna's mechanic.",
  },
  {
    tag: "Single leak",
    lead: "The 4.0 Tower seasons' buffs are surfacing.",
    text: "Nanako CC (via the news channel, November 30) posts two seasons of Tower of Adversity buffs from the beta. Season 44 covers the Resonant, Echoing and Hazard Towers, including Havoc RES −10% and Echo Skill damage +6% Attribute DMG. Season 45 brings Electro and Aero RES changes and Crit DMG buffs. Captions and card images only; the full lists stay with the posts.",
  },
  {
    tag: "Single leak",
    lead: "Anna and Lucielle, in a real team rotation.",
    text: "A showcase post (u/Pigeonfps, Reddit, November 29) runs a “V1 standard rotation” of Aemeath, Anna and Lucielle together: the first footage of the pair in an actual rotation rather than solo clips. Video only.",
  },
  {
    tag: "Single leak",
    lead: "Support characters for new players, title only.",
    text: "A post via Seele (Reddit, November 29) covers 4.0's new-player support / trial characters. Only the title is verified: which characters, and how the support works, goes unrecorded until the post is read in full.",
  },
  {
    tag: "Single leak",
    lead: "A broadblade called 21GUNS.",
    text: "An in-game view via Seele (aggregator, November 29) shows a 4-star Broadblade carrying the name “21GUNS”: the post itself flags that as an unofficial name, so the release name may differ.",
  },
  {
    tag: "Single leak",
    lead: "One set that stays unidentified.",
    text: "A further Seele screenshot set (aggregator, November 29, ten images) circulated without a legible caption. It could not be matched to the items above or told apart from them, so it is recorded here as unidentified rather than guessed at.",
  },
  {
    tag: "Single leak",
    lead: "Two of the returning three are tipped for 4.1 skins.",
    text: "Yangyang: Xuanling and Suisui (both back on banners December 3) are claimed to get skins in Version 4.1, themed Valentine / casual outfits. The “skins next” claim itself came from Seele (October 19); the 4.1 timing and the theme rest on one newer post (DNIA, November 13).",
  },
  {
    tag: "Speculation",
    lead: "The pre-reveal guessing season, settled.",
    text: "Before November 17 the drip dates in circulation were November 16 (@LordArbiterWW), November 18 (@kyryllmitya), and November 18/19 with five characters plus a trailer (Assa byL), all wrong: the reveal landed November 17 with a trailer and seven characters. @wuwaguy's “Anna's drip this week” (November 15) hit inside its window. A pattern-based prediction (Legion, November 16) got the drip window right and its November 23 beta date wrong: the beta opened November 28. A beta recruitment screenshot (Riju, November 17; invitations by in-game mail, November 17–20) was never corroborated. And two unsourced posts (November 19) named elements and kits against the stronger lines: Jimmy Patel's Anna-as-Glacio and Lucielle-as-Fusion, and Norick DeNilou's full kit claims with test teams (Aemeath, Anna and Mornye; Aemeath, Anna and Lucielle). Neither cited a source; both stay here as the record of what circulated.",
  },
  {
    tag: "Single leak",
    lead: "A 25-minute exploration video from an offline test.",
    text: "A WuWa Timeline post (@wuwaguy, December 9) shares a 25:16 video of Version 4.0 exploration, credited in the post to a CCP offline test event in China; no original creator is named. It is trial event footage, not a datamine, and the full video was not watched. Source: [@wuwaguy on X](https://x.com/wuwaguy/status/2130887991807926717).",
  },
  {
    tag: "Single leak",
    lead: "The Strider's talent tree and customization screens.",
    text: "Six Chinese-language images (WuWa Land, December 9) show the Strider's talent or skill tree, a mechsuit status screen, and customization and color screens. The frames come from a Chinese preview or trial video, and the post names no source. Images only; none are hosted here. Source: [WuWa Land post 6617](https://t.me/wuwaland/6617).",
  },
  {
    tag: "Single leak",
    lead: "A trial frame from Calcharo's 4.0 quest.",
    text: "One split gameplay frame with Chinese subtitles (WuWa Land, December 9) is captioned as the Calcharo quest in 4.0. The side mission itself already appeared in the 4Gamer media preview coverage; this trial frame is the new part. No story detail beyond that is recorded here. Source: [WuWa Land post 6616](https://t.me/wuwaland/6616).",
  },
  {
    tag: "Single leak",
    lead: "A cutscene clip: Rover into the Strider.",
    text: "A Reddit post via Seele (December 10, spoiler-marked) is titled as a 4.0 cutscene of Rover transforming into the Strider Mechsuit. Only the title is verified: the video was not watched in full, so nothing beyond the title claim is recorded. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1yhga4m/40_cutscene_rover_transforms_into_strider/).",
  },
  {
    tag: "Single leak",
    lead: "“Exostrider: Waybreaker,” one post's name for the suit.",
    text: "An 8:45 Strider video (@Joo_A68, December 10) is captioned as early access and names the suit “Exostrider: Waybreaker.” The post's provenance is unverified, the video may be a compilation of known preview footage, and it was not watched in full. Source: [@Joo_A68 on X](https://x.com/Joo_A68/status/2130942028489846957).",
  },
  {
    tag: "Single leak",
    lead: "A five-minute Strider gameplay showcase.",
    text: "A 4:55 Strider gameplay video (WuWa Land, December 9) is credited in its caption to Zai Xia Yougan. The caption does not label it a leak, and the full video was not watched. Source: [WuWa Land post 6615](https://t.me/wuwaland/6615).",
  },
  {
    tag: "Single leak",
    lead: "Five more minutes of underwater exploration.",
    text: "A 5:04 video posted to Reddit via Sangduck (December 10) shows underwater exploration gameplay. Its origin is unverified and it was not watched in full, so nothing beyond the exploration footage itself is claimed. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1yhek7p/40_more_underwater_exploration_gameplay_via/).",
  },
  {
    tag: "Single leak",
    lead: "The armor menu, on video.",
    text: "A 2:18 video (@wuwaguy, December 9) shows Version 4.0 armor-menu gameplay. A Bilibili watermark is visible; the origin is unverified and the Chinese interface is untranslated, so no system claim is taken from it. Source: [@wuwaguy on X](https://x.com/wuwaguy/status/2130881938441617484).",
  },
  {
    tag: "Single leak",
    lead: "The Strider's Resonance Liberation, in a short clip.",
    text: "A clip posted by WuWa Universe (@WuWa_Verse1, December 9) is titled as the Strider Mechsuit's Resonance Liberation. The post carries no label and names no original source. Source: [@WuWa_Verse1 on X](https://x.com/WuWa_Verse1/status/2130889305534972384).",
  },
  {
    tag: "Single leak",
    lead: "A 26-second Calcharo quest clip.",
    text: "A Reddit post (December 10) shares a 0:26 sneak peek of the Calcharo quest, labelled CN early access, with a Bilibili watermark visible. The original source is unverified and the clip was not watched in full; it sits beside the trial frame above as a second look at the same quest. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1yhdxr8/calcharo_quest_sneak_peek_via_cn_early_access/).",
  },
  {
    tag: "Single leak",
    lead: "Two seconds of the underwater city.",
    text: "A 0:02 clip (@wuwaguy, December 9) glimpses an illuminated underwater city during map exploration. No new claim comes with it, and its origin is unverified. Source: [@wuwaguy on X](https://x.com/wuwaguy/status/2130881397124673699).",
  },
  {
    tag: "Single leak",
    lead: "NPC and enemy renders, twenty of them.",
    text: "A December 21 post (Seele via @wuwaguy, X) collects twenty renders of Version 4.0 story NPCs and enemies. The images are not hosted here. Source: [@wuwaguy on X](https://x.com/wuwaguy/status/2134885778551676962).",
  },
  {
    tag: "Single leak",
    lead: "An estimated 4.0 story length.",
    text: "A December 20 post (Sleep via Reddit) puts an estimated length on the Version 4.0 main story. The figure sits behind a spoiler blur and is not quoted here; it is an estimate from one source either way. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1raoy5p/40_estimated_story_length_via_sleep/).",
  },
  {
    tag: "Single leak",
    lead: "A Nightreign-style co-op mode rumored for 4.2.",
    text: "A December 20 post (Fractured Shores via Reddit) claims a Dark Tide co-op mode in the style of Elden Ring Nightreign is coming in Version 4.2. The post itself is marked questionable and subject to change. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1ypj165/nightreign_type_coop_rumored_in_42stc_by/).",
  },
  {
    tag: "Single leak",
    lead: "A claimed 4.0 launcher animation.",
    text: "A December 21 post (Seele via WuWa Universe, @WuWa_Verse1, X) shared a video said to be the Version 4.0 launcher animation. One source, and the video is not hosted here. Source: [@WuWa_Verse1 on X](https://x.com/WuWa_Verse1/status/2135112027706192015).",
  },
  {
    tag: "Single leak",
    lead: "A story CG gallery surfaced before launch.",
    text: "A December 21 post (Seele via r/WutheringWavesLeaks) shared a gallery said to be Version 4.0 story CGs, marked as spoilers. The contents are not described or hosted here. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1yqhaq7/40_some_story_cg_spoiler_warning_dont_not_open_if/).",
  },
  {
    tag: "Single leak",
    lead: "Image sets and a map screenshot from AboutWuwa.",
    text: "December 21 posts (@AboutWuwa, X) shared image sets and a map screenshot said to be from Version 4.0. Whether the images are new or reshares is unverified, and they are not hosted here. Source: [@AboutWuwa on X](https://x.com/AboutWuwa/status/2135113458689732738).",
  },
  {
    tag: "Single leak",
    lead: "Spoiler video sets posted on launch eve.",
    text: "December 21 posts (Seele Leaks, Telegram) shared nine spoiler-marked videos in three sets. The contents are not described or hosted here. Source: [Seele Leaks on Telegram](https://t.me/Seele_WW_Leak/12470).",
  },
  {
    tag: "Single leak",
    lead: "A claimed 4.0 login OST video.",
    text: "A December 21 post (@Naruvt0, X) shared a video said to be the Version 4.0 login screen music. One source, and the video is not hosted here. Source: [@Naruvt0 on X](https://x.com/Naruvt0/status/2135129229465620696).",
  },
  {
    tag: "Single leak",
    lead: "A claimed code, ABBYANDAPPLE, is unverified.",
    text: "A December 21 post (Seele Leaks, Telegram) claimed a redemption code, ABBYANDAPPLE. Its validity is unverified, other posts tie it to a claimed avatar promotion, and it is not on the working codes list. Source: [Seele Leaks on Telegram](https://t.me/Seele_WW_Leak/12475).",
  },
];

const CAST: GuideClaim[] = [
  {
    tag: "Single leak",
    lead: "Their Tacet Marks, read from the official art.",
    text: "One reader's pass over the drip cards (Tyson, November 17) puts them at: April's right eye, Gordia's inner right thigh, Cairn's right shoulder, and Simulsys's upper left thigh; Anna's is confirmed in her section above. Lucielle's and Iya's marks are not visible in their cards.",
    when: "4.0",
  },
  {
    tag: "Single leak",
    lead: "The banner order, per Seele's chart.",
    text: "A chart posted on November 17 (Seele, via the leaks subreddit, flaired “Questionable”) pairs them up: 4.0 Anna and Lucielle, 4.1 Amethyst and Cairn, 4.2 Iya and Gordia, 4.3 Simulsys and April. The 4.0 pair and Amethyst's 4.1 slot match what this page already had; the new parts are Cairn beside Amethyst and the 4.2 and 4.3 pairings. The chart itself flags the info as early and subject to change.",
    when: "4.0 – 4.3?",
  },
  {
    tag: "Single leak",
    lead: "Simulsys",
    text: ": a 5-star Havoc Resonator dealing Echo damage, per Seele (relayed by WuWa Universe, November 24). Her Version 4.3 slot comes from the chart above; the element and the Echo-damage role are the new parts. No weapon, kit detail or second source yet.",
    when: "4.3?",
  },
  {
    tag: "Single leak",
    lead: "Gordia as a Tune Rupture main DPS?",
    text: "A December 13 post (WuWa Timeline, @wuwaguy) claims Gordia is Version 4.2's Tune Rupture main DPS, flagged by the poster as very early info and highly subject to change. Earlier guesses had her as a Havoc sub-DPS and a healer; this is the first Tune Rupture claim, and no second source backs it yet. Source: [@wuwaguy on X](https://x.com/wuwaguy/status/2132118974213304613).",
    when: "4.2?",
  },
  {
    tag: "Repeated leak",
    lead: "Amethyst (also Aimoshesh / Aimoxishen)",
    text: ": an anti-Resonance humanoid weapon, most often placed in Version 4.1 Phase 1, with one leak graphic tagging her Glacio. The same Seele graphic behind Anna's file names her in the 3.8 story (single leak; see Anna's section). Around that core: a November 15 post guesses she will be blue-themed (speculation: it reuses 3.8 flashback stills); a November 16 post guesses she and Shorekeeper get VFX skins later in 4.x (speculation: the poster themself calls it cope; the fan illustration travelling with that post is shown here, credited to its artist); a November 17 Tieba reshare claims three forms and a clone mechanic (speculation: the poster flags it as suspect and possibly mixed up with Fusion Rover). A November 22 post (WuWa Timeline) firms the role up (Glacio main DPS, subject to change) and adds her own mech or puppet, flagging the whole post as grain-of-salt. She was not among the seven Kuro revealed on November 17, so her 4.1 placement stays a leak claim.",
    when: "4.1 Phase 1?",
  },
  {
    tag: "Single leak",
    lead: "Amethyst and Eris as the cycle's two leads?",
    text: "A November 17 post (@Wutheringnewss) claims 4.x is built as a “main push” in two halves: Amethyst headlining the first half, and Eris, named in earlier coverage as Fractsidus' Vice Architect, the second. The account is tiny and cites no source, so this is the weakest sourcing on the page; the pairing itself is the new part.",
    when: "4.x?",
  },
  {
    tag: "Single leak",
    lead: "Amethyst's in-game model, first render.",
    text: "A December 13 post on the leaks subreddit, credited to Team Gemberry78, shows a chest-up render of Amethyst's in-game model: long silver-blue hair, a blue flower accessory, violet eyes, and a white high-collared outfit with a starry blue chest panel. It is the first model render of her to circulate; earlier sightings were 2D art and descriptions. No watermark or source link came with it, so extraction from the game client is unproven, and the image is not hosted here. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1yjxowb/amethyst_pic_by_gemberry/).",
    when: "4.1?",
  },
  {
    tag: "Single leak",
    lead: "Amethyst again, a closer shot.",
    text: "A second render surfaced the same day (December 13, via GameData Leaks): a tighter close-up, hand to her chin, with a blurred second figure at the frame's edge, as if from a story scene. Same standing as the render above: no source link, extraction unproven, image not hosted here. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1yjycg9/another_amethyst_pic_via_gamedata_leaks/).",
    when: "4.1?",
  },
  {
    tag: "Single leak",
    lead: "Amethyst comforts Rover, per Tieba talk.",
    text: "A December 13 post (WuWa Timeline, @wuwaguy, relaying Tieba conversations) claims Amethyst comforts Rover in the story, possibly with a head-pat. One forum thread through one reshare account; nothing datamined backs it. Source: [@wuwaguy on X](https://x.com/wuwaguy/status/2132144630389223816).",
    when: "4.1?",
  },
  {
    tag: "Datamined",
    lead: "Amethyst's full model, four views.",
    text: "A December 15 sheet from Team Gemberry78, watermarked, shows Amethyst's full-body model from the back, front and both sides: very long pale silver-blue hair past her hips, a short layered white dress, wide translucent bell sleeves and long trailing panels. Unlike the December 13 renders, this one carries the team's watermark, the same mark as their earlier model sheets. The sheet is not hosted here. Source: [WuWa News aggregator](https://t.me/waves_wuthering/14048).",
    when: "4.1?",
  },
  {
    tag: "Single leak",
    lead: "A masked male Resonator",
    text: "and a nano-tech male, both pointed at Version 4.1; a masked assassin floats around 4.3.",
    when: "4.1 – 4.3?",
  },
  {
    tag: "Single leak",
    lead: "Christine (possibly Kristin)",
    text: ": a celebrity “satellite girl from the stars,” loosely placed around Version 4.2. The remaining descriptions (a former military-police instructor, a museum curator, a pigeon detective) have no names or versions attached at all.",
    when: "4.2?",
  },
  {
    tag: "Speculation",
    lead: "SP forms for Verina and Calcharo.",
    text: "Both are New Federation natives, and Yangyang set the SP precedent in 3.5, but the leak sources openly contradict each other on whether these are still in development. An older rumor of a Sanhua SP has never landed anywhere.",
    when: "4.x?",
  },
  {
    tag: "Speculation",
    lead: "A Sword Art Online crossover",
    text: "(Kirito and Asuna) circulates as a whisper in pull-planning threads. Nothing datamined, nothing repeated: the weakest claim on this page.",
    when: "Unknown",
  },
  {
    tag: "Single leak",
    lead: "Only two males in the whole cycle?",
    text: "A Tieba claim relayed on X (@Wutheringnewss, November 16) says 4.x gets just two male characters (one original and one collaboration, possibly Kirito), which would tie the male count to the crossover whisper above. A November 20 follow-up from the same account names them: Cairn in 4.1, the only New Federation male, and Kirito via the SAO collaboration, and adds that 4.5 through 4.8 bring no male characters at all. Same weak sourcing throughout: an unnamed forum post through a reshare account. Separately, a November 22 post (WuWa Timeline) claims Cairn is an Echo DPS, with a suggested team graphic, spelled “Carin” in the post and flagged SUS by the poster himself (speculation).",
    when: "4.x?",
  },
  {
    tag: "Speculation",
    lead: "No Square Enix crossover, says one account.",
    text: "A November 17 post (@Wutheringnewss) claims Square Enix will not collaborate with Kuro. Its stated reason is that Square Enix supposedly barred Kuro from writing story for their NieR collaboration in Punishing: Gray Raven, which the post says spoiled that patch. Nothing backs any of it, and the fan whose post it quoted replied disputing it outright.",
    when: "4.x?",
  },
  {
    tag: "Speculation",
    lead: "A 4.0 to 4.7 roadmap list on TapTap.",
    text: "An unsourced list on TapTap CN (December 10) lays out a version-by-version roadmap for the whole 4.x cycle. It carries no credits, links or screenshots, and none of its individual claims are recorded here: it stands as the record of an unverified roundup, nothing more. Source: [TapTap CN](https://www.taptap.cn/moment/880132882717216344).",
    when: "4.x?",
  },
  {
    tag: "Single leak",
    lead: "Amethyst's Outro may repeat.",
    text: "A December 20 post (Sleep via Reddit) claims Amethyst can repeat her Outro Skill, marked subject to change. No footage or numbers came with it. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1ypjum6/40_about_amethyst_stcvia_sleep/).",
    when: "4.1?",
  },
  {
    tag: "Single leak",
    lead: "Amethyst's Origin form has a name: Stabkeeper.",
    text: "A December 20 post (Sleepy via @Riju1T_T, X) names Amethyst's Origin form Stabkeeper. One source, no image of the form itself attached. Source: [@Riju1T_T on X](https://x.com/Riju1T_T/status/2134693970471252442).",
    when: "4.1?",
  },
  {
    tag: "Repeated leak",
    lead: "Amethyst: Glacio Broadblade, two sources.",
    text: "Seele claimed Amethyst is a Glacio Broadblade user on December 19, marked highly subject to change; Sleep repeated the same claim on December 20 (@wuwaguy, X). Two named sources now, still pre-release and changeable. Source: [@wuwaguy on X](https://x.com/wuwaguy/status/2134839683532423534).",
    when: "4.1?",
  },
  {
    tag: "Single leak",
    lead: "Cairn model stills, eight of them.",
    text: "Eight stills of Cairn's model surfaced on December 20 (Fractured Shores via Reddit). The images are not hosted here. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1ypljxz/some_cairn_pics_via_fs/).",
    when: "4.1?",
  },
];

const TIMELINE: GuideRow[] = [
  { lead: "Nov 17, 2026", text: "Kuro reveals 4.0: the trailer and all seven character drips land in one evening." },
  { lead: "Nov 28, 2026", text: "The 4.0 closed beta opens, and the datamine flood follows the same morning." },
  { lead: "Dec 21, 2026", text: "Version 3.8's last full day, the end of the 3.X arc." },
  { lead: "Dec 22, 2026", tag: "Launch", text: "Version 4.0 launches (UTC+8): the New Federation." },
  { lead: "Jan 14, 2027", text: "Phase 2 opens: Lucielle's banner, with Qingxiao and Denia rerunning." },
  { lead: "Early Feb 2027", text: "Version 4.1 on the 42-day cycle, Amethyst's rumored slot." },
];

const ANNA_ART: ClaimMedia = {
  src: "/images/leaks/official-drip-anna.webp",
  alt: "Official drip art of Anna from Kuro's November 18 reveal",
  width: 720,
  height: 844,
  spoiler: false,
  credit: "Official art, Kuro's November 18 playable drip.",
};

const LUCIELLE_ART: ClaimMedia = {
  src: "/images/leaks/official-drip-lucielle.webp",
  alt: "Official drip art of Lucielle from Kuro's November 19 reveal",
  width: 1280,
  height: 720,
  spoiler: false,
  credit: "Official art, Kuro's November 19 playable drip.",
};

const FAN_ART: ClaimMedia = {
  src: "/images/leaks/vfx-skins-fanart.webp",
  alt: "Fan illustration by Ima Dei Tup: Shorekeeper and Aemeath in white and blue gala outfits, watermarked by the artist",
  width: 1200,
  height: 947,
  spoiler: true,
  credit:
    "Fan illustration by Ima Dei Tup (the artist's watermark runs across it), shared with Riju's November 16 VFX-skins speculation. It is not official art and not a leak; it is shown, credited and covered because it travels with the claim.",
};

/** The claims with an image on the one whose lead starts with `lead`. */
function withMedia(claims: GuideClaim[], lead: string, media: ClaimMedia): GuideClaim[] {
  const at = claims.findIndex((c) => c.lead.startsWith(lead));
  if (at < 0) throw new Error(`no claim starts with ${lead}`);
  return claims.map((c, i) => (i === at ? { ...c, media } : c));
}

const ALL = [...ANNA, ...LUCIELLE, ...REGION, ...CAST];
const OWN: Record<string, GuideClaim[]> = { Anna: ANNA, Lucielle: LUCIELLE };

/** A Resonator's claims: their own section first, then every other claim
 *  that names them. */
function claimsOf(name: string): StripCard["lines"] {
  const own = OWN[name] ?? [];
  const named = new RegExp(`\\b${name}\\b`);
  const rest = ALL.filter((c) => !own.includes(c) && named.test(`${c.lead} ${c.text}`));
  return [...own, ...rest].map((c) => ({ label: c.lead, text: c.text, tag: c.tag }));
}

const official = (name: string): StripCard => {
  const card = SEVEN.find((c) => c.name === name);
  if (!card) throw new Error(`no official card for ${name}`);
  return { ...card, lines: claimsOf(name) };
};

const CARDS: StripCard[] = [
  ...["Anna", "Lucielle", "April", "Cairn", "Gordia", "Iya", "Simulsys"].map(official),
  { name: "Amethyst", art: null, alt: "", element: null, lines: claimsOf("Amethyst") },
];

const SOURCES: GuideRow[] = [
  {
    lead: "The 4.x list and the banners",
    text: "The 4.x character list starts with Seele Leaks (Telegram); banner tracking comes from Wuwaguy (X) and the dataminer Nanoka. The 4.0 map place names and the map-size note come from Seele Leaks posts of November 11 and 12.",
  },
  {
    lead: "The images",
    text: "The art on this page is Kuro's official November 17 drip and card art, uncovered and labeled official. The one exception is the VFX-skins illustration in the wider cast: fan art by Ima Dei Tup, shared via Riju's November 16 post, credited to the artist and kept behind its spoiler cover.",
  },
  {
    lead: "The retired leak images",
    text: "Anna's render set came via WuWaLand (reshared by WuWa Universe on X, November 9 and 10, and mirrored in the PTT C_Chat leak thread), Lucielle's bust portrait via StepLeaks (October 29), and Anna's in-game story stills via Sleepy (November 11, relayed by the WuWa News channel and PTT). They left this page on November 23, 2026, once Kuro's reveals had shown both designs; the claims that cite them stay as the written record.",
  },
  {
    lead: "Roundups consulted",
    text: "GamsGo's 4.0 banner guide and Anna profile (updated November 11, 2026), LDShop's banner schedule (November 2), TopUpLive's 4.0 to 4.2 leak summary, and BitTopup's 3.8 and 4.0 coverage.",
  },
  {
    lead: "The beta sweep",
    text: "The November 28 sweep added the claims tagged that day: Nanoka's and Nanako's beta data, Encore.moe's Matrix datamine, and the day's Seele, FS, Hiragara and GameData posts. Each claim names its own source in its text.",
  },
  {
    lead: "Where the trackers disagree",
    text: "When sources conflict (such as beta values or banner slots), this page notes the disagreement instead of picking a winner. Leaked images, videos, and 3D model files are summarized in text and never hosted here.",
  },
];

export const guide: Guide = {
  title: "4.0+ leaks",
  sub: "Everything leaked or rumored about Version 4.0 and later. Kuro revealed 4.0 and its seven-character cast on November 17 and confirmed the banner order at the December 11 preview broadcast; everything else here is leak and rumor, so every claim carries its evidence tag and names its source. Kuro's official side lives on the Version page.",
  facts: [
    { value: "Dec 22", text: "Version 4.0 opens the New Federation." },
    { value: "7", text: "Resonators Kuro revealed on November 17." },
    { value: `${ALL.length}`, text: "claims, each tagged by how solid its evidence is." },
    { value: "Nov 28", text: "the 4.0 beta opened, and the datamine flood began." },
  ],
  sections: [
    {
      id: "timeline",
      chip: "Timeline",
      title: "The timeline",
      intro: "Dates from Kuro's reveal and the December 11 broadcast are confirmed; the rest are estimates worked out from the game's 42-day version cycle.",
      kind: "rows",
      rows: TIMELINE,
      note: "How the tags work: the bars beside each claim are its evidence strength. Datamined means seen in game data or model files. Repeated leak means several trackers agree. Single leak is one source so far. Speculation is community inference. In-game lore is checkable in the live game today, and Official means Kuro has published it: a trailer, a drip post, a notice.",
    },
    {
      id: "anna",
      chip: "Anna",
      title: "Anna",
      intro: "Officially revealed, and confirmed for Phase 1 at the December 11 broadcast. Kuro drip-marketed her on November 17 and 18; her leaked model renders sat here until her design became official, and what is left is what Kuro still has not said.",
      kind: "claims",
      claims: withMedia(ANNA, "She opens Version 4.0", ANNA_ART),
    },
    {
      id: "lucille",
      chip: "Lucielle",
      title: "Lucielle",
      intro: "Officially revealed on November 17, animal ears and all, with her Spectro Pistols kit announced on November 20. Kuro confirmed her Phase 2 slot at the December 11 broadcast.",
      kind: "claims",
      claims: withMedia(LUCIELLE, "The name is settled", LUCIELLE_ART),
    },
    {
      id: "region",
      chip: "Region",
      title: "The region and the systems",
      intro: "What 4.0 is expected to add beyond the banners.",
      kind: "claims",
      claims: REGION,
    },
    {
      id: "wider-cast",
      chip: "Wider cast",
      title: "The wider 4.x cast",
      intro: "Kuro revealed seven of these characters on November 17; Amethyst was not among them, so her card is a plain one. Tap a card for that Resonator's claims.",
      kind: "cards",
      cards: CARDS,
    },
    {
      id: "cast-claims",
      chip: "Wider cast",
      title: "Still unconfirmed",
      intro: "The rumor record for the rest of the cycle: Amethyst, the unnamed cast and the crossovers.",
      kind: "claims",
      claims: withMedia(CAST, "Amethyst (also", FAN_ART),
    },
    {
      id: "sources",
      chip: "Sources",
      title: "Sources and how this page is kept",
      intro: "Last updated December 22, 2026. Overlapping claims from the beta are merged so every fact stays in one place.",
      kind: "rows",
      rows: SOURCES,
    },
  ],
  sources: "Every claim names its own source in its text. For what is live now, see [Banners](/banners); Kuro's official 4.0 reveal lives on [Version](/version#4-0).",
};
