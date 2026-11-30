import type { Metadata } from "next";
import Link from "next/link";
import ObsidianToolbar from "@/components/ObsidianToolbar";
import Reveal from "@/components/Reveal";
import UpdatedStamp from "@/components/UpdatedStamp";
import PageHero from "@/components/PageHero";
import SpoilerCover, { RevealAllSpoilers } from "@/components/SpoilerCover";
import "./leaks.css";

export const metadata: Metadata = {
  title: "4.0 and later leaks & rumors — Anna, Lucielle, the New Federation, and the wider 4.x cast",
  description:
    "Everything leaked or rumored about Wuthering Waves 4.0 and beyond: Anna, Lucielle, the New Federation, and the wider 4.x roster — every claim evidence-tagged.",
  alternates: { canonical: "/leaks" },
};

type Tag = "Datamined" | "Repeated leak" | "Single leak" | "Speculation" | "In-game lore" | "Official";

// Aftermath: tones step down with the evidence instead of a rainbow. Solid
// sources read gold, repeated leaks ivory, single leaks grey, and
// speculation the one muted red (red stays rare on the site).
const TAG_COLORS: Record<Tag, string> = {
  Official: "#d9c49b",
  Datamined: "#d9c49b",
  "In-game lore": "#d9c49b",
  "Repeated leak": "#ece6da",
  "Single leak": "#a29c91",
  Speculation: "#c07a82",
};

const TAG_STRENGTH: Record<Tag, number> = {
  Datamined: 5,
  "In-game lore": 5,
  Official: 5,
  "Repeated leak": 4,
  "Single leak": 2,
  Speculation: 1,
};

function Chip({ tag }: { tag: Tag }) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "0.1rem 0.5rem",
        borderRadius: "2px",
        border: `1px solid color-mix(in srgb, ${TAG_COLORS[tag]} 60%, transparent)`,
        color: TAG_COLORS[tag],
        fontSize: "0.78rem",
        fontWeight: 500,
        letterSpacing: "0.01em",
        whiteSpace: "nowrap",
      }}
    >
      {tag}
    </span>
  );
}

function Meter({ tag }: { tag: Tag }) {
  const n = TAG_STRENGTH[tag];
  return (
    <span className="lk-meter" style={{ color: TAG_COLORS[tag] }} aria-label={`Evidence strength ${n} of 5`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <i key={i} className={i < n ? "on" : undefined} />
      ))}
    </span>
  );
}

function Claim({ tag, children }: { tag: Tag; children: React.ReactNode }) {
  return (
    <div className="lk-claim" style={{ ["--tag" as string]: TAG_COLORS[tag] }}>
      <div className="lk-claim-meta">
        <Chip tag={tag} />
        <Meter tag={tag} />
      </div>
      <p>{children}</p>
    </div>
  );
}

function FileHead({ file, title, blurb }: { file: string; title: string; blurb: string }) {
  return (
    <div style={{ marginBottom: "1rem" }}>
      <p className="lk-file">{file}</p>
      <h2 className="og-h2" style={{ margin: "0 0 0.3rem" }}>
        {title}
      </h2>
      <p className="og-section-blurb" style={{ margin: 0 }}>
        {blurb}
      </p>
    </div>
  );
}

function ArtFigure({
  src,
  alt,
  width,
  height,
  bar,
  side,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  bar: string;
  side: string;
}) {
  return (
    <Reveal>
      <div className="lk-view" style={{ marginBottom: "1.1rem" }}>
        <div className="lk-view-bar">
          <span>{bar}</span>
          <span>{side}</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={width} height={height} loading="lazy" />
      </div>
    </Reveal>
  );
}

const TIMELINE: { when: string; what: string; hot?: boolean }[] = [
  { when: "Nov 17, 2026", what: "Kuro reveals 4.0 — the trailer and all seven character drips land in one evening" },
  { when: "Nov 28, 2026", what: "The 4.0 closed beta opens — the datamine flood follows the same morning" },
  { when: "Dec 21, 2026", what: "Version 3.8 ends — the last patch of the 3.X arc" },
  { when: "Dec 22, 2026", what: "Version 4.0 launches (UTC+8): New Federation", hot: true },
  { when: "Mid-January 2027", what: "Phase 2 — Lucielle's projected banner window" },
  { when: "Early Feb 2027", what: "Version 4.1 on the 42-day cycle — Amethyst's rumored slot" },
];

const CAST_CARDS: { name: string; src: string }[] = [
  { name: "Anna", src: "/images/leaks/official-card-anna.webp" },
  { name: "Lucielle", src: "/images/leaks/official-card-lucielle.webp" },
  { name: "April", src: "/images/leaks/official-card-april.webp" },
  { name: "Cairn", src: "/images/leaks/official-card-cairn.webp" },
  { name: "Gordia", src: "/images/leaks/official-card-gordia.webp" },
  { name: "Iya", src: "/images/leaks/official-card-iya.webp" },
  { name: "Simulsys", src: "/images/leaks/official-card-simulsys.webp" },
];

export default function LeaksPage() {
  return (
    <>
      <Link href="/" className="og-back" transitionTypes={["nav-back"]}>
        ← Home
      </Link>

      <PageHero kicker="Version 4.0 and later · Leaks and rumors · Last sweep Nov 29, 2026" title="4.0+ leaks"
        meta={<><UpdatedStamp /><RevealAllSpoilers /></>}
      >
        Version 4.0 skips 3.9 entirely and opens a whole new region — the New Federation —
        on December 22, 2026. Kuro revealed the version and its seven-character cast on
        November 17; everything past that reveal is still leak and rumor. This page collects
        the rumor side of it, tags each claim by how solid the evidence is, and names its
        sources — the official announcements themselves live on the Version 4.0 page.
      </PageHero>

      <div className="og-notice" role="note" style={{ marginBottom: "1.2rem" }}>
        <p style={{ margin: 0, lineHeight: 1.6 }}>
          <strong>The November 17 reveal is official.</strong> The trailer, the December 22
          date, and all seven character cards now live on the{" "}
          <Link href="/version-4-0">Version 4.0 page</Link>. This page keeps the rumor
          record — every claim below stays evidence-tagged, settled ones included.
        </p>
      </div>

      <ObsidianToolbar
        label="Jump to"
        items={[
          { href: "#timeline", label: "Timeline" },
          { href: "#anna", label: "Anna" },
          { href: "#lucille", label: "Lucielle" },
          { href: "#region", label: "Region & systems" },
          { href: "#wider-cast", label: "The wider 4.x cast" },
          { href: "#sources", label: "Sources" },
        ]}
      />

      <div className="og-section" id="timeline" style={{ scrollMarginTop: "120px" }}>
        <Reveal>
          <p style={{ margin: "0 0 1rem", lineHeight: 1.6 }}>
            <strong>How the tags work:</strong> the meter beside each claim is its evidence
            strength. <strong>Datamined</strong> means seen in game data or model files.{" "}
            <strong>Repeated leak</strong> means several trackers agree. <strong>Single leak</strong>{" "}
            is one source so far. <strong>Speculation</strong> is community inference.{" "}
            <strong>In-game lore</strong> is checkable in the live game today, and{" "}
            <strong>Official</strong> means Kuro has published it — a trailer, a drip post, a
            notice. Dates from the official reveal are confirmed; the rest are estimates
            worked out from the game&rsquo;s 42-day version cycle.
          </p>
          <div className="lk-tl">
            {TIMELINE.map((n) => (
              <div key={n.what} className={n.hot ? "lk-tl-node hot" : "lk-tl-node"}>
                <div className="lk-tl-when">{n.when}</div>
                <div className="lk-tl-what">{n.what}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      <div className="og-section" id="anna" style={{ scrollMarginTop: "120px" }}>
        <FileHead
          file="File 01 · Subject"
          title="Anna — officially revealed, Phase 1 per the leaks"
          blurb="Drip-marketed by Kuro on November 17–18. Her leaked model renders sat in this file until her design became official; what is left here is what Kuro still has not said."
        />
        <ArtFigure
          src="/images/leaks/official-drip-anna.webp"
          alt="Official drip art of Anna from Kuro's November 17 reveal"
          width={720}
          height={844}
          bar="Anna — official art"
          side="Kuro · Nov 17 drip"
        />
        <Reveal>
          <div className="lk-claims">
            <Claim tag="Repeated leak">
              <strong>She opens Version 4.0</strong> as the Phase 1 banner and the
              player&rsquo;s guide into the New Federation — every roadmap summary puts
              her first. Kuro has not announced the banner order; the slot itself rests
              on the leaks.
            </Claim>
            <Claim tag="In-game lore">
              <strong>A noble of the New Federation.</strong> Leaks make her the daughter
              of an aristocratic family; the Federation&rsquo;s upper class is real
              in-game lore (Mortefi was born into it), and Lily&rsquo;s official profile
              ties the Federated Cities to the Resonator War.
            </Claim>
            <Claim tag="Single leak">
              <strong>The &ldquo;Underwater Queen,&rdquo; and Lily&rsquo;s old friend.</strong>{" "}
              Story leaks make Anna a former doctor of the Clotho Doctors Alliance — the
              alliance named in Lily&rsquo;s official profile — and Lily&rsquo;s classmate
              before the Resonator War split them up; her Japanese voice is given as Aya
              Endo (from Lily&rsquo;s 3.8 beta lines, via Tieba). A spoiler-heavy Seele
              dump (November 20) adds that Resonance left her unfit to practice, that she
              built a gray-zone underwater &ldquo;Free Port,&rdquo; and that she supplies
              a hallucinogenic canned Resonance energy while harvesting despair. One
              post — treat it as a sketch, not a script.
            </Claim>
            <Claim tag="Single leak">
              <strong>Fusion Rectifier Sub-DPS on Tune Break — the latest word.</strong>{" "}
              Every tracker agrees she is Fusion. The latest role tags (@wuwaguy,
              November 19) read Fusion, Rectifier, Sub-DPS, Tune Break — plus DMG
              Amplifier and Hybrid. Her weapon has moved with every round of leaks:
              Pistols or Rectifier early on, then a Rectifier around a reworked Tune
              Break, then a Fusion Broadblade hybrid dealing Basic Attack damage
              (November 10 render) that takes scythe form (FS, November 13, flaired
              Reliable). Latest word wins until Kuro says otherwise.
            </Claim>
            <Claim tag="Datamined">
              <strong>Her model files circulate three ways.</strong> encore.moe — the
              database mirroring the 4.0 beta client — offers a &ldquo;3D Model
              Download&rdquo; for Anna: a .zip of about 30 MB (mesh, textures, materials,
              animations, props; the format inside is not labelled). A Garry&rsquo;s Mod
              playermodel port is on Steam Workshop (SheepyLord, November 10, 81 MB,
              model credited to Kuro, previews matching the datamined renders). A GitHub
              PMX/FBX set (Phoshco, November 10) has no provenance and reads as
              fan-made, as does a Blender recreation (qiqi3d, DeviantArt). Recorded
              here, never hosted: model files are not hosted on this site.
            </Claim>
            <Claim tag="Single leak">
              <strong>She may already be in the game.</strong> A Seele text graphic
              (November 9) says Anna — and Amethyst — appear in the Version 3.8
              storyline, months before her banner. No screenshots came with it; players
              finishing the 3.8 story will settle it.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her Resonance Chain is out, S1 to S6.</strong> Nanako&rsquo;s beta
              cards (November 28): Scarlet Verdict, New Moon Eclipsed, Full Moon Crowned,
              Beyond the Sun, Within the Shade, Flawed Justice, and May My Reverie Never
              End. Her fourth chain raises her ATK by 20%, and the chain runs through her
              Bloodthirst stacks and her two Resonance Modes — Tune Rupture and Tune
              Concord. Beta text; subject to change.
            </Claim>
            <Claim tag="Datamined">
              <strong>Her signature weapon: &ldquo;Nightmare&rsquo;s Desire.&rdquo;</strong>{" "}
              The beta weapon card (Nanako, November 28) shows a 5-star Rectifier at
              Attack 588 and 24.3% Crit Rate — a weapon-menu screenshot the same morning
              read the Attack as 587, so one digit is unsettled. Its effect pays Fusion
              DMG Bonus and a team damage buff when the wielder inflicts Tune Concord –
              Shifting or Tune Rupture – Shifting — Anna&rsquo;s two modes.
            </Claim>
            <Claim tag="Single leak">
              <strong>The beta footage pile.</strong> Gameplay landed November 28 (Seele;
              @wuwaguy; cleaner FS copies), with an early kit summary reading her as a
              Fusion Rectifier sub-DPS on Bloodthirst stacks, switching between Tune
              Rupture and Tune Concord. Also circulating: her menu animations in full
              (FS, 1:37 — idles, Lv. 90 panel, clawed gauntlet, and a red, hatless second
              form), second-form attacks that turn on timing inputs (Sleepy), her Tune
              Break on video (Sleepy), two minutes of idles (Sleepy), more gameplay
              (Sleepy, November 29), a full showcase at 3:29 (@wuwaguy, November 29), an
              11-second English voice clip (pero, November 10 — no VA named), a numbers
              comparison against Lynae (Mawla, November 28), a 13-image photo set (Pero,
              November 29), a posed shot of Anna and Lucielle together (Pero), and the S6
              title template for both chains (Seele, November 29). Videos and images
              only; none are hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her accessory: a Crown — and it is paid.</strong> Seele&rsquo;s
              accessories post (November 28) names it; posts via SLL (@wuwaguy) picture
              the Crown itself and describe it as a paid item, and a Solon render shows
              her second form wearing it. A text graphic — no stats or effects came
              with any of it.
            </Claim>
            <Claim tag="Single leak">
              <strong>Two team environmental effects.</strong> &ldquo;The Sun, Moon and
              the Red Crescent&rdquo; triggers when Augusta, Iuno and Anna all use their
              Liberations together (@wuwaguy, November 29 — explaining an earlier
              title-only FS post). A second, &ldquo;Moon Goddess Team,&rdquo; names
              Hiyuki, Iuno and Anna (@wuwaguy, November 29). Anna and Iuno sit in both
              trios, which suggests a whole family of these effects.
            </Claim>
          </div>
        </Reveal>
        <div style={{ height: "0.9rem" }} />
      </div>

      <div className="og-section" id="lucille" style={{ scrollMarginTop: "120px" }}>
        <FileHead
          file="File 02 · Subject"
          title="Lucielle — the rumored Phase 2 banner"
          blurb="Officially revealed on November 17 — animal ears and all, with her Spectro Pistols kit announced on November 20. The Phase 2 slot itself is still leak-grade."
        />
        <ArtFigure
          src="/images/leaks/official-drip-lucielle.webp"
          alt="Official drip art of Lucielle from Kuro's November 17 reveal"
          width={1280}
          height={720}
          bar="Lucielle — official art"
          side="Kuro · Nov 17 drip"
        />
        <Reveal>
          <div className="lk-claims">
            <Claim tag="Official">
              <strong>The name is settled: Lucielle.</strong> Kuro&rsquo;s November 17
              drip fixes the spelling — the leaks wrote her as Lucille, Luciel, and
              Luxier. Not to be confused with <strong>Lucilla</strong>, the Glacio
              Rectifier already in the game. Kuro&rsquo;s November 19 archive post calls
              her a cat-eared Goldrunner from Buffalo Rock — the ears are official.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her backstory: a Gold Prospector with a mechanical heart.</strong>{" "}
              An early profile post (Seele, via the news channel, November 30) makes
              Lucielle a member of the Gold Prospectors — an occultist and alchemist
              whose ability bends probability — and says her heart is mechanical, gained
              through a deal with Prometheus, the Federation&rsquo;s Sentinel. One
              limit, stated plainly: the post&rsquo;s body sits behind a spoiler blur,
              so some of its sentences are only partly readable.
            </Claim>
            <Claim tag="Single leak">
              <strong>A leaked bust portrait</strong> made the rounds from October 29
              (via StepLeaks): green eyes, twin braids, a red outfit, and a black
              choker. The cat ears and cowboy styling from the written descriptions
              don&rsquo;t appear in it. Her official card has since shown the full
              design, ears included — the cowboy styling is at most a hint in the fur
              trim. The portrait was retired from this page once her design became
              official.
            </Claim>
            <Claim tag="Repeated leak">
              <strong>Cowboy styling, and an affectionate read</strong> — that part of the
              description has been consistent since Seele&rsquo;s original 4.x character
              list. The ears are official now; the cowboy styling is still the leak.
            </Claim>
            <Claim tag="Single leak">
              <strong>Spectro Pistols Sub-DPS — healer, DMG amplifier, Tune Strain — the
              latest word, in the Phase 2 slot.</strong> @wuwaguy (November 19; the post
              still spells her Lucille) tags her Spectro, Pistols, Sub-DPS, a healer and
              DMG amplifier on Tune Strain. The trail behind it: Fusion, then Havoc, then
              Electro Flare, then narrowed to Electro or Spectro (Seele and Fractured
              Shores, November 13). Latest word wins; the trail stays a leak until Kuro
              confirms it.
            </Claim>
            <Claim tag="Speculation">
              <strong>A Hsin + Suoming team link</strong> — if she is an off-field
              sub-DPS, she would tighten that rotation rather than replace anyone in it.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her grandfather may be in the trailer — as a boss.</strong> A
              November 18 post (Seele, via @WutheringNews) claims the old man glimpsed
              in the 4.0 trailer is Lucielle&rsquo;s grandfather, and that he appears as
              a boss. Nothing backs either part yet beyond the trailer still itself.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her Resonance Chain is out, S1 to S6.</strong> Nanako&rsquo;s beta
              cards (November 28): Quick-Draw Duel, Mind and Heart, A Watch at
              Storm&rsquo;s End, Beyond the Sunset, Unspoken Understanding, and What I
              Believe In. Her sixth chain raises her Liberation&rsquo;s damage
              multiplier by 40% and scales its Crit DMG with her Energy Regen; her third
              chain has her lose HP in bursts — the cost her healing kit runs on — and
              names her dog: it speaks of restoring &ldquo;Moby Jr.&rsquo;s Watch.&rdquo;
              Beta text; subject to change.
            </Claim>
            <Claim tag="Datamined">
              <strong>Her signature weapon: &ldquo;Meow.&rdquo;</strong> The beta weapon
              card (Nanako, November 28) shows 5-star Pistols at Attack 413 and 77.04%
              Energy Regen — the same stat line as Lily&rsquo;s Lullaby. Its effect
              raises Max HP, refunds Concerto Energy off her Liberation, and stacks
              &ldquo;Final Blaze&rdquo; whenever she consumes her own HP, paying out a
              team ATK buff at three stacks.
            </Claim>
            <Claim tag="Datamined">
              <strong>Her model is downloadable from the beta database.</strong>{" "}
              encore.moe offers the same &ldquo;3D Model Download&rdquo; for Lucielle: a
              .zip of about 30 MB (mesh, textures, materials, animations, props; format
              inside not labelled). Recorded here, not hosted — model files are not
              hosted on this site.
            </Claim>
            <Claim tag="Single leak">
              <strong>The beta footage pile.</strong> Gameplay landed November 28 (Seele;
              @wuwaguy; the FS copy is partly glitched, with a fixed cut following on
              November 29), and @wuwaguy&rsquo;s early kit summary reads her as the
              Spectro Pistols healer her role tags promised, healing off her own HP
              through her Heartforge mechanic. Also circulating: her menu animations in
              a longer solo cut (FS, 2:16), a minute of idles (Sleepy), more gameplay
              (Sleepy, November 29), a full showcase at just under two minutes
              (@wuwaguy, November 29), an 18-second clip of an exploration mechanism of
              her own (@wuwaguy, November 29 — shown, not described), a numbers
              comparison against Mornye (Mawla, November 29 — Mornye&rsquo;s name is
              itself still leak-grade), and photo collections across two volumes (Pero,
              November 29). Videos and images only; none are hosted here.
            </Claim>
            <Claim tag="Datamined">
              <strong>Her dragon is enormous — and she rides it.</strong> A GameData
              Leak render (November 28) sets the dragon&rsquo;s head beside a character
              for scale — the head alone dwarfs her. An FS post the same day shows her
              riding it in the open world, which would make it a real exploration
              mount. That cuts against the November 20 vehicles claim in File 03, which
              had the dragon working like Augusta&rsquo;s griffon, in skill and idle
              animations only; the beta will settle it.
            </Claim>
            <Claim tag="Single leak">
              <strong>Stickers, and her dog.</strong> A set of Lucielle chibi stickers is
              in the beta files (Hiragara, November 28) — the kind the game uses for its
              photo and chat features. A Seele image the same day shows her with a small
              dog — Moby Jr., per her third chain&rsquo;s text above. Images only; none
              are hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>She carries two Vigors in Endstate Matrix.</strong> An FS post
              (November 28, via @WuWa_Verse1) gives Lucielle 2 Matrix Vigors — the same
              double-Vigor treatment supports and healers get in the live game, which
              fits her kit. The Matrix season itself is detailed in File 03.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her accessory: an eyepatch.</strong> Seele&rsquo;s accessories
              post (November 28) names it — the first version&rsquo;s image was wrong,
              and a corrected repost the same afternoon is the one this rests on. A
              preview via Solon Leaks shows it up close. Readers take it for a sleeping
              mask; the post just names it. No price or effect details came with any of
              it.
            </Claim>
          </div>
        </Reveal>
      </div>

      <div className="og-section" id="region" style={{ scrollMarginTop: "120px" }}>
        <FileHead
          file="File 03 · Theater"
          title="The region and the systems"
          blurb="What 4.0 is expected to add beyond the banners."
        />
        <Reveal>
          <div className="lk-grid2">
            <Claim tag="In-game lore">
              <strong>The New Federation is established lore.</strong> A cyberpunk,
              technology-worshipping nation — home of Calcharo, Mortefi, Lynae, Verina,
              Aalto, Encore, and Mornye — with an aristocracy on top and the Lawless
              Zone, where Calcharo built the Ghost Hounds, at the bottom. Its Sentinel,
              Prometheus, is named in existing lore dialogue.
            </Claim>
            <Claim tag="Repeated leak">
              <strong>4.0 opens the region.</strong> The map leaks describe dense urban
              districts, heavy industry, and elevated transit, with rougher ground
              outside the city — and, like Jinzhou and Ragunna before it, only the first
              slice of the nation at launch.
            </Claim>
            <Claim tag="Datamined">
              <strong>A flying vehicle sits in the game files</strong>, labelled as
              Anna&rsquo;s flying car. Whether it becomes a summonable exploration tool,
              a story vehicle, or a transit network is unknown — every region so far has
              shipped its own way of getting around.
            </Claim>
            <Claim tag="Single leak">
              <strong>Vehicles get their own introductions.</strong> A November 20 post
              (@Wutheringnewss, relaying an unnamed CN source) says 4.0&rsquo;s vehicles
              arrive with introductory videos — an Iron Man-like type and an enhanced AI
              mecha type among them — and that Lucielle&rsquo;s dragon works like
              Augusta&rsquo;s griffon, appearing only in her skill and idle animations.
              File 02&rsquo;s riding post disagrees; one relayed screenshot is all that
              backs this.
            </Claim>
            <Claim tag="Single leak">
              <strong>A reworked Tune Break — and its third branch has a name: Tune
              Concord.</strong> Leaks describe a revision of the Version 3.0 system,
              with Anna introducing it and Lucielle extending it. Seele&rsquo;s post
              (November 28, flaired Reliable) explains the new branch: some characters
              apply &ldquo;Tune Concord – Shifting&rdquo;; a Tune Break hit removes it
              and applies &ldquo;Tune Concord – Interference&rdquo; instead, up to 5
              stacks for 30 seconds, and matching characters deal special effects to
              targets carrying it. An FS follow-up adds that a Resonator in Tune Concord
              mode answers Interference with damage over time that ignores DEF. Anna and
              Lucielle both run on it, per their weapon and chain text.
            </Claim>
            <Claim tag="Speculation">
              <strong>&ldquo;Constant Tune&rdquo; and true damage.</strong> WuWa
              Timeline (November 20) claims a Constant Tune response can trigger
              percentage-based true damage — from a character&rsquo;s execution, or from
              Lucielle&rsquo;s Outro — that ignores resistance, DMG bonus, and DMG
              reduction for a duration. The poster flags the post SUS himself; no second
              source carries it.
            </Claim>
            <Claim tag="Single leak">
              <strong>Two new effects from Team Gemberry.</strong> &ldquo;Constant
              Harmony&rdquo; (relayed November 20): applying the buff to an enemy means
              the next character to enter the field after a casting skill gains attack
              power — and switching ends it early, which readers call an anti-quickswap
              mechanic. A paired effect (November 21): a character who heals while
              consuming their own HP raises all-attribute DMG for the whole team; the
              post names no character — the healing points at Lucielle, but that is
              inference. A November 22 follow-up ties them to two 4.0 Echo sets, whose
              fuller text is in the sets claim below. One source chain, unofficial
              translations; the wording is unsettled.
            </Claim>
            <Claim tag="Single leak">
              <strong>Two named 4-cost Echoes.</strong> &ldquo;Lost Beast&rdquo; (Team
              Gemberry via Reddit, November 22, flaired Reliable): a Havoc Echo whose
              skill summons it to deal Havoc damage, and which raises the wearer&rsquo;s
              Havoc DMG and Echo Skill DMG in the main slot. &ldquo;Polemos&rdquo;
              (November 23): a Fusion Echo that summons a large silver-blue mechanical
              Echo with twin cannons and raises the ATK of the next Resonator to enter
              through an Intro Skill — the poster guesses it belongs to Anna, but that
              is inference. No numbers for either; unofficial translations.
            </Claim>
            <Claim tag="Single leak">
              <strong>The two new Echo sets, in full.</strong> Nanako&rsquo;s cards
              (November 28) print both. &ldquo;Thorns of Ambition&rdquo; — the set
              carried above as Path of Bloodthorn&rsquo;s Ambition: 2-piece Fusion DMG
              +10%; the 5-piece ties inflicting Tune Concord – Shifting to an ATK buff
              for the Resonator who enters after an Outro Skill. &ldquo;Vow for
              Tomorrow&rdquo; — carried above as Oath of Tomorrow&rsquo;s Promise:
              2-piece Healing +10%; the 5-piece builds &ldquo;Dusk&rdquo; by healing
              and &ldquo;Dawn&rdquo; by spending the healer&rsquo;s own HP, and holding
              both pays the whole team an All-Attribute DMG Bonus scaling with the
              healer&rsquo;s Energy Regen, up to 25% for 30 seconds. Relayed
              translation — the short titles may not be the final names.
            </Claim>
            <Claim tag="Single leak">
              <strong>A co-op event, claimed with no details.</strong> An X post
              (November 23, @Apexeaglehsr, citing a source called J4F) claims Version
              4.0 adds a co-op event, attached to a short video showing the Strider
              Mechsuit. No event name, rules, or rewards — and the video&rsquo;s
              contents could not be verified.
            </Claim>
            <Claim tag="Datamined">
              <strong>The Matrix season update, in detail.</strong> Seele&rsquo;s beta
              post (November 28) names an &ldquo;Amplification Circuit,&rdquo; three
              more Resonators added to the mode, a fatigue reset, a target score of
              18,000 points, and five waves after round 2. Encore.moe&rsquo;s beta data
              prints the season&rsquo;s buffs in four groups — General: enemies take
              20% more total damage and 20% more Resonance Skill damage; Negative
              Status: a target carrying one takes 25% more total damage for 30 seconds,
              and enemies take 80% more Fusion Burst damage; Basic DMG: gaining a shield
              pays 25% more total damage for 2 seconds, Echo Skill damage rises 65%, and
              a Unison Response pays 25% more for 30 seconds; Tune Break: each Shifting
              state pays the team or the Resonator 20–30% more total damage for 30
              seconds. A later post (Seele, November 29) adds one more: +45% end damage,
              Singularity Expansion only. Datamined from the test build — the live
              mode&rsquo;s next season, not the current one.
            </Claim>
            <Claim tag="Single leak">
              <strong>Matrix loose ends.</strong> A &ldquo;Special Circuit&rdquo; (Team
              Gemberry via Reddit, November 24, flaired Reliable): spend the stamina of
              three limited five-star characters to gain one &ldquo;Computing
              Support&rdquo; stack — at most two per season — raising the final damage
              enemies take. Its interface has since surfaced (Seele, November 30): an
              Amplification loop screen offering a Normal loop or a Special loop,
              &ldquo;Enemies take 45% more damage at the end,&rdquo; a support-role
              pick, and a counter reading &ldquo;Number of uses remaining: 2.&rdquo;
              Rebecca also carries a bonus Matrix Vigor (Seele, November
              28). A rewards-bar screenshot readers call suspect (November 28) may be a
              test-build bug rather than a feature. And a second Seele detail post the
              same day overlaps the update claim above, so its specifics stay with the
              post until a second source repeats them.
            </Claim>
            <Claim tag="Single leak">
              <strong>The Mech-Suite: modules, passives, upgrades.</strong> An FS post
              (November 28, flaired Reliable) names five modules — Heavy Strike
              Enhancement, Pursuit, Bombardment, Rapid-Drive and Block Enhancement —
              and a Seele post (November 29) gives the passives&rsquo; descriptions, the
              first written detail on what they do. A further Seele post (November 30)
              details the suit&rsquo;s &ldquo;Tunnel armor&rdquo;: three movement modes
              — sprint, flight and hover — each with its own speed limit and energy
              cost; five special abilities (level flight, propulsion, climb, dive and
              water skimming, up to four equipped at once); five parts — head, upper
              body, lower body, propeller/thruster and weapon — each independently
              equippable with its own buffs; dyeing, with limits on which parts can be
              dyed; and upgrades to level 90, fed by daily experience points. A Tieba rumor relayed on X
              (@wuwaguy, November 27) claims the suit works only in certain areas and
              upgrades like the Motorbike — upgrades change its look and unlock
              abilities, and skins are planned; the poster flags it himself as
              grain-of-salt. The Strider Mechsuit itself is official from the November
              20 gameplay reveal.
            </Claim>
            <Claim tag="Repeated leak">
              <strong>The 4.0 beta is live.</strong> WuWa Universe announced
              &ldquo;BETA 4.0 IS OUT&rdquo; on X (November 28), and Seele&rsquo;s
              test-server content started landing the same morning. Everything in it is
              a test build: names, numbers and content can all change before the
              December 22 launch.
            </Claim>
            <Claim tag="Single leak">
              <strong>The beta client&rsquo;s size.</strong> A Seele installer
              screenshot (November 19) shows the game updating 3.8.1 to 4.0.0: the full
              pack downloads at 56.51 GiB and needs 67.81 GB of space — the aggregator
              post travelling with it says 68.81 GiB, and the screenshot&rsquo;s own
              figure is the one printed here. The sizes exclude video files, hotfix
              patches and voice packs. For scale, the 3.0 pack was about 93 GB.
            </Claim>
            <Claim tag="Repeated leak">
              <strong>The 4.0 banners, per Nanoka.</strong> Phase 1: Anna, with Aemeath
              and Mornye rerunning; four-stars Chixia, Mortefi and Lumi. Phase 2:
              Lucielle, with Qingxiao and Denia rerunning; four-stars Aalto, Yangyang
              and Buling. One part is disputed in plain sight: an early version also
              slotted the Cyberpunk pair Lucy and Rebecca into Phase 1; a later version
              dropped them, and GameData Leaks (November 28) says the pair are
              &ldquo;new roles, not collab roles return&rdquo; — a line readers argue
              over. (A lone earlier post also tipped Qingxiao for a Phase 1 rerun, which
              would have been her first; Nanoka&rsquo;s chart puts her in Phase 2.)
              Kuro has announced none of this.
            </Claim>
            <Claim tag="Speculation">
              <strong>A second Starpath Reverbs selector.</strong> The 3.5 selector let
              players pick an older five-star outright; a 2.X pool for 4.0 is community
              reasoning, not a leak. New Echoes and Sonata Effects are likewise expected
              by pattern — every region has brought them — and the first claimed
              specifics are the named sets above, still leak-grade.
            </Claim>
            <Claim tag="Single leak">
              <strong>The map: names, size, and now the full picture.</strong>
              Seele&rsquo;s place-name list (translated from Chinese) names them by
              zone. Former Federation Territory: Abandoned Plains, Iron Whale&rsquo;s
              Fall, and 21GUNS. The Lawless Zone&rsquo;s surface: Sacramento Underground
              Settlement, the Underground Central Commercial District, the
              &ldquo;Drunken Hound&rdquo; tavern, the &ldquo;Ghost Hound&rdquo;
              Mercenary Group headquarters, and the Underground Sewers. The Fallen Old
              Federation City: Dream Road Entrance and Dreamcatcher Settlement. The same
              source first put the map at roughly Version 3.0&rsquo;s size; fuller
              material (Seele, November 28) reads bigger, and a demonstration video (FS,
              November 28) tours the region in motion. On November 29 a Seele image
              showed the whole global map — the first full-map view. Images only; none
              are hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>Mount Promeus and Buffalo&rsquo;s Scar: the region&rsquo;s
              history.</strong> A Seele lore post (via the news channel, November 30;
              translated from Chinese, and it carries a spoiler warning) sets the scene
              about 150 years after the Resonator War and the fall of the Old
              Federation: the Gold Prospectors&rsquo; underground city and the Lawless
              Zone, a New Federation operation some 20 years ago that fired a giant
              cannon, and Calcharo forming his mercenary group to preserve the
              underground city. It names Mount Promeus as the hometown of Calcharo and
              Lynae, and explains Buffalo&rsquo;s Scar: an Overclocked Resonator split
              the Buffalo Mountains, was pierced by an Anti-Phase Tacetite spear, and
              was neutralised into Tacetite in the cliff.
            </Claim>
            <Claim tag="Single leak">
              <strong>Old Eden, and the sunken city under her.</strong> The name and the
              title are official: Kuro&rsquo;s November 18 archive post calls Anna
              &ldquo;Mistress of Old Eden. A figure of grey who walks between black and
              white.&rdquo; The city itself is one leak (Seele, November 13): a drowned
              entertainment city tied to Anna, abandoned after the Old Federal Civil
              War, rebuilt by three oligarchs on &ldquo;Blood of the Age&rdquo;
              technology, and now run outside the law — illegal tech, smuggling,
              underground auctions, human experimentation — with eleven named spots,
              from the Paradise Main Stage and the Faust Auction House to
              &ldquo;Anna&rsquo;s Room,&rdquo; which would make her &ldquo;Underwater
              Queen&rdquo; title literal.
            </Claim>
            <Claim tag="Single leak">
              <strong>Even the login music has leaked.</strong> A clip of the 4.0 login
              soundtrack is circulating (Brantleaks, November 10). Listeners describe an
              open, windswept feel with sirens under it — a fit for the Federated
              Cities. No track name or composer yet, and the description is second-hand,
              from the post&rsquo;s comments.
            </Claim>
            <Claim tag="Single leak">
              <strong>A &ldquo;Dark Tide&rdquo; encounter mode — version unknown.</strong>{" "}
              One post (Gamedataleaks, November 11) claims a future version adds random
              overworld encounter points that trigger boss events — Hyvatia, Sigillum,
              Hecate, and others. The post is flaired &ldquo;Questionable,&rdquo; names
              no version, and nothing backs it up yet; the 4.x link is commenters
              guessing.
            </Claim>
            <Claim tag="Datamined">
              <strong>The bosses.</strong> Two new boss models surfaced from the beta on
              November 28 (FS), a GameData render lines the beta&rsquo;s bosses up by
              size, and posts via Seele and Hiragara (November 29) show them in-game.
              The Mosasaurus — named by a Seele item reshared November 17 (also called
              Canglong; the images travelling with that first post were Jurassic World
              film stills, not game art) — gets a moveset showcase via Sleepy (November
              29, just under three minutes), and a further video (Sleep, November 29)
              shows a new boss&rsquo;s intro animation, the boss unnamed in its title.
              Renders and videos only; nothing is hosted here.
            </Claim>
            <Claim tag="Datamined">
              <strong>The 4.0 loading screen — in four versions.</strong> The
              beta&rsquo;s loading/login screen leaked on November 28 (Seele), and by
              the evening four versions of the same scene were circulating (FS, via
              @WuWa_Verse1): night, dawn, bright day and dusk — so the screen appears to
              follow the time of day. Images only; none are hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>Seele&rsquo;s beta overview names the version&rsquo;s new
              content.</strong> Posted the morning the beta opened (November 28, flaired
              Reliable): relics named Shadaris, Sunken Ship Saint and Lost Ship Shark;
              events called &ldquo;Pioneer Server Test Event&rdquo; and &ldquo;Block
              Battle: Fate&rsquo;s Gambit&rdquo;; a hologram, &ldquo;Thousand Puppets,
              Towering Heights&rdquo;; a Matrix season update; and two Phantom Echoes,
              &ldquo;Lamenting Lady&rdquo; and &ldquo;Lost Machine,&rdquo; with Endstate
              Matrix reaching Season 3. One overview post — the claims around it fill in
              the pieces one by one.
            </Claim>
            <Claim tag="Datamined">
              <strong>A 4-star signature for Calcharo: &ldquo;Old Fang.&rdquo;</strong>{" "}
              The beta weapon card (Nanako, November 28) shows a 4-star Broadblade at
              Attack 463 and 12.15% Crit Rate, granting Resonance Liberation DMG Bonus —
              and, when Calcharo wields it, +100% Crit DMG while he is in the Lawless
              Zone, his home turf. A bespoke weapon for a launch character is a first
              for the game if it holds.
            </Claim>
            <Claim tag="Datamined">
              <strong>Both full kits are readable — and the beta art is out.</strong>{" "}
              Nanoka&rsquo;s database published the complete 4.0.0 beta kits for Anna
              and Lucielle on November 28 — every skill, Forte and chain node; the chain
              names and weapon cards in Files 01 and 02 come straight from that data. It
              is a test build: Kuro can and does retune kits between beta and launch.
              The same day brought their beta character art and icons (Seele; Team
              Gemberry78), Forte bars and skill icons — the Mechsuit&rsquo;s included
              (Hiragara) — two Sonata set icons (FS), and stills of the beta&rsquo;s
              character and team-menu screens (Reversed Room, November 29). Under this
              page&rsquo;s standing rule, none of the leaked character images are
              hosted here; the written record is what stays.
            </Claim>
            <Claim tag="Datamined">
              <strong>A shark elite, and its Echo.</strong> A Hiragara render (November
              28, via @wuwaguy) shows a shark-like elite enemy and its Echo form — the
              same shark the beta overview&rsquo;s relic names (&ldquo;Lost Ship
              Shark&rdquo;) point at. Render only; not hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>Small beta changes, in one sweep.</strong> All from November 28
              posts: tutorial stages can be switched (Seele); the weather can be set to
              sun, rain and storm on demand (FS — a player setting, a photo-mode tool
              or a debug leftover, the post does not say); the region has its own
              climate and atmosphere system (Seele); the Story Journal is revised
              (Seele); the Journey Log screen is redesigned (X post); a new glider
              exists (Hiragara, flaired Reliable — title only, the design unrecorded);
              and &ldquo;Character Encounters&rdquo; is walked through as a way of
              meeting the new cast in the world (Seele — the feature&rsquo;s final
              shape is unconfirmed).
            </Claim>
            <Claim tag="Single leak">
              <strong>Animated namecards and avatars.</strong> Posts via Seele (WuWa
              Universe, @WuWa_Verse1, November 29) show animated namecards and avatars
              from the beta — profile cosmetics, animated for the first time. Images
              only; none are hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>A new Hologram fight.</strong> A Seele post (November 28) shows a
              new Tactical Hologram boss in the beta — it may be the &ldquo;Thousand
              Puppets, Towering Heights&rdquo; named in the overview above; the posts
              do not confirm they are the same fight. A gameplay video via Seele
              (November 29) runs four and a half minutes of it in motion — recorded
              here from the post&rsquo;s title and length.
            </Claim>
            <Claim tag="Single leak">
              <strong>The leisure event&rsquo;s screen.</strong> Screenshots via Seele
              (Reddit, November 29) show the interface for &ldquo;Block Battle:
              Fate&rsquo;s Gambit&rdquo; — the event named in the beta overview above —
              with its rewards and a 0/30 progress counter. Images only; not hosted
              here.
            </Claim>
            <Claim tag="Single leak">
              <strong>New Echoes, pictured.</strong> Images via Seele (WuWa News
              aggregator, November 29) show a grid of new Echoes and large Echo enemies;
              a Reddit reshare of the same image calls them &ldquo;New Enemies.&rdquo;
              Images only; not hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>A Wastes token built for Tune Concord.</strong> A Seele post
              (Reddit, November 28) shows a Whimpering Wastes token — &ldquo;Tune
              Concord: Shifting&rdquo; — for the Sea Ruins of the Dirge stage: +30%
              final damage and +30% to the team for 15 seconds, up to 2 uses. The first
              Wastes token aimed squarely at Anna&rsquo;s mechanic.
            </Claim>
            <Claim tag="Single leak">
              <strong>The 4.0 Tower seasons&rsquo; buffs are surfacing.</strong> Nanako
              CC (via the news channel, November 30) posts two seasons of Tower of
              Adversity buffs from the beta. Season 44 covers the Resonant, Echoing and
              Hazard Towers — including Havoc RES −10% and Echo Skill damage +6%
              Attribute DMG. Season 45 brings Electro and Aero RES changes and Crit DMG
              buffs. Captions and card images only; the full lists stay with the posts.
            </Claim>
            <Claim tag="Single leak">
              <strong>Anna and Lucielle, in a real team rotation.</strong> A showcase
              post (u/Pigeonfps, Reddit, November 29) runs a &ldquo;V1 standard
              rotation&rdquo; of Aemeath, Anna and Lucielle together — the first footage
              of the pair in an actual rotation rather than solo clips. Video only.
            </Claim>
            <Claim tag="Single leak">
              <strong>Support characters for new players, title only.</strong> A post
              via Seele (Reddit, November 29) covers 4.0&rsquo;s new-player support /
              trial characters. Only the title is verified — which characters, and how
              the support works, goes unrecorded until the post is read in full.
            </Claim>
            <Claim tag="Single leak">
              <strong>A broadblade called 21GUNS.</strong> An in-game view via Seele
              (aggregator, November 29) shows a 4-star Broadblade carrying the name
              &ldquo;21GUNS&rdquo; — the post itself flags that as an unofficial name,
              so the release name may differ.
            </Claim>
            <Claim tag="Single leak">
              <strong>One set that stays unidentified.</strong> A further Seele
              screenshot set (aggregator, November 29, ten images) circulated without a
              legible caption. It could not be matched to the items above or told apart
              from them, so it is recorded here as unidentified rather than guessed at.
            </Claim>
            <Claim tag="Single leak">
              <strong>Two of the returning three are tipped for 4.1 skins.</strong>{" "}
              Yangyang: Xuanling and Suisui — both back on banners December 3 — are
              claimed to get skins in Version 4.1, themed Valentine / casual outfits.
              The &ldquo;skins next&rdquo; claim itself came from Seele (October 19);
              the 4.1 timing and the theme rest on one newer post (DNIA, November 13).
            </Claim>
            <Claim tag="Speculation">
              <strong>The pre-reveal guessing season, settled.</strong> Before November
              17 the drip dates in circulation were November 16 (@LordArbiterWW),
              November 18 (@kyryllmitya), and November 18/19 with five characters plus
              a trailer (Assa byL) — all wrong: the reveal landed November 17 with a
              trailer and seven characters. @wuwaguy&rsquo;s &ldquo;Anna&rsquo;s drip
              this week&rdquo; (November 15) hit inside its window. A pattern-based
              prediction (Legion, November 16) got the drip window right and its
              November 23 beta date wrong — the beta opened November 28. A beta
              recruitment screenshot (Riju, November 17 — invitations by in-game mail,
              November 17–20) was never corroborated. And two unsourced posts
              (November 19) named elements and kits against the stronger lines: Jimmy
              Patel&rsquo;s Anna-as-Glacio and Lucielle-as-Fusion, and Norick
              DeNilou&rsquo;s full kit claims with test teams (Aemeath, Anna and
              Mornye; Aemeath, Anna and Lucielle). Neither cited a source; both stay
              here as the record of what circulated.
            </Claim>
          </div>
        </Reveal>
      </div>

      <div className="og-section" id="wider-cast" style={{ scrollMarginTop: "120px" }}>
        <FileHead
          file="File 04 · Roster board"
          title="The wider 4.x cast"
          blurb="Seven of these characters were officially revealed on November 17 — their cards live on the Version 4.0 page. The rows here are the rumor record: Amethyst, who was not among the seven, and everything still unconfirmed."
        />
        <Reveal>
          <div className="lk-view" style={{ marginBottom: "1.1rem" }}>
            <div className="lk-view-bar">
              <span>The revealed seven — official cards</span>
              <span>Kuro · Nov 17</span>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(92px, 1fr))",
                gap: "0.5rem",
                padding: "0.5rem",
              }}
            >
              {CAST_CARDS.map((c) => (
                <figure key={c.name} style={{ margin: 0 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.src}
                    alt={`Official character card of ${c.name} from Kuro's November 17 reveal`}
                    width={720}
                    height={1280}
                    loading="lazy"
                    style={{ display: "block", width: "100%", height: "auto" }}
                  />
                  <figcaption
                    style={{ textAlign: "center", fontSize: "0.82rem", marginTop: "0.3rem", opacity: 0.85 }}
                  >
                    {c.name}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </Reveal>
        <Reveal>
          <div className="lk-cast">
            <div className="lk-cast-row">
              <p>
                <Chip tag="Single leak" /> <strong>Their Tacet Marks, read from the
                official art.</strong> One reader&rsquo;s pass over the drip cards
                (Tyson, November 17) puts them at: April&rsquo;s right eye, Gordia&rsquo;s
                inner right thigh, Cairn&rsquo;s right shoulder, and Simulsys&rsquo;s
                upper left thigh — Anna&rsquo;s is confirmed in her file above.
                Lucielle&rsquo;s and Iya&rsquo;s marks are not visible in their cards.
              </p>
              <span className="lk-ver">4.0</span>
            </div>
            <div className="lk-cast-row">
              <p>
                <Chip tag="Single leak" /> <strong>The banner order, per Seele&rsquo;s
                chart.</strong> A chart posted on November 17 (Seele, via the leaks
                subreddit, flaired &ldquo;Questionable&rdquo;) pairs them up: 4.0 Anna
                and Lucielle, 4.1 Amethyst and Cairn, 4.2 Iya and Gordia, 4.3 Simulsys
                and April. The 4.0 pair and Amethyst&rsquo;s 4.1 slot match what this
                page already had; the new parts are Cairn beside Amethyst and the 4.2
                and 4.3 pairings. The chart itself flags the info as early and subject
                to change.
              </p>
              <span className="lk-ver">4.0 – 4.3?</span>
            </div>
            <div className="lk-cast-row">
              <p>
                <Chip tag="Single leak" /> <strong>Simulsys</strong> — a 5-star
                Havoc Resonator dealing Echo damage, per Seele (relayed by WuWa
                Universe, November 24). Her Version 4.3 slot comes from the chart
                above; the element and the Echo-damage role are the new parts.
                No weapon, kit detail or second source yet.
              </p>
              <span className="lk-ver">4.3?</span>
            </div>
            <div className="lk-cast-row">
              <p>
                <Chip tag="Repeated leak" />{" "}
                <strong>Amethyst (also Aimoshesh / Aimoxishen)</strong> — an anti-Resonance
                humanoid weapon, most often placed in Version 4.1 Phase 1, with one leak
                graphic tagging her Glacio. The same Seele graphic behind Anna&rsquo;s
                file names her in the 3.8 story (single leak — see File 01). Around that
                core: a November 15 post guesses she will be blue-themed (speculation —
                it reuses 3.8 flashback stills); a November 16 post guesses she and
                Shorekeeper get VFX skins later in 4.x (speculation — the poster calls
                it cope themselves; the fan illustration travelling with that post is
                shown below, credited to its artist); a November 17 Tieba reshare claims
                three forms and a clone mechanic (speculation — the poster flags it as
                suspect and possibly mixed up with Fusion Rover). A November 22 post
                (WuWa Timeline) firms the role up — Glacio main DPS, subject to change —
                and adds her own mech or puppet, flagging the whole post as
                grain-of-salt. She was not among the seven Kuro revealed on November
                17, so her 4.1 placement stays a leak claim.
              </p>
              <span className="lk-ver">4.1 · P1?</span>
            </div>
            <div className="lk-cast-row">
              <p>
                <Chip tag="Single leak" /> <strong>Amethyst and Eris as the cycle&rsquo;s
                two leads?</strong> A November 17 post (@Wutheringnewss) claims 4.x is
                built as a &ldquo;main push&rdquo; in two halves — Amethyst headlining the
                first half, and Eris — named in earlier coverage as Fractsidus&rsquo; Vice
                Architect — the second. The account is tiny and cites no source, so this
                is the weakest sourcing on the page; the pairing itself is the new part.
              </p>
              <span className="lk-ver">4.x?</span>
            </div>
            <div className="lk-cast-row">
              <p>
                <Chip tag="Single leak" /> <strong>A masked male Resonator</strong> and a{" "}
                <strong>nano-tech male</strong>, both pointed at Version 4.1; a{" "}
                <strong>masked assassin</strong> floats around 4.3.
              </p>
              <span className="lk-ver">4.1 – 4.3?</span>
            </div>
            <div className="lk-cast-row">
              <p>
                <Chip tag="Single leak" /> <strong>Christine (possibly Kristin)</strong> — a
                celebrity &ldquo;satellite girl from the stars,&rdquo; loosely placed around
                Version 4.2. The remaining descriptions — a former military-police instructor, a
                museum curator, a pigeon detective — have no names or versions attached at all.
              </p>
              <span className="lk-ver">4.2?</span>
            </div>
            <div className="lk-cast-row">
              <p>
                <Chip tag="Speculation" /> <strong>SP forms for Verina and Calcharo.</strong>{" "}
                Both are New Federation natives, and Yangyang set the SP precedent in 3.5 — but
                the leak sources openly contradict each other on whether these are still in
                development. An older rumor of a Sanhua SP has never landed anywhere.
              </p>
              <span className="lk-ver">4.x?</span>
            </div>
            <div className="lk-cast-row">
              <p>
                <Chip tag="Speculation" /> <strong>A Sword Art Online crossover</strong> (Kirito
                and Asuna) circulates as a whisper in pull-planning threads. Nothing datamined,
                nothing repeated — the weakest claim on this page.
              </p>
              <span className="lk-ver">Unknown</span>
            </div>
            <div className="lk-cast-row">
              <p>
                <Chip tag="Single leak" /> <strong>Only two males in the whole cycle?</strong>{" "}
                A Tieba claim relayed on X (@Wutheringnewss, November 16) says 4.x gets just
                two male characters — one original and one collaboration, possibly Kirito —
                which would tie the male count to the crossover whisper above. A November 20
                follow-up from the same account names them: Cairn in 4.1, the only New
                Federation male, and Kirito via the SAO collaboration — and adds that 4.5
                through 4.8 bring no male characters at all. Same weak sourcing throughout:
                an unnamed forum post through a reshare account. Separately, a November 22
                post (WuWa Timeline) claims Cairn is an Echo DPS, with a suggested team
                graphic — spelled &ldquo;Carin&rdquo; in the post, and flagged SUS by the
                poster himself (speculation).
              </p>
              <span className="lk-ver">4.x?</span>
            </div>
            <div className="lk-cast-row">
              <p>
                <Chip tag="Speculation" /> <strong>No Square Enix crossover, says one
                account.</strong> A November 17 post (@Wutheringnewss) claims Square Enix
                will not collaborate with Kuro — its stated reason is that Square Enix
                supposedly barred Kuro from writing story for their NieR collaboration in
                Punishing: Gray Raven, which the post says spoiled that patch. Nothing
                backs any of it, and the fan whose post it quoted replied disputing it
                outright.
              </p>
              <span className="lk-ver">4.x?</span>
            </div>
          </div>
        </Reveal>
        <div style={{ height: "0.9rem" }} />
        <Reveal>
          <div className="lk-view">
            <div className="lk-view-bar">
              <span>VFX skins — the illustration going around</span>
              <span>Fan art by Ima Dei Tup · Via Riju · Nov 16</span>
            </div>
            <SpoilerCover label="Fan illustration — VFX skins">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/leaks/vfx-skins-fanart.webp"
                alt="Fan illustration by Ima Dei Tup: Shorekeeper and Aemeath in white and blue gala outfits, watermarked by the artist"
                width={1200}
                height={947}
                loading="lazy"
              />
            </SpoilerCover>
          </div>
          <p style={{ margin: "0.6rem 0 0", opacity: 0.8, fontSize: "0.92rem" }}>
            Fan illustration by Ima Dei Tup — the artist&rsquo;s watermark runs across it —
            shared with Riju&rsquo;s November 16 VFX-skins speculation. It is not official
            art and not a leak; it is shown, credited and covered, because it travels with
            the claim.
          </p>
        </Reveal>
      </div>

      <div className="og-section" id="sources" style={{ scrollMarginTop: "120px" }}>
        <FileHead
          file="File 05 · Chain of custody"
          title="Sources and how this page is kept"
          blurb="Checked November 29, 2026 — the beta opened November 28, and this page was condensed the same weekend: overlapping claims merged, every fact kept."
        />
        <Reveal>
          <div className="og-notice" role="note">
            <p>
              The 4.x character list originates with <strong>Seele Leaks</strong> (Telegram);
              banner tracking comes from <strong>Wuwaguy</strong> (X) and the dataminer{" "}
              <strong>Nanoka</strong>. The model visuals were sourced post-by-post: Anna&rsquo;s
              render set came via <strong>WuWaLand</strong> (reshared by WuWa Universe on X,
              November 9–10, and mirrored in the PTT C_Chat leak thread), Lucielle&rsquo;s
              bust portrait via <strong>StepLeaks</strong> (October 29), and Anna&rsquo;s in-game
              story stills via <strong>Sleepy</strong> (November 11, relayed by the WuWa
              News channel and PTT). Those images were retired from this page on
              November 23, 2026, once Kuro&rsquo;s official reveals had shown both
              designs — the claims that cite them stay above as the written record.
              The art now shown on this page is Kuro&rsquo;s official November 17 drip
              and card art, uncovered and labelled official; the one exception is the
              VFX-skins illustration in File 04 — fan art by Ima Dei Tup, shared via
              Riju&rsquo;s November 16 post, credited to the artist and kept behind its
              spoiler cover. The 4.0 map place names and map-size note come from{" "}
              <strong>Seele Leaks</strong> posts of November 11–12. Roundups consulted:
              GamsGo&rsquo;s 4.0 banner guide and Anna profile (updated November 11, 2026),
              LDShop&rsquo;s banner schedule (November 2), TopUpLive&rsquo;s 4.0–4.2 leak
              summary, and BitTopup&rsquo;s 3.8/4.0 coverage. The November 28 beta sweep
              added the claims tagged that day — Nanoka and Nanako&rsquo;s beta data,
              Encore.moe&rsquo;s Matrix datamine, and the day&rsquo;s Seele, FS, Hiragara
              and GameData posts — and each claim names its own source in its text.
              Where the trackers disagree — Lucielle&rsquo;s element above all — this page says
              so instead of picking a winner. For what is actually live, see the{" "}
              <Link href="/banners">banners page</Link> and the{" "}
              <Link href="/phase-2">December 3 Phase 2 preview</Link>.
            </p>
          </div>
        </Reveal>
      </div>
    </>
  );
}
