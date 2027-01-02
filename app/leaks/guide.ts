import { SEVEN } from "@/app/version/preview-40-data";
import type { StripCard } from "@/lib/cards";
import type { ClaimMedia, Guide, GuideClaim, GuideRow } from "@/lib/guide";

/* The Leaks guide's content, drawn by components/guide/GuidePage. Every
   claim carries News' evidence tag (lib/leak-tags.ts). Version 4.0 launched
   on December 21/22, 2026, so the page now holds only what launch did not
   settle: Lucielle's Phase 2, the wider 4.x cast, and a few open 4.0
   claims. Retired launch claims are named in the Sources section; the news
   archive keeps the dated record. The cast's cards reuse Version's
   official seven; each card's sheet lists the claims that name that
   Resonator (Anna's and Lucielle's take their whole section). Old anchors
   #timeline, #anna, #lucielle, #region, #wider-cast and #sources are the
   section ids. */

const ANNA: GuideClaim[] = [
  {
    tag: "Datamined",
    lead: "Her model files circulate three ways.",
    text: "encore.moe (the database mirroring the game client) offers a “3D Model Download” for Anna: a .zip of about 30 MB (mesh, textures, materials, animations, props; the format inside is not labeled). A Garry's Mod playermodel port is on Steam Workshop (SheepyLord, November 10, 81 MB, model credited to Kuro, previews matching the datamined renders). A GitHub PMX/FBX set (Phoshco, November 10) has no provenance and reads as fan-made, as does a Blender recreation (qiqi3d, DeviantArt). A fan-made port by Shaoqin (Patreon, December 6) circulates the same way. Recorded here, never hosted: model files are not hosted on this site.",
  },
];

const LUCIELLE: GuideClaim[] = [
  {
    tag: "Single leak",
    lead: "Her backstory: a Gold Prospector with a mechanical heart.",
    text: "An early profile post (Seele, via the news channel, November 30) makes Lucielle a member of the Gold Prospectors (an occultist and alchemist whose ability bends probability; Kuro official drip wording calls her a Goldrunner from Buffalo Rock) and says her heart is mechanical, gained through a deal with Prometheus, the Federation's Sentinel. One limit, stated plainly: the post's body sits behind a spoiler blur, so some of its sentences are only partly readable.",
  },
  {
    tag: "Official",
    lead: "Support healer answering Tune Concord and Tune Rupture, Phase 2 slot.",
    text: "Kuro confirmed Spectro and Pistols on November 20, and the December 11 preview broadcast showed her as a support who heals the party and buffs its damage, answering both Tune Concord and Tune Rupture teams. An earlier role leak (@wuwaguy, November 19) had her as a Tune Strain sub-DPS; the broadcast supersedes it.",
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
    tag: "Official",
    lead: "Her signature weapon: “Meow.”",
    text: "Now listed as the Phase 2 featured weapon. The beta weapon card (Nanako, November 28) shows 5-star Pistols at Attack 413 and 77.04% Energy Regen: the same stat line as Lily's Lullaby. Its effect raises Max HP, refunds Concerto Energy off her Liberation, and stacks “Final Blaze” whenever she consumes her own HP, paying out a team ATK buff at three stacks.",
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
    text: "A GameData Leak render (November 28) sets the dragon's head beside a character for scale: the head alone dwarfs her. An FS post the same day shows her riding it in the open world, which would make it a real exploration mount. Whether it is a true open-world mount or works like Augusta's griffon, in skill and idle animations only, her January 14 launch will settle.",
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
    tag: "Datamined",
    lead: "Her banner splash art, fullscreen and uncropped.",
    text: "Fullscreen stills of Lucielle's banner splash art surfaced on December 12 (u/NathLWX, Reddit): the same art as the animated banner clip, converted from the game's Spine files, but uncropped and with a transparent background, showing the full sign-frame and extended ribbons. The stills are not hosted here. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1yjmc10/anna_and_lucielle_fullscreen_splash_art/).",
  },
  {
    tag: "Speculation",
    lead: "A fan-made model download circulates on Patreon.",
    text: "A downloadable Lucielle model by kallenz sits behind a paywall on Patreon (about December 5), with no claim of extraction from the beta client, so it reads as fan-made. Recorded here, never hosted: model files are not hosted on this site. Source: [Patreon post](https://patreon.com/kallenz/posts/model-wuthering-177374612).",
  },
  {
    tag: "Single leak",
    lead: "Claimed official Lucielle artwork surfaced.",
    text: "New artwork of Lucielle on a wooden dock by the water, polearm in hand and a small radio beside her, was posted on December 18 (Scyrptor and WuWa Universe, X) with the game logo on it. Neither post credits a source and the official account had not posted it, so whether it is official drip art is unverified. The polearm in hand also sits oddly with her confirmed Pistols. The image is not hosted here. Source: [Scyrptor on X](https://x.com/Scyrptor/status/2134106592035688692).",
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
    tag: "Datamined",
    lead: "Endstate Matrix: Nightmare's End Phase I opens December 29.",
    text: "Seele's beta post (November 28) names an “Amplification Circuit,” three more Resonators added to the mode, a fatigue reset, a target score of 18,000 points, and five waves after round 2. Encore.moe's beta data prints the season's buffs in four groups. General: enemies take 20% more total damage and 20% more Resonance Skill damage; Negative Status: a target carrying one takes 25% more total damage for 30 seconds, and enemies take 80% more Fusion Burst damage; Basic DMG: gaining a shield pays 25% more total damage for 2 seconds, Echo Skill damage rises 65%, and a Unison Response pays 25% more for 30 seconds; Tune Break: each Shifting state pays the team or the Resonator 20–30% more total damage for 30 seconds. A later post (Seele, November 29) adds one more: +45% end damage, Singularity Expansion only. Datamined from the test build; Phase I opens December 29 and runs to the February 2 maintenance. The live guide page carries the current circuits.",
  },
  {
    tag: "Single leak",
    lead: "Tower seasons 44 and 45 buffs are surfacing.",
    text: "Nanako CC (via the news channel, November 30) posts two seasons of Tower of Adversity buffs from the beta. Season 44 covers the Resonant, Echoing and Hazard Towers, including Havoc RES −10% and Echo Skill damage +6% Attribute DMG. Season 45, which starts around February 1 in Version 4.1 on the 28-day cycle, brings Electro and Aero RES changes and Crit DMG buffs. Captions and card images only; the full lists stay with the posts.",
  },
  {
    tag: "Single leak",
    lead: "Anna and Lucielle, in a real team rotation.",
    text: "A showcase post (u/Pigeonfps, Reddit, November 29) runs a “V1 standard rotation” of Aemeath, Anna and Lucielle together: the first footage of the pair in an actual rotation rather than solo clips. Video only.",
  },
  {
    tag: "Single leak",
    lead: "Two of the returning three are tipped for 4.1 skins.",
    text: "Yangyang: Xuanling and Suisui (both back on banners December 3) are claimed to get skins in Version 4.1, themed Valentine / casual outfits. The “skins next” claim itself came from Seele (October 19); the 4.1 timing and the theme rest on one newer post (DNIA, November 13).",
  },
  {
    tag: "Single leak",
    lead: "A Nightreign-style co-op mode rumored for 4.2.",
    text: "A December 20 post (Fractured Shores via Reddit) claims a Dark Tide co-op mode in the style of Elden Ring Nightreign is coming in Version 4.2. The post itself is marked questionable and subject to change. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1ypj165/nightreign_type_coop_rumored_in_42stc_by/).",
  },
  {
    tag: "Single leak",
    lead: "4.1 beta adds Batch Enhancement for Echoes.",
    text: "Team Gemberry78 (via the WuWa News channel, January 1) says the 4.1 beta test build (STC, subject to change) adds a Batch Enhancement option: pick up to 8 Echoes at once and enhance and tune them together to a target level. The system works out the materials needed, refunds any excess EXP, and highlights recommended attributes. One source so far, and beta features can change or be cut before release. Source: [WuWa News channel](https://t.me/s/waves_wuthering?after=14094).",
  },
];

const CAST: GuideClaim[] = [
  {
    tag: "Single leak",
    lead: "Their Tacet Marks, read from the official art.",
    text: "One reader's pass over the drip cards (Tyson, November 17) puts them at: April's right eye, Gordia's inner right thigh, Cairn's right shoulder, and Simulsys's upper left thigh. Lucielle's and Iya's marks are not visible in their cards.",
    when: "4.x",
  },
  {
    tag: "Single leak",
    lead: "The banner order, per Seele's chart.",
    text: "A chart posted on November 17 (Seele, via the leaks subreddit, flaired “Questionable”) pairs them up: 4.0 Anna and Lucielle, 4.1 Amethyst and Cairn, 4.2 Iya and Gordia, 4.3 Simulsys and April. The 4.0 pair landed as charted; the new parts are Cairn beside Amethyst and the 4.2 and 4.3 pairings. The chart itself flags the info as early and subject to change.",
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
    text: ": an anti-Resonance humanoid weapon, most often placed in Version 4.1 Phase 1, with one leak graphic tagging her Glacio. Around that core: a November 15 post guesses she will be blue-themed (speculation: it reuses 3.8 flashback stills); a November 16 post guesses she and Shorekeeper get VFX skins later in 4.x (speculation: the poster themself calls it cope; the fan illustration travelling with that post is shown here, credited to its artist); a November 17 Tieba reshare claims three forms and a clone mechanic (speculation: the poster flags it as suspect and possibly mixed up with Fusion Rover). A November 22 post (WuWa Timeline) firms the role up (Glacio main DPS, subject to change) and adds her own mech or puppet, flagging the whole post as grain-of-salt. She was not among the seven Kuro revealed on November 17, so her 4.1 placement stays a leak claim.",
    when: "4.1 Phase 1?",
  },
  {
    tag: "Single leak",
    lead: "Amethyst and Eris as the cycle's two leads?",
    text: "A November 17 post (@Wutheringnewss) claims 4.x is built as a “main push” in two halves: Amethyst headlining the first half, and Eris, named in earlier coverage as Fractsidus' Vice Architect, the second. The account is tiny and cites no source, so the sourcing is very weak; the pairing itself is the new part.",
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
    text: "Seele claimed Amethyst is a Glacio Broadblade user on December 19, marked highly subject to change; Sleep repeated the same claim on December 20 (@wuwaguy, X). Two named sources then; Kuro's official preview on December 30 confirmed both, in the Official claim below. Source: [@wuwaguy on X](https://x.com/wuwaguy/status/2134839683532423534).",
    when: "4.1?",
  },
  {
    tag: "Single leak",
    lead: "Cairn model stills, eight of them.",
    text: "Eight stills of Cairn's model surfaced on December 20 (Fractured Shores via Reddit). The images are not hosted here. Source: [r/WutheringWavesLeaks](https://www.reddit.com/r/WutheringWavesLeaks/comments/1ypljxz/some_cairn_pics_via_fs/).",
    when: "4.1?",
  },
  {
    tag: "Official",
    lead: "Amethyst is official: Kuro's drip reveal.",
    text: "Kuro's official account named Amethyst on December 28, a day after its unnamed silhouette teaser (“The beginning is ▋▋.”, December 27): official splash art with a light-blue-haired form in front and a dark glowing-chest form behind her, then an animated teaser minutes later. Identity is confirmed. At this post no rarity, element, weapon or version was official; Glacio and Broadblade were confirmed two days later by her official preview, in the claim below. The clone kit claims above stay leak-grade. The art is not hosted here. Sources: [Wuthering Waves on X](https://x.com/Wuthering_Waves/status/2137745428397384088), [animated teaser](https://x.com/Wuthering_Waves/status/2137746680133083606), [silhouette teaser](https://x.com/Wuthering_Waves/status/2137383059292860713).",
    when: "4.1?",
  },
  {
    tag: "Official",
    lead: "Amethyst's gameplay preview: Glacio Broadblade confirmed.",
    text: "Kuro's first official gameplay for Amethyst landed on December 30 (IGN CN exclusive, relayed by the WuWa News channel): a roughly 41-second Resonator Preview from an in-development build, not final. Its preview card confirms Glacio and Broadblade, upgrading the repeated leak above to official. The footage shows her splitting into a double for big attacks, a mid-rotation transformation, infinity-symbol motifs, and a gold Tacet mark running down her back. No kit numbers, rarity or banner date came with it, and her version stays unconfirmed. The video is not hosted here. Sources: [WuWa News channel](https://t.me/waves_wuthering/14084), [But Why Tho coverage](https://butwhytho.net/2026/12/wuthering-waves-4-1-resonator-amethyst/).",
    when: "4.1?",
  },
  {
    tag: "Single leak",
    lead: "The official demo hid some of Amethyst's kit.",
    text: "Team Gemberry78 (via the WuWa News channel, December 30) says the official gameplay demo above left things out: at least one special execution and a completely new playable mechanic for Amethyst are missing from it. No detail on what either one is came with the claim, and no second source backs it yet. Source: [WuWa News channel](https://t.me/waves_wuthering/14087).",
    when: "4.1?",
  },
  {
    tag: "Official",
    lead: "Cairn is official: Kuro's Archive drip.",
    text: "Kuro's official account posted Cairn's Archive entry on December 29: full splash art of the masked hunter from the fringes of the New Federation, with a Forte: Ground Terror ability animation following minutes later. Identity and art are confirmed. At this post no rarity, element, weapon or version was official; 5-star, Aero and Gauntlets were confirmed the next day by his Resonator Preview card, in the claim below. The art is not hosted here. Source: [Wuthering Waves on X](https://x.com/Wuthering_Waves/status/2138107834902405476).",
    when: "4.1?",
  },
  {
    tag: "Official",
    lead: "Cairn's preview card: 5-star Aero Gauntlets confirmed.",
    text: "Kuro posted Cairn's Resonator Preview card on December 30, an hour after Amethyst's: it confirms 5-star, Aero and Gauntlets, upgrading the leak-grade claims to official and settling the older disagreement, where some leaks had said Havoc. No version, banner date, skills or role came on the card. The card image is not hosted here. Source: [GachaFans coverage](https://gachafans.com/wuwa/news/amethyst-and-cairn-next-resonators).",
    when: "4.1?",
  },
  {
    tag: "Speculation",
    lead: "Iya (I.YA) and Gordia claimed as the next drip pair.",
    text: "A December 29 post (WuWa Universe, @WuWa_Verse1) claims Iya and Gordia are the next drip marketing pair, showing the blue-haired Iya beside the black and red military-styled Gordia. No version, date, element or weapon came with it and no leaker source is credited, so the pairing claim alone is the new part. Source: [@WuWa_Verse1 on X](https://x.com/WuWa_Verse1/status/2138112781039657270).",
    when: "4.x?",
  },
  {
    tag: "Single leak",
    lead: "Rover may get new animations for every attribute variant.",
    text: "Team Gemberry78 (via the WuWa News channel, December 31) claims new combat animations and effects are coming for all attribute variants of Rover. The post gives no version, no timing and no size for the change, and no second source backs it yet. Text only; no image or video came with it. Source: [WuWa News channel](https://t.me/waves_wuthering/14088).",
    when: "4.x?",
  },
];

const TIMELINE: GuideRow[] = [
  { lead: "Dec 21, 2026", tag: "Live", text: "Version 4.0 opens early (US Eastern): Anna's Phase 1 banner and the New Federation." },
  { lead: "Jan 14, 2027", text: "Phase 2 opens: Lucielle's banner, with Qingxiao and Denia rerunning." },
  { lead: "Feb 1, 2027", text: "Version 4.0 ends, and the Cyberpunk collab's final rerun (Lucy and Rebecca) ends with it." },
  { lead: "Early Feb 2027", text: "Version 4.1 on the 42-day cycle, Amethyst and Cairn's rumored slot." },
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
    "Fan illustration by Ima Dei Tup (the artist's watermark runs across it), shared with Riju's November 16 VFX-skins speculation. It depicts Shorekeeper and Aemeath, not Amethyst. It is not official art and not a leak; it is shown, credited and covered because it travels with the claim.",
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
    lead: "Retired at launch",
    text: "On December 22, 2026, the claims Version 4.0's launch answered left this page: Anna's kit, weapon, chains and beta footage; the region, map, bosses, Echo sets and systems that are now live; the beta-build trackers; the pre-launch exploration and Strider videos; and the launch-eve media posts (launcher animation, story CGs, spoiler videos, login music). The claimed code ABBYANDAPPLE left with them: it never verified, no code tracker confirms it, and it is not a working code. A later overnight pass retired four more the official record answered: Anna Crown and Lucielle eyepatch accessories (both now official patch-note accessories, Crown of Silver Thorns and Sleepy Cat, listed on the Outfits page), Anna two team environmental effects (checkable in game since launch and absent from her live teams), and the New Federation lore row (the region is live). The dated record of all of it stays in the news archive; this page is the current record, not the archive.",
  },
  {
    lead: "The 4.x list and the banners",
    text: "The 4.x character list starts with Seele Leaks (Telegram); banner tracking comes from Wuwaguy (X) and the dataminer Nanoka.",
  },
  {
    lead: "The images",
    text: "The art on this page is Kuro's official November 18 and 19 drip art, uncovered and labeled official. The one exception is the VFX-skins illustration in the wider cast: fan art by Ima Dei Tup, shared via Riju's November 16 post, credited to the artist and kept behind its spoiler cover.",
  },
  {
    lead: "The retired leak images",
    text: "Anna's render set came via WuWaLand (reshared by WuWa Universe on X, November 9 and 10, and mirrored in the PTT C_Chat leak thread), Lucielle's bust portrait via StepLeaks (October 29), and Anna's in-game story stills via Sleepy (November 11, relayed by the WuWa News channel and PTT). They left this page on November 23, 2026, once Kuro's reveals had shown both designs.",
  },
  {
    lead: "Where the trackers disagree",
    text: "When sources conflict (such as beta values or banner slots), this page notes the disagreement instead of picking a winner. The wider-cast claims conflict openly: the masked and nano-tech males pointed at 4.1 and a 4.3 assassin sit against the only-two-males claim, and both sit against the banner-order chart fixed pairs; none of the three is treated as settled. Leaked images, videos, and 3D model files are summarized in text and never hosted here.",
  },
];

export const guide: Guide = {
  title: "4.x leaks",
  sub: "Version 4.0 is live, so this page now tracks what is still unconfirmed: Lucielle's January 14 Phase 2, the wider 4.x cast, and the few 4.0 claims launch did not settle. Every claim carries its evidence tag and names its source. Kuro's official side lives on the Version page.",
  facts: [
    { value: "Jan 14", text: "Lucielle's Phase 2 banner opens." },
    { value: "Feb 1", text: "Version 4.0 and the collab final rerun end." },
    { value: `${ALL.length}`, text: "claims still open, each tagged by how solid its evidence is." },
    { value: "4.1", text: "Amethyst and Cairn's rumored slot, early February." },
  ],
  sections: [
    {
      id: "timeline",
      chip: "Timeline",
      title: "The timeline",
      intro: "Confirmed dates first; the 4.1 slot is an estimate worked out from the game's 42-day version cycle.",
      kind: "rows",
      rows: TIMELINE,
      note: "How the tags work: the bars beside each claim are its evidence strength. Datamined means seen in game data or model files. Repeated leak means several trackers agree. Single leak is one source so far. Speculation is community inference. In-game lore is checkable in the live game today, and Official means Kuro has published it: a trailer, a drip post, a notice.",
    },
    {
      id: "anna",
      chip: "Anna",
      title: "Anna",
      intro: "Anna is live: her Phase 1 banner opened with Version 4.0 and runs to January 14. Her launch claims (kit, weapon, chains, footage) retired when the live game answered them. What is left is what launch still has not settled.",
      kind: "claims",
      claims: withMedia(ANNA, "Her model files", ANNA_ART),
    },
    {
      id: "lucielle",
      aliases: ["lucille"],
      chip: "Lucielle",
      title: "Lucielle",
      intro: "Officially revealed on November 17, animal ears and all: Spectro Pistols, Phase 2 from January 14. The name is settled as Lucielle (not Lucilla, the Glacio Rectifier already in the game). Until she is live, the kit, weapon and chain claims below are beta-grade and can still change.",
      kind: "claims",
      claims: withMedia(LUCIELLE, "Her backstory", LUCIELLE_ART),
    },
    {
      id: "region",
      chip: "Ahead",
      title: "Still ahead",
      intro: "The 4.0 and 4.x claims launch has not answered yet: a Matrix season, Tower buffs, a 4.1 beta Echo batch-enhance option, rumored 4.1 skins and a rumored 4.2 mode.",
      kind: "claims",
      claims: REGION,
    },
    {
      id: "wider-cast",
      chip: "Wider cast",
      title: "The wider 4.x cast",
      intro: "Kuro revealed seven of these characters on November 17; Amethyst joined them with her official drip on December 28, but no official card art is filed here yet, so her card is a plain one. Tap a card for that Resonator's claims.",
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
      intro: "Last updated January 1, 2027, with a single-leak 4.1 beta Batch Enhancement claim for Echoes, Amethyst's official gameplay preview, Cairn's official Resonator Preview card, a single-leak note that Amethyst's demo hid part of her kit, and a single-leak claim of new animations for Rover's attribute variants. Overlapping claims are merged so every fact stays in one place.",
      kind: "rows",
      rows: SOURCES,
    },
  ],
  sources: "Every claim names its own source in its text. For what is live now, see [Banners](/banners); Kuro's official 4.0 reveal lives on [Version](/version#4-0).",
};
