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

const TIMELINE: { when: string; what: string; hot?: boolean }[] = [
  { when: "Nov 17, 2026", what: "Kuro reveals 4.0 — the trailer and all seven character drips land in one evening" },
  { when: "Nov 28, 2026", what: "The 4.0 closed beta opens — the datamine flood follows the same morning" },
  { when: "Dec 21, 2026", what: "Version 3.8 ends — the last patch of the 3.X arc" },
  { when: "Dec 22, 2026", what: "Version 4.0 launches (UTC+8): New Federation", hot: true },
  { when: "Mid-January 2027", what: "Phase 2 — Lucielle's projected banner window" },
  { when: "Early Feb 2027", what: "Version 4.1 on the 42-day cycle — Amethyst's rumored slot" },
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
        <Reveal>
          <div className="lk-claims">
            <Claim tag="Repeated leak">
              <strong>She opens Version 4.0</strong> as the Phase 1 banner and the player&rsquo;s
              guide into the New Federation — every roadmap summary puts her first. The Phase 1
              slot itself still rests on the leaks; Kuro has not announced the banner order.
            </Claim>
            <Claim tag="In-game lore">
              <strong>A noble of the New Federation.</strong> Leaks make her the daughter of an
              aristocratic family; the Federation&rsquo;s upper class is real in-game lore
              (Mortefi was born into it), and Lily&rsquo;s official profile ties the Federated
              Cities to the Resonator War her story just covered.
            </Claim>
            <Claim tag="Single leak">
              <strong>The &ldquo;Underwater Queen,&rdquo; and Lily&rsquo;s old friend.</strong>{" "}
              Story leaks make Anna a former doctor of the Clotho Doctors Alliance — the
              alliance named in Lily&rsquo;s official profile — who was Lily&rsquo;s classmate
              before the Resonator War split them up, and who now rules the Federation&rsquo;s
              elite. Lily&rsquo;s 3.8 beta lines, shared from Tieba, are the source; her
              Japanese voice is given as Aya Endo.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her past, in one spoiler-heavy dump.</strong> A Seele post shared on
              November 20 says Resonance left Anna unfit to practice medicine, that she built a
              gray-zone underwater &ldquo;Free Port&rdquo; city, and that she supplies a
              hallucinogenic canned Resonance energy while harvesting despair and controlling
              scarce resources. It is one post, it spoils her whole early story, and story leaks
              this early can change before release — treat it as a sketch, not a script.
            </Claim>
            <Claim tag="Repeated leak">
              <strong>Fusion attribute.</strong> Every current tracker has her as Fusion, though
              the earliest posts disagreed.
            </Claim>
            <Claim tag="Single leak">
              <strong>Fusion Rectifier Sub-DPS, Tune Break — the latest word.</strong> WuWa
              Timeline (@wuwaguy, November 19) tags her Fusion, Rectifier, Sub-DPS, on Tune
              Break. The same post also tags DMG Amplifier and Hybrid. Her weapon has moved
              with every round of leaks: Pistols or Rectifier in the early posts, then a
              Rectifier built around a reworked Tune Break, and the November 10 render tags
              her a Fusion Broadblade hybrid DPS dealing Basic Attack damage. A later
              addition (FS, November 13, in a post flaired &ldquo;Reliable&rdquo;): the
              Broadblade takes scythe form. Latest word wins for now, but the weapon story
              rests on leak posts until the beta.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her English voice is out there too.</strong> An 11-second in-game clip
              (pero, November 10) carries her English lines. No English voice actor is named
              anywhere yet — the names in the comments are guesses.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her model is now a downloadable Garry&rsquo;s Mod port.</strong>{" "}
              A playermodel of Anna went up on Steam Workshop on November 10
              (SheepyLord, 81 MB), with faceposing, fingerposing and bodygroups. The
              listing credits the model itself to Kuro and the porting and rigging to
              its author — and its previews match the datamined renders detail
              for detail, down to the mark on her leg. It is a game-mod file, not the
              raw model, and model files are
              not hosted here. A fan-made Blender recreation also circulates
              (qiqi3d, DeviantArt, November 10, shared through Patreon) — that one
              is fan work, not the game model.
            </Claim>
            <Claim tag="Single leak">
              <strong>A PMX model set is circulating — unverified, likely fan-made.</strong>{" "}
              A GitHub repo (user Phoshco, posted November 10) hosts downloadable
              Anna model files: Anna.mmd.pmx (about 10 MB), plus FBX and PMX
              versions. Nothing ties them to the game or to any known leaker — no
              provenance, no announcement post — so until their origin is shown,
              they read as a fan-made recreation of the leaked design, not a rip.
              They are recorded here, not hosted: model files are not hosted here.
            </Claim>
            <Claim tag="Datamined">
              <strong>Her model is downloadable from the beta database.</strong>{" "}
              encore.moe — the database that mirrors the 4.0 beta client — offers a
              &ldquo;3D Model Download&rdquo; for Anna: a .zip of about 30 MB described
              as mesh, textures, materials, animations and props. The format inside
              the zip is not labelled on the page. It is recorded here, not hosted:
              model files are not hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>She may already be in the game.</strong> A Seele text graphic
              (November 9) says Anna — and Amethyst — appear in the Version 3.8 storyline,
              months before her own banner. No screenshots came with the claim, so for now it
              is one text post; players finishing the 3.8 story will settle it either way.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her Resonance Chain is out, S1 to S6.</strong> Nanako&rsquo;s beta
              cards (November 28) name them: Scarlet Verdict, New Moon Eclipsed, Full Moon
              Crowned, Beyond the Sun, Within the Shade, Flawed Justice, and May My Reverie
              Never End. The headline numbers: her fourth chain raises her ATK by 20%, and
              the chain works through her Bloodthirst stacks and her two Resonance Modes —
              Tune Rupture and Tune Concord. Beta text; names and numbers can change before
              launch.
            </Claim>
            <Claim tag="Datamined">
              <strong>Her signature weapon: &ldquo;Nightmare&rsquo;s Desire.&rdquo;</strong>{" "}
              The beta weapon card (Nanako, November 28) shows a 5-star Rectifier at Attack
              588 and 24.3% Crit Rate — a weapon-menu screenshot from the same morning read
              the Attack as 587, so one digit is unsettled. Its effect pays out Fusion DMG
              Bonus and a team damage buff when the wielder inflicts Tune Concord –
              Shifting or Tune Rupture – Shifting — Anna&rsquo;s two modes, which is what
              marks it as hers.
            </Claim>
            <Claim tag="Single leak">
              <strong>Beta gameplay is out — and an early kit summary with it.</strong>{" "}
              Gameplay videos of Anna in the beta landed on November 28 (Seele; @wuwaguy),
              with cleaner copies following the same afternoon (FS). An early kit summary
              from @wuwaguy reads her as a Fusion Rectifier sub-DPS built on Bloodthirst
              stacks, switching between her Tune Rupture and Tune Concord modes — matching
              the chain and weapon text above. Early reads of a test build: the shape looks
              likely, the numbers are soft.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her menu animations, in full.</strong> An FS video (November 28,
              1 minute 37) cycles Anna&rsquo;s three idle animations in the character menu,
              shows her Lv. 90 stats panel and a face close-up with her clawed gauntlet —
              and a red, hatless second form. Video only; nothing from it is hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>A first numbers comparison: Anna vs Lynae.</strong> A
              subject-to-change comparison (Mawla, November 28) lines Anna&rsquo;s beta
              numbers up against Lynae&rsquo;s. One poster&rsquo;s math on a test build —
              useful for shape, not for verdicts.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her accessory: a Crown.</strong> A Seele post (November 28) names the
              4.0 accessories — Anna&rsquo;s is a Crown. The post is a text graphic with no
              stats or effects; a corrected repost the same afternoon kept Anna&rsquo;s
              half unchanged.
            </Claim>
            <Claim tag="Single leak">
              <strong>The Crown is a paid accessory — and her second form wears it.</strong>{" "}
              Posts via SLL (@wuwaguy, November 28) picture the Crown itself and describe
              it as a paid item; a render via Solon the same night shows Anna&rsquo;s
              second form wearing it. Neither image is hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her second form&rsquo;s attacks turn on timing.</strong> A video via
              Sleepy (@WuWa_Verse1, November 28) shows Anna in her second form landing
              different attacks based on timing inputs. A 24-second clip; video only.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her Tune Break, on video.</strong> Footage via Sleepy (Reddit and
              @WuWa_Verse1, November 28) shows Anna performing her Tune Break — the
              mechanic her whole kit turns on. Video only.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her idle animations, on video.</strong> A video via Sleepy
              (@WuWa_Verse1, November 28) runs two minutes of Anna&rsquo;s idle
              animations in the beta. Video only.
            </Claim>
            <Claim tag="Single leak">
              <strong>More gameplay footage.</strong> A further clip via Sleepy (WuWa News
              aggregator, November 29) — 55 seconds, separate from the Seele and
              Fractured Shores gameplay above. Video only.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her full showcase.</strong> A full-showcase video (@wuwaguy,
              November 29) runs three and a half minutes of Anna in the beta — the
              longest single Anna video yet. Video only.
            </Claim>
            <Claim tag="Single leak">
              <strong>An environmental effect: the Sun, Moon and the Red Crescent.</strong>
              The FS post above was titled &ldquo;Anna Environmental Effect&rdquo; with
              its contents unread; a follow-up post (@wuwaguy, November 29) explains it —
              an effect that triggers when Augusta, Iuno and Anna all use their
              Liberations together.
            </Claim>
            <Claim tag="Single leak">
              <strong>A second one: Moon Goddess Team.</strong> A further post (@wuwaguy,
              November 29) names a second team environmental effect, &ldquo;Moon Goddess
              Team&rdquo; — Hiyuki, Iuno and Anna firing their Liberations together.
              Anna and Iuno sit in both trios, which suggests a whole family of these
              effects rather than a one-off.
            </Claim>
            <Claim tag="Single leak">
              <strong>A photo set.</strong> A 13-image gallery via Pero Waves (Reddit,
              November 29) collects Anna shots from the beta. Images only; not hosted
              here.
            </Claim>
            <Claim tag="Single leak">
              <strong>The pair, posed.</strong> An image via Pero (@wuwaguy, November 29)
              shows Anna and Lucielle in posed shots together. Image only; not hosted
              here.
            </Claim>
            <Claim tag="Single leak">
              <strong>An S6 title template for both chains.</strong> An image via Seele
              (Reddit, November 29) shows the Sequence 6 title template for Anna&rsquo;s
              and Lucielle&rsquo;s chains. The chains themselves are recorded from
              Nanako&rsquo;s cards; the template&rsquo;s details are unverified beyond
              its title. Image only; not hosted here.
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
        <Reveal>
          <div className="lk-claims">
            <Claim tag="Datamined">
              <strong>Her model is downloadable from the beta database.</strong>{" "}
              encore.moe — the database that mirrors the 4.0 beta client — offers a
              &ldquo;3D Model Download&rdquo; for Lucielle too: a .zip of about 30 MB
              described as mesh, textures, materials, animations and props. The format
              inside the zip is not labelled on the page. It is recorded here, not
              hosted: model files are not hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>A leaked bust portrait</strong> made the rounds from October 29
              (via StepLeaks): green eyes, twin braids, a red outfit, and a black
              choker. It was a bust shot only — the cat ears and cowboy styling from the written
              descriptions don&rsquo;t appear in it. Her official card has since shown the full
              design, ears included — the cowboy styling is at most a hint in the fur trim.
              The portrait itself was retired from this page once her design became official.
            </Claim>
            <Claim tag="Official">
              <strong>The name is settled: Lucielle.</strong> Kuro&rsquo;s November 17 drip
              post fixes the spelling — the leaks wrote her as Lucille, Luciel, and Luxier.
              Not to be confused with <strong>Lucilla</strong>, the Glacio Rectifier already
              in the game — a different character, and the most common mix-up in 4.0 threads.
            </Claim>
            <Claim tag="Official">
              <strong>A cat-eared Goldrunner from Buffalo Rock.</strong> Kuro&rsquo;s
              November 19 archive post says so in those words — the cat ears are official.
            </Claim>
            <Claim tag="Repeated leak">
              <strong>Cowboy styling, and an affectionate read</strong> — that part of the
              description has been consistent since Seele&rsquo;s original 4.x character
              list. The ears are official now; the cowboy styling is still the leak.
            </Claim>
            <Claim tag="Single leak">
              <strong>The Phase 2 slot</strong>, in the back half of 4.0.
            </Claim>
            <Claim tag="Single leak">
              <strong>Spectro Pistols Sub-DPS — healer, DMG amplifier, Tune Strain — the latest word.</strong>{" "}
              WuWa Timeline (@wuwaguy, November 19; the post still spells her Lucille, and
              writes the weapon as Pistol) tags her Spectro, Pistols, Sub-DPS, a healer
              and DMG amplifier on Tune Strain.
              Earlier, Seele and Fractured Shores (via WuWa Timeline, November 13, marked
              subject to change) had narrowed her to Electro or Spectro. Before that the
              posts tagged her Fusion, then Havoc, then Electro Flare, and Spectro with
              Pistols as a sub-DPS. Latest word wins for now; the trail stays a leak until
              the beta lands.
            </Claim>
            <Claim tag="Speculation">
              <strong>A Hsin + Suoming team link</strong> — if she is an off-field sub-DPS, she
              would tighten that rotation rather than replace anyone in it.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her grandfather may be in the trailer — as a boss.</strong> A
              November 18 post (Seele, via @WutheringNews) claims the old man glimpsed in
              the 4.0 trailer is Lucielle&rsquo;s grandfather, and that he appears as a
              boss. Nothing backs either part yet beyond the trailer still itself — no
              render, no second source.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her Resonance Chain is out, S1 to S6.</strong> Nanako&rsquo;s beta
              cards (November 28) name them: Quick-Draw Duel, Mind and Heart, A Watch at
              Storm&rsquo;s End, Beyond the Sunset, Unspoken Understanding, and What I
              Believe In. The headline: her sixth chain raises her Resonance
              Liberation&rsquo;s damage multiplier by 40% and scales its Crit DMG with her
              Energy Regen — and her third chain has her lose HP in bursts, the cost her
              healing kit runs on. Beta text; subject to change.
            </Claim>
            <Claim tag="Datamined">
              <strong>Her signature weapon: &ldquo;Meow.&rdquo;</strong> The beta weapon
              card (Nanako, November 28) shows 5-star Pistols at Attack 413 and 77.04%
              Energy Regen — the same stat line as Lily&rsquo;s Lullaby. Its effect rewards
              exactly her kit: it raises Max HP, refunds Concerto Energy off her
              Liberation, and stacks &ldquo;Final Blaze&rdquo; whenever she consumes her
              own HP, paying out a team ATK buff at three stacks.
            </Claim>
            <Claim tag="Single leak">
              <strong>Beta gameplay is out — and an early kit summary with it.</strong>{" "}
              Lucielle gameplay videos landed on November 28 (Seele; @wuwaguy), with
              cleaner copies following (FS — the poster notes that copy is partly
              glitched). @wuwaguy&rsquo;s early kit summary reads her as the Spectro
              Pistols healer her role tags promised, healing off her own HP through her
              Heartforge mechanic. Early reads of a test build.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her menu animations, in a longer solo cut.</strong> An FS video
              (November 28, 2 minutes 16) shows Lucielle&rsquo;s menu animations on their
              own — a fuller cut than the paired Anna-and-Lucielle video from the same
              morning. Video only; nothing hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>She rides her dragon in the open world.</strong> An FS post
              (November 28) shows Lucielle riding the dragon outside combat — which would
              make it a real exploration mount, not just a skill animation. That cuts
              against the November 20 vehicles claim in File 03, which had her dragon
              working like Augusta&rsquo;s griffon; the two posts disagree, and the beta
              will settle it.
            </Claim>
            <Claim tag="Datamined">
              <strong>The dragon is enormous.</strong> A GameData Leak render (November 28)
              sets the dragon&rsquo;s head beside a character for scale — the head alone
              dwarfs her. A render from the beta files, not a downloadable model; nothing
              is hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her stickers are in the beta files.</strong> A set of Lucielle chibi
              stickers circulated on November 28 (Hiragara, via the news channel) — the
              kind the game uses for its photo and chat features. Images only; none are
              hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>Lucielle, with her dog.</strong> A Seele image (November 28) shows
              Lucielle with a small dog — and her own kit text names him: her third
              Resonance Chain speaks of restoring &ldquo;Moby Jr.&rsquo;s Watch,&rdquo; so
              the dog is Moby Jr. The image circulates with the leak posts; it is not
              hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>She carries two Vigors in Endstate Matrix.</strong> An FS post
              (November 28, via @WuWa_Verse1) says Lucielle has 2 Matrix Vigors — the same
              double-Vigor treatment supports and healers get in the live game, which fits
              her kit. One post; the Matrix season itself is detailed in File 03.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her accessory: an eyepatch.</strong> The same Seele accessories post
              (November 28) names Lucielle&rsquo;s accessory as an eyepatch — the first
              version&rsquo;s image was wrong, and a corrected repost the same afternoon
              is the one this rests on. Readers take it for a sleeping mask; the post
              itself just names it. No stats or effects came with it.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her accessory, pictured at last.</strong> A preview via Solon Leaks
              (Reddit and @WuWa_Verse1, November 28) shows Lucielle&rsquo;s accessory up
              close — the item the Seele post named an eyepatch. No price or effect
              details came with it; the image is not hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her idle animations, on video.</strong> A video via Sleepy
              (@WuWa_Verse1, November 28) runs just over a minute of Lucielle&rsquo;s
              idle animations in the beta. Video only.
            </Claim>
            <Claim tag="Single leak">
              <strong>More gameplay footage.</strong> A further clip via Sleepy (WuWa News
              aggregator, November 29) — 50 seconds, separate from the gameplay above.
              Video only.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her full showcase.</strong> A full-showcase video (@wuwaguy,
              November 29) runs just under two minutes of Lucielle in the beta. Video
              only.
            </Claim>
            <Claim tag="Single leak">
              <strong>An exploration mechanism, shown not described.</strong> An
              18-second video (@wuwaguy, November 29) shows Lucielle using an
              exploration mechanic of her own. The clip carries no text description, so
              what it does goes unrecorded here until it is described somewhere.
            </Claim>
            <Claim tag="Single leak">
              <strong>A numbers comparison: Lucielle vs Mornye.</strong> A
              subject-to-change comparison (Mawla, via @wuwaguy, November 29) lines
              Lucielle&rsquo;s beta numbers up against Mornye&rsquo;s. Mornye&rsquo;s
              name is itself still leak-grade — she is not in the beta data — so the
              chart is shape, not verdicts.
            </Claim>
            <Claim tag="Single leak">
              <strong>Her gameplay, fixed cut.</strong> A corrected gameplay video via
              FS (@WuWa_Verse1, November 29) — a fixed version of her earlier footage.
              Video only.
            </Claim>
            <Claim tag="Single leak">
              <strong>Photo collections.</strong> Photo sets via Pero Waves (aggregator
              and @WuWa_Verse1, November 29) gather Lucielle shots from the beta across
              two volumes — the match to Anna&rsquo;s photo set in File 01. Images
              only; not hosted here.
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
              technology-worshipping nation — home of Calcharo, Mortefi, Lynae, Verina, Aalto,
              Encore, and Mornye — with an aristocracy on top and the Lawless Zone, where
              Calcharo built the Ghost Hounds, at the bottom. Its Sentinel, Prometheus, is named
              in existing lore dialogue.
            </Claim>
            <Claim tag="Repeated leak">
              <strong>4.0 opens the region.</strong> The map leaks describe dense urban districts,
              heavy industry, and elevated transit, with rougher ground outside the city — and,
              like Jinzhou and Ragunna before it, only the first slice of the nation at launch.
            </Claim>
            <Claim tag="Datamined">
              <strong>A flying vehicle sits in the game files</strong>, labelled as Anna&rsquo;s
              flying car. Whether it becomes a summonable exploration tool, a story vehicle, or
              a transit network is unknown — every region so far has shipped its own way of
              getting around.
            </Claim>
            <Claim tag="Single leak">
              <strong>Vehicles get their own introductions.</strong> A November 20 post
              (@Wutheringnewss, relaying an unnamed CN source) says 4.0&rsquo;s vehicles arrive
              with introductory videos — an Iron Man-like type and an enhanced AI mecha type
              among them — and that Lucielle&rsquo;s dragon works like Augusta&rsquo;s griffon,
              with her own vehicle appearing only in her skill and idle animations. One relayed
              screenshot; nothing behind it yet.
            </Claim>
            <Claim tag="Single leak">
              <strong>A reworked Tune Break.</strong> Leaks describe a revision of the Version
              3.0 system — likely a third branch beside Tune Rupture and Tune Strain — with Anna
              introducing it and Lucielle extending it. Whether existing Resonators get access
              matters more than the details, and nobody knows yet.
            </Claim>
            <Claim tag="Speculation">
              <strong>&ldquo;Constant Tune&rdquo; and true damage.</strong> WuWa Timeline
              (November 20) claims a Constant Tune response can trigger percentage-based true
              damage — from a character&rsquo;s execution, or from Lucielle&rsquo;s Outro — that
              ignores resistance, DMG bonus, and DMG reduction for a duration. The poster flags
              the post SUS himself and tells readers to take it with a grain of salt; no second
              source carries it.
            </Claim>
            <Claim tag="Single leak">
              <strong>A second Tune effect: &ldquo;Constant Harmony.&rdquo;</strong> A Team
              Gemberry post relayed on Reddit (November 20, from a thread titled
              &ldquo;Bloodhorn: Path to Power&rdquo;) describes applying a Constant Harmony
              buff to an enemy: the next character to enter the field after a casting skill
              gains attack power — and switching to another unit ends the effect early, which
              readers are calling an anti-quickswap mechanic. One source chain, beta text
              only; treat the wording as unsettled until the beta opens. A follow-up
              Gemberry post (November 22) frames the effect as the bonus of a 4.0 Echo
              set named &ldquo;Path of Bloodthorn&rsquo;s Ambition&rdquo; — and
              &ldquo;Bloodthorn&rdquo; may be a fresh translation of the
              &ldquo;Bloodhorn&rdquo; in the thread title above, so the set&rsquo;s
              name is as unsettled as its wording.
            </Claim>
            <Claim tag="Single leak">
              <strong>A paired effect: healing that costs the healer HP.</strong> The
              same Gemberry &ldquo;New Effects&rdquo; post (relayed by WuWa Universe,
              November 21) describes a second effect alongside Constant Harmony: a
              character who provides healing and consumes their own HP over a period
              raises all-attribute DMG for the entire team. The post names no
              character — the healing points readers at Lucielle, but that is
              inference, not the post&rsquo;s claim. Unofficial translation, one
              source chain. The November 22 follow-up names its Echo set:
              &ldquo;Oath of Tomorrow&rdquo; — and Seele&rsquo;s November 28 beta
              overview gives the fuller name, &ldquo;Oath of Tomorrow&rsquo;s
              Promise.&rdquo;
            </Claim>
            <Claim tag="Single leak">
              <strong>A named 4-cost Echo: &ldquo;Lost Beast.&rdquo;</strong> A Team
              Gemberry screenshot relayed on Reddit (November 22, thread flaired
              Reliable) names a new 4-cost Havoc Echo for the 4.0 beta. Its skill
              summons a Lost Beast that deals Havoc damage, and worn in the main
              Echo slot it raises the wearer&rsquo;s Havoc DMG and Echo Skill DMG.
              No numbers, no set name, no character named — marked subject to
              change, and the wording is an unofficial translation.
            </Claim>
            <Claim tag="Single leak">
              <strong>A second named 4-cost Echo: &ldquo;Polemos.&rdquo;</strong> A
              second Team Gemberry screenshot relayed on Reddit (November 23,
              thread flaired Reliable) names a 4-cost Fusion Echo for the 4.0
              beta. Its skill summons Polemos to deal Fusion damage, and it
              raises the ATK of the next Resonator to enter the field through
              an Intro Skill. The post&rsquo;s art shows a large silver-blue
              mechanical Echo with twin cannons; the poster guesses it belongs
              to Anna, but that is inference, not the claim. No numbers or set
              name — marked subject to change, unofficial translation.
            </Claim>
            <Claim tag="Single leak">
              <strong>A co-op event, claimed with no details.</strong> An X post
              (November 23, @Apexeaglehsr, citing a source called J4F) claims
              Version 4.0 adds a co-op event, attached to a short video showing
              the Strider Mechsuit. No event name, rules, or rewards came with
              it, and the video&rsquo;s contents could not be verified — one
              post, nothing behind it yet.
            </Claim>
            <Claim tag="Single leak">
              <strong>A new Matrix mechanic: &ldquo;Special Circuit.&rdquo;</strong> A
              Team Gemberry screenshot relayed on Reddit (November 24, thread
              flaired Reliable) describes a Version 4.0 addition to Endstate
              Matrix: spend the stamina of three limited five-star characters
              to gain one &ldquo;Computing Support&rdquo; stack — at most two stacks
              per season — which raises the final damage enemies take. No
              numbers came with it; marked subject to change, and the wording
              is an unofficial translation.
            </Claim>
            <Claim tag="Single leak">
              <strong>The Mech-Suite can be upgraded — and skinned.</strong> A
              Tieba rumor relayed on X (November 27, @wuwaguy) claims the 4.X
              Mech-Suite works only in certain areas, and that it upgrades
              like the Motorbike: upgrades change how it looks and unlock new
              abilities, and skins are planned for it. The Strider Mechsuit
              itself is official from the November 20 gameplay reveal — the
              upgrade and skin system is not. The poster flags it himself:
              take with a grain of salt, all subject to change.
            </Claim>
            <Claim tag="Repeated leak">
              <strong>The 4.0 beta is live.</strong> WuWa Universe announced
              &ldquo;BETA 4.0 IS OUT&rdquo; on X (November 28), and Seele&rsquo;s
              test-server content started landing the same morning — the new
              names now circulating come from that beta. Everything in it is
              a test build: names, numbers and content can all change before
              the December 22 launch.
            </Claim>
            <Claim tag="Single leak">
              <strong>One rerun name: Qingxiao</strong>, the Aero Sword main DPS from Version 3.6,
              tipped for a Phase 1 rerun — which would be her first.
            </Claim>
            <Claim tag="Speculation">
              <strong>A second Starpath Reverbs selector.</strong> The 3.5 selector let players
              pick an older five-star outright; a 2.X pool for 4.0 is community reasoning, not a
              leak. New Echoes and Sonata Effects are likewise expected by pattern — every region
              has brought them — and the first claimed specifics are the two named
              sets in the claims above, still leak-grade.
            </Claim>
            <Claim tag="Single leak">
              <strong>The map&rsquo;s place names are out.</strong> Seele&rsquo;s post
              (translated from Chinese) names them by zone. Former Federation Territory:
              Abandoned Plains, Iron Whale&rsquo;s Fall, and 21GUNS. The Lawless Zone&rsquo;s
              surface: Sacramento Underground Settlement, the Underground Central Commercial
              District, the &ldquo;Drunken Hound&rdquo; tavern, the &ldquo;Ghost Hound&rdquo;
              Mercenary Group headquarters, and the Underground Sewers. The Fallen Old Federation
              City: Dream Road Entrance and Dreamcatcher Settlement.
            </Claim>
            <Claim tag="Single leak">
              <strong>Roughly 3.0-sized.</strong> The same source puts the 4.0 map at about the
              size of Version 3.0&rsquo;s map — a full region, not a small starter area. No map
              graphic has leaked with the names; the posts are text only.
            </Claim>
            <Claim tag="Single leak">
              <strong>Even the login music has leaked.</strong> A clip of the 4.0 login
              soundtrack is circulating (Brantleaks, November 10). Listeners describe an open,
              windswept feel with sirens under it — a fit for the Federated Cities. No track
              name or composer yet, and the description is second-hand, from the post&rsquo;s
              comments.
            </Claim>
            <Claim tag="Single leak">
              <strong>A &ldquo;Dark Tide&rdquo; encounter mode — version unknown.</strong> One
              post (Gamedataleaks, November 11) claims a future version adds random overworld
              encounter points that trigger boss events — Hyvatia, Sigillum, Hecate, and
              others. The post is flaired &ldquo;Questionable,&rdquo; names no version, and
              nothing backs it up yet; the 4.x link is commenters guessing.
            </Claim>
            <Claim tag="Official">
              <strong>Old Eden, and the title Mistress of Old Eden.</strong> Kuro&rsquo;s
              November 18 archive post names her that — &ldquo;Mistress of Old Eden. A figure
              of grey who walks between black and white.&rdquo; The name is on the official
              record. The post does not describe the place.
            </Claim>
            <Claim tag="Single leak">
              <strong>The sunken city under her — still one leak.</strong> Seele&rsquo;s
              November 13 post describes a drowned entertainment city tied to Anna: abandoned
              after the Old Federal Civil War, then rebuilt by three oligarchs on
              &ldquo;Blood of the Age&rdquo; technology, and now run outside the law — illegal
              tech, smuggling, underground auctions, human experimentation. The post names
              eleven spots, from the Paradise Main Stage and the Faust Auction House to
              &ldquo;Anna&rsquo;s Room&rdquo; — which would make her &ldquo;Underwater
              Queen&rdquo; title literal. The name and the title are official now; the city
              layout, the oligarchs, and &ldquo;Blood of the Age&rdquo; are this one source.
            </Claim>
            <Claim tag="Speculation">
              <strong>A November 18 drip date is floating around.</strong> One X user with
              no track record (@kyryllmitya, November 12) claims Kuro drops an official 4.x
              character reveal on November 18. Nothing backed it — no characters named, nothing
              shown. Settled a day early: the full reveal landed on November 17.
            </Claim>
            <Claim tag="Single leak">
              <strong>Anna&rsquo;s drip is tipped for this week.</strong> WuWa Timeline
              (@wuwaguy, November 15) says Anna&rsquo;s official drip marketing lands
              this week — a different guess from the November 18 date above, from a
              tracker with a record rather than a no-name account. The same post
              repeats her known Fusion / Broadblade / scythe claims; only the timing
              was new. Settled: her drip posted on November 17, inside his window.
            </Claim>
            <Claim tag="Speculation">
              <strong>A November 16 drip date is the newest guess.</strong> One X
              account (@LordArbiterWW, November 15) says 4.x drip marketing lands
              tomorrow, November 16 — no source, no image, and the leak
              megathread&rsquo;s own estimate points later, at November 20/21. It is
              the third different drip date in circulation. Settled: nothing landed on
              November 16 — the reveal came on November 17.
            </Claim>
            <Claim tag="Speculation">
              <strong>A bigger reveal is claimed for November 18/19.</strong> One X
              reply (Assa byL, November 16) says Version 4.0 reveals five characters
              plus a New Federation trailer on November 18 or 19. No names, no
              images, nothing behind it — the date overlaps the November 18 guess
              above; the five-character count and the trailer were the new parts. Settled, and
              bigger than claimed: the reveal landed on November 17 with a trailer and
              seven characters, not five.
            </Claim>
            <Claim tag="Speculation">
              <strong>The beta is tipped for November 23.</strong> Legion
              (@LegionGachaYT, November 16) lays out a pattern-based prediction: the
              4.x drip lands November 17–19, the closed beta opens November 23, and
              the reveal could cover five to six New Federation characters plus a
              region trailer. It is calendar math from Kuro&rsquo;s past cycles, not
              a source inside — the drip window matches the guesses above; the dated
              beta start was the new part — and his drip window (November 17–19) hit on
              its first day, trailer included. The November 23 beta date itself is still
              open.
            </Claim>
            <Claim tag="Single leak">
              <strong>Beta recruitment is claimed to be open.</strong> A screenshot
              posted by Riju (@Riju1T_T, November 17) shows a notice saying 4.0 beta
              invitations go out by in-game mail, with recruitment running November
              17–20, closing 18:00 (UTC+8). Nobody else has repeated it and the beta
              databases still show only 3.8, so this is uncorroborated — but if it
              is real, a beta start in the November 23 window above follows.
            </Claim>
            <Claim tag="Single leak">
              <strong>The 4.0 beta client is already in testers&rsquo; hands.</strong> A
              Seele installer screenshot (November 19) shows the game updating
              3.8.1 to 4.0.0: the full pack downloads at 56.51 GiB and needs
              67.81 GB of space — the aggregator post travelling with it says
              68.81 GiB, and the screenshot&rsquo;s own figure is the one printed
              here. The sizes exclude video files, hotfix patches and voice
              packs. For scale, the 3.0 pack was about 93 GB. If the screenshot
              is real, the recruitment claim above has a client behind it — the
              beta databases still show only 3.8, so this stays a single leak.
            </Claim>
            <Claim tag="Speculation">
              <strong>One post names their elements — against the stronger claims.</strong>{" "}
              Jimmy Patel (@jpatel02, November 19) says Anna is Glacio with a
              Broadblade in Phase 1 and Lucielle is Fusion with Pistols in
              Phase 2, both five-star. The post names no leaker (marked only
              &ldquo;Via STC&rdquo;), and both elements fight this page&rsquo;s stronger
              lines: every tracker puts Anna on Fusion, and Lucielle&rsquo;s element
              has narrowed to Electro or Spectro. The Broadblade and the phase
              order match what is already claimed — the elements are the new
              part, and they grade as speculation.
            </Claim>
            <Claim tag="Speculation">
              <strong>One post names their kits — unsourced, and partly against the stronger claims.</strong>{" "}
              Norick DeNilou (@Norick_DeNilou, November 19) claims both kits
              outright: Anna as a five-star Fusion Rectifier, a sub-DPS /
              support whose mechanic is named Tune Break Rupture and Tune
              Break Tension; Lucielle as a five-star Spectro Pistols support
              who heals and raises team damage through Rupture. It also names
              two test teams: Aemeath, Anna and Mornye, and Aemeath, Anna and
              Lucielle. The post cites no source and the account is a
              commentary account, not a tracker — treat it as unsourced. Anna
              as a Rectifier fights the Broadblade-and-scythe claim in File
              01, which has the stronger trail; Lucielle as Spectro fits
              inside her narrowed Electro-or-Spectro line in File 02.
            </Claim>
            <Claim tag="Single leak">
              <strong>A Mosasaurus boss is claimed for 4.X.</strong> A Seele item
              reshared on November 17 (@WutheringNews, @Wutheringnewss,
              @Gameverse_Leaks) names a coming boss as a Mosasaurus, also called
              Canglong. The images travelling with it are Jurassic World film
              stills, not game art — there is no model, no screenshot, no kit
              detail and no date, just the name and the creature type.
            </Claim>
            <Claim tag="Single leak">
              <strong>Two of the returning three are tipped for 4.1 skins.</strong>{" "}
              Yangyang: Xuanling and Suisui — both back on banners December 3 — are claimed
              to get skins in Version 4.1, themed Valentine / casual outfits. The
              &ldquo;skins next&rdquo; claim itself came from Seele (October 19); the 4.1
              timing and the theme rest on one newer post (DNIA, November 13), so the new
              parts grade as a single leak.
            </Claim>
            <Claim tag="Single leak">
              <strong>Seele&rsquo;s beta overview names the version&rsquo;s new
              content.</strong> Posted the morning the beta opened (November 28, flaired
              Reliable): relics named Shadaris, Sunken Ship Saint and Lost Ship Shark;
              events called &ldquo;Pioneer Server Test Event&rdquo; and &ldquo;Block
              Battle: Fate&rsquo;s Gambit&rdquo;; a hologram, &ldquo;Thousand Puppets,
              Towering Heights&rdquo;; a Matrix season update; and two Phantom Echoes,
              &ldquo;Lamenting Lady&rdquo; and &ldquo;Lost Machine,&rdquo; with Endstate
              Matrix reaching Season 3. One overview post — the claims below fill in the
              pieces one by one.
            </Claim>
            <Claim tag="Datamined">
              <strong>The 4.0 loading screen — in four versions.</strong> The beta&rsquo;s
              loading/login screen leaked on November 28 (Seele), and by the evening four
              versions of the same scene were circulating (FS, via @WuWa_Verse1): night,
              dawn, bright day and dusk — so the screen appears to follow the time of day.
              Images only; none are hosted here.
            </Claim>
            <Claim tag="Repeated leak">
              <strong>The 4.0 banners, per Nanoka.</strong> Phase 1: Anna, with Aemeath and
              Mornye rerunning. Phase 2: Lucielle, with Qingxiao and Denia rerunning. The
              four-stars: Chixia, Mortefi and Lumi in Phase 1; Aalto, Yangyang and Buling
              in Phase 2. One part is disputed in plain sight: an early version of the post
              also slotted the Cyberpunk pair Lucy and Rebecca into Phase 1; a later
              version dropped them, and GameData Leaks (November 28) says the pair are
              &ldquo;new roles, not collab roles return&rdquo; — a line readers argue over,
              since the wording can also be read as new characters rather than returning
              ones. Kuro has announced none of this; the banner order stays leak-grade
              until it does.
            </Claim>
            <Claim tag="Datamined">
              <strong>The Matrix season update, in detail.</strong> Seele&rsquo;s beta post
              (November 28) names an &ldquo;Amplification Circuit,&rdquo; three more
              Resonators added to the mode, a fatigue reset, a target score of 18,000
              points, and five waves after round 2. Datamined from the test build — the
              live mode&rsquo;s next season, not the current one.
            </Claim>
            <Claim tag="Datamined">
              <strong>The full Matrix buffs list.</strong> Encore.moe&rsquo;s beta data
              (relayed November 28) prints the season&rsquo;s buffs in four groups.
              General: enemies take 20% more total damage, and 20% more Resonance Skill
              damage. Negative Status: a target carrying one takes 25% more total damage
              for 30 seconds, and enemies take 80% more Fusion Burst damage. Basic DMG:
              gaining a shield pays 25% more total damage for 2 seconds, Echo Skill damage
              rises 65%, and a Unison Response pays 25% more for 30 seconds. Tune Break:
              each Shifting state — Tunability, Tune Concord, and Tune Rupture with Hack —
              pays the team or the Resonator 20–30% more total damage for 30 seconds.
            </Claim>
            <Claim tag="Single leak">
              <strong>The two new Echo sets, in full.</strong> Nanako&rsquo;s cards
              (November 28) print both sets under short titles. &ldquo;Thorns of
              Ambition&rdquo; — the set this page already carries as Path of
              Bloodthorn&rsquo;s Ambition: 2-piece Fusion DMG +10%; the 5-piece ties
              inflicting Tune Concord – Shifting to an ATK buff for the Resonator who
              enters after an Outro Skill. &ldquo;Vow for Tomorrow&rdquo; — carried above
              as Oath of Tomorrow&rsquo;s Promise: 2-piece Healing +10%; the 5-piece
              builds &ldquo;Dusk&rdquo; by healing and &ldquo;Dawn&rdquo; by spending the
              healer&rsquo;s own HP, and holding both pays the whole team an All-Attribute
              DMG Bonus that scales with the healer&rsquo;s Energy Regen, up to 25% for 30
              seconds. Relayed translation — the exact wording is unsettled, and the short
              titles may not be the final names.
            </Claim>
            <Claim tag="Datamined">
              <strong>A 4-star signature for Calcharo: &ldquo;Old Fang.&rdquo;</strong> The
              beta weapon card (Nanako, November 28) shows a 4-star Broadblade at Attack
              463 and 12.15% Crit Rate, granting Resonance Liberation DMG Bonus — and, when
              Calcharo wields it, +100% Crit DMG while he is in the Lawless Zone, his home
              turf. A bespoke weapon for a launch character is a first for the game if it
              holds.
            </Claim>
            <Claim tag="Datamined">
              <strong>Both full kits are readable.</strong> Nanoka&rsquo;s database
              published the complete 4.0.0 beta kits for Anna and Lucielle on November 28 —
              every skill, Forte and chain node. The chain names and weapon cards in Files
              01 and 02 come straight from that data. It is a test build: Kuro can and
              does retune kits between beta and launch.
            </Claim>
            <Claim tag="Datamined">
              <strong>The beta art is out — arts, icons and a render batch.</strong>{" "}
              November 28 brought Anna and Lucielle&rsquo;s beta character art and icons
              (Seele; Team Gemberry78), Forte bars and skill icons for both — the
              Mechsuit&rsquo;s icons included (Hiragara) — two Sonata set icons (FS), and a
              large batch of beta renders through the news channel. Under this page&rsquo;s
              standing rule, none of the leaked character images are hosted here; the
              written record is what stays.
            </Claim>
            <Claim tag="Datamined">
              <strong>New boss models — and a size comparison.</strong> Two new boss models
              surfaced from the beta on November 28 (FS), and a GameData render lines the
              beta&rsquo;s bosses up by size. Renders only; nothing is hosted here. A
              further boss post (WuWa Land, same day) is title-only so far — no model, no
              name this page can print with confidence.
            </Claim>
            <Claim tag="Single leak">
              <strong>The Mecha&rsquo;s module list.</strong> An FS post (November 28,
              flaired Reliable) names five modules for the Mech-Suite: Heavy Strike
              Enhancement, Pursuit, Bombardment, Rapid-Drive and Block Enhancement. Names
              only — what each module does is not in the post. It sits beside the
              upgrade-and-skins claim above: modules are how those upgrades are likely
              spent.
            </Claim>
            <Claim tag="Single leak">
              <strong>The new Tune mechanic has a name: Tune Concord.</strong>{" "}
              Seele&rsquo;s post (November 28, flaired Reliable) explains it: some
              characters apply &ldquo;Tune Concord – Shifting&rdquo;; a Tune Break hit
              removes it and applies &ldquo;Tune Concord – Interference&rdquo; instead, up
              to 5 stacks for 30 seconds, and matching characters deal special effects to
              targets carrying it. An FS follow-up the same afternoon adds that a Resonator
              in Tune Concord mode answers Interference with damage over time that ignores
              the target&rsquo;s DEF. This is the third Tune branch the reworked-Tune-Break
              claim above pointed at — Anna and Lucielle both run on it, per their weapon
              and chain text.
            </Claim>
            <Claim tag="Datamined">
              <strong>A shark elite, and its Echo.</strong> A Hiragara render (November 28,
              via @wuwaguy) shows a shark-like elite enemy and its Echo form — the same
              shark the beta overview&rsquo;s relic names (&ldquo;Lost Ship Shark&rdquo;)
              point at. Render only; not hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>A small QoL change: tutorial stages can be switched.</strong> A Seele
              post (November 28) says the beta lets players switch tutorial stages — a
              minor settings addition, shown in one post.
            </Claim>
            <Claim tag="Single leak">
              <strong>Weather switches.</strong> An FS post (November 28, via @WuWa_Verse1)
              shows the beta&rsquo;s weather set to sun, rain and storm on demand — whether
              that is a player setting, a photo-mode tool or a debug leftover, the post
              does not say.
            </Claim>
            <Claim tag="Single leak">
              <strong>Rebecca also carries an extra Matrix Vigor.</strong> A Seele post
              (November 28) gives the Cyberpunk character Rebecca a bonus Vigor in Endstate
              Matrix, like Lucielle&rsquo;s two in File 02. One post, no detail beyond the
              count.
            </Claim>
            <Claim tag="Single leak">
              <strong>A Matrix rewards bar that raised eyebrows.</strong> A screenshot post
              (November 28) shows an Endstate Matrix rewards bar readers are calling
              suspect — the post itself offers no explanation, and nothing else carries
              it. Recorded as-is; it may be a bug in the test build rather than a feature.
            </Claim>
            <Claim tag="Single leak">
              <strong>More Matrix details, in a second Seele post.</strong> A follow-up post
              (November 28) adds further Endstate Matrix season details beyond the update
              claim above — one source, and partly overlapping it, so the specifics stay
              with the post until a second source repeats them.
            </Claim>
            <Claim tag="Single leak">
              <strong>The Story Journal gets an update.</strong> A Seele post (November 28)
              shows the journal feature revised in the beta — what changed in it is visible
              only in the post&rsquo;s screenshots.
            </Claim>
            <Claim tag="Single leak">
              <strong>A new Hologram fight.</strong> A Seele post (November 28) shows a new
              Tactical Hologram boss in the beta. It may be the &ldquo;Thousand Puppets,
              Towering Heights&rdquo; named in the overview above — the posts do not
              confirm they are the same fight.
            </Claim>
            <Claim tag="Single leak">
              <strong>&ldquo;Character Encounters,&rdquo; explained.</strong> A Seele post
              (November 28) walks through a beta feature called Character Encounters — from
              the post, a way of meeting the new cast in the world. The explanation is one
              post&rsquo;s screenshots; the feature&rsquo;s final shape is unconfirmed.
            </Claim>
            <Claim tag="Single leak">
              <strong>A new map location, shown.</strong> A Seele post (November 28) shows a
              location from the New Federation map that the place-name list above did not
              cover. Image post; the image is not hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>More of the Federation map — and a size update.</strong> Further Seele
              material (November 28) shows more of the 4.0 map than the first posts did.
              It updates the &ldquo;roughly 3.0-sized&rdquo; claim above: the region reads
              bigger in the fuller material than the first estimate suggested. No
              measurements come with it — the claim stays a read, not a number.
            </Claim>
            <Claim tag="Single leak">
              <strong>The map, in motion.</strong> A demonstration video (FS, via @wuwaguy,
              November 28) tours the beta&rsquo;s new region — the first moving look at the
              Federation&rsquo;s streets. Video only; not hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>The new region has its own climate.</strong> A Seele post (November
              28) describes the Federation&rsquo;s weather and atmosphere as its own
              system, distinct from Jinzhou&rsquo;s and Ragunna&rsquo;s. One post; the
              weather-switch claim above may be the same system seen from the settings
              side.
            </Claim>
            <Claim tag="Single leak">
              <strong>A new glider.</strong> A Hiragara post (November 28, flaired Reliable)
              is titled simply &ldquo;4.0 New Glider.&rdquo; Only the title is verified —
              the image has not been opened yet, so the design goes unrecorded here until
              it can be seen.
            </Claim>
            <Claim tag="Single leak">
              <strong>The Journey Log gets a new face.</strong> A post to X (November 28)
              shows the Journey Log screen redesigned in the beta. One post, screenshot
              only.
            </Claim>
            <Claim tag="Single leak">
              <strong>A Wastes token built for Tune Concord.</strong> A Seele post
              (Reddit, November 28) shows a Whimpering Wastes token — &ldquo;Tune
              Concord: Shifting&rdquo; — for the Sea Ruins of the Dirge stage: +30% final
              damage and +30% to the team for 15 seconds, up to 2 uses. The first Wastes
              token aimed squarely at Anna&rsquo;s mechanic.
            </Claim>
            <Claim tag="Single leak">
              <strong>Anna and Lucielle, in a real team rotation.</strong> A showcase post
              (u/Pigeonfps, Reddit, November 29) runs a &ldquo;V1 standard rotation&rdquo;
              of Aemeath, Anna and Lucielle together — the first footage of the pair in
              an actual rotation rather than solo clips. Video only.
            </Claim>
            <Claim tag="Single leak">
              <strong>New Echoes, pictured.</strong> Images via Seele (WuWa News
              aggregator, November 29) show a grid of new Echoes and large Echo enemies;
              a Reddit reshare of the same image calls them &ldquo;New Enemies.&rdquo;
              Images only; not hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>The new Hologram, in gameplay.</strong> A gameplay video via Seele
              (aggregator, November 29) runs four and a half minutes of the new Hologram
              boss recorded above, in motion. The video itself was not played for this
              record — this rests on the post&rsquo;s title and length.
            </Claim>
            <Claim tag="Single leak">
              <strong>The leisure event&rsquo;s screen.</strong> Screenshots via Seele
              (Reddit, November 29) show the interface for &ldquo;Block Battle:
              Fate&rsquo;s Gambit&rdquo; — the event named in the beta overview above —
              with its rewards and a 0/30 progress counter. Images only; not hosted
              here.
            </Claim>
            <Claim tag="Single leak">
              <strong>The team menu, pictured.</strong> Six images via Reversed Room
              (aggregator, November 29) show the beta&rsquo;s character and team-menu
              screens for Anna and Lucielle — stills, distinct from the menu-animation
              videos in Files 01 and 02. Images only; not hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>One set that stays unidentified.</strong> A further Seele
              screenshot set (aggregator, November 29, ten images) circulated without a
              legible caption. It could not be matched to the items above or told apart
              from them, so it is recorded here as unidentified rather than guessed at.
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
              <strong>The bosses, in-game.</strong> Posts via Seele and Hiragara
              (aggregator and Reddit, November 29) show the 4.0 bosses inside the game,
              beyond the model shots recorded above. Images only; not hosted here.
            </Claim>
            <Claim tag="Single leak">
              <strong>The Mosasaurus, fighting.</strong> A moveset showcase via Sleepy
              (aggregator, November 29) runs just under three minutes of the shark-like
              boss in combat. Video only.
            </Claim>
            <Claim tag="Single leak">
              <strong>A boss intro animation.</strong> A video via Sleep (Reddit,
              November 29) shows a new boss&rsquo;s intro animation. The title
              doesn&rsquo;t say which boss, so that goes unrecorded here.
            </Claim>
            <Claim tag="Single leak">
              <strong>One more Matrix buff.</strong> A post via Seele (Reddit, November
              29) adds a buff the full list above doesn&rsquo;t carry: +45% end damage,
              usable only in Singularity Expansion.
            </Claim>
            <Claim tag="Single leak">
              <strong>The mech&rsquo;s passives, described.</strong> A post via Seele
              (Reddit, November 29) gives the passive descriptions for the Strider mech —
              the first written detail on what its passives do, beyond the module names
              recorded above.
            </Claim>
            <Claim tag="Single leak">
              <strong>The whole map.</strong> An image via Seele (Reddit, November 29)
              shows the 4.0 global map — the first full-map view, beyond the place names
              and single areas recorded so far. Image only; not hosted here.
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
                humanoid weapon, most often placed in Version 4.1 Phase 1. One leak graphic tags
                her Glacio. The same Seele graphic behind Anna&rsquo;s file also names her in
                the 3.8 story (single leak — see File 01). A November 15 post guesses she
                will be blue-themed (speculation — it reuses 3.8 flashback stills and shows
                nothing new). A November 16 post also guesses she and Shorekeeper get
                VFX skins in the later half of 4.x (speculation — the poster calls it
                cope themselves; the fan illustration travelling with the post is
                shown below, credited to its artist). A November 17 post resharing a
                Tieba item claims she has three forms and a clone mechanic
                (speculation — the poster flags it as suspect themselves and says it
                may be mixed up with Fusion Rover). A November 22 post (WuWa Timeline)
                firms the role up — Glacio main DPS, subject to change — and adds a
                specific the earlier posts did not have: her own mech or puppet; the
                poster flags the whole post as grain-of-salt. She was not among the seven
                characters Kuro revealed on November 17, so her 4.1 placement stays a
                leak claim.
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
                which would tie the male count to the crossover whisper above. The sourcing
                is the weakest kind: an unnamed forum post through a reshare account, with
                nothing behind it. A November 20 follow-up from the same account names them:
                Cairn in 4.1, the only New Federation male, and Kirito via the SAO
                collaboration — and adds that 4.5 through 4.8 bring no male characters at
                all. Same weak sourcing as the original claim. Separately, a
                November 22 post (WuWa Timeline) claims Cairn is an Echo DPS, with a
                suggested team graphic — spelled &ldquo;Carin&rdquo; in the post, and
                flagged SUS by the poster himself (speculation).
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
          blurb="Checked November 28, 2026 — the beta opened that morning, and the claims above were swept against the datamine the same day."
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
              The VFX-skins illustration in File 04 is fan art by Ima Dei Tup, shared via Riju&rsquo;s November 16 post and credited to the artist — and the 4.0 map place names and map-size note come from{" "}
              <strong>Seele Leaks</strong> posts of November 11–12 — text only; no map graphic
              has leaked. Roundups consulted:
              GamsGo&rsquo;s 4.0 banner guide and Anna profile (updated November 11, 2026),
              LDShop&rsquo;s banner schedule (November 2), TopUpLive&rsquo;s 4.0–4.2 leak
              summary, and BitTopup&rsquo;s 3.8/4.0 coverage. The November 28 beta sweep
              added the claims tagged that day — Nanoka and Nanako&rsquo;s beta data,
              Encore.moe&rsquo;s Matrix datamine, and the day&rsquo;s Seele, FS, Hiragara
              and GameData posts — and each claim names its own source in its text.
              Where the trackers disagree — Lucielle&rsquo;s element above all — this page says
              so instead of picking a winner. The seven character
              cards are Kuro&rsquo;s official art from the November 17 drip posts —
              they live on the Version 4.0 page now, mirrored there via the
              wiki&rsquo;s uploads of the same art, unedited and uncovered. For what is
              actually live, see the{" "}
              <Link href="/banners">banners page</Link> and the{" "}
              <Link href="/phase-2">December 3 Phase 2 preview</Link>.
            </p>
          </div>
        </Reveal>
      </div>
    </>
  );
}
