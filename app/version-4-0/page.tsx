import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import ObsidianSectionHead from "@/components/ObsidianSectionHead";
import Reveal from "@/components/Reveal";
import UpdatedStamp from "@/components/UpdatedStamp";
import "./version-4-0.css";

export const metadata: Metadata = {
  title: "Version 4.0 — Embers of the Everbright: release date, trailer and the seven revealed Resonators",
  description:
    "Wuthering Waves Version 4.0, Embers of the Everbright, launches December 22, 2026: the official trailer and all seven revealed Resonators.",
  alternates: { canonical: "/version-4-0" },
};

interface Resonator {
  n: string;
  name: string;
  drip: string;
  time: string;
  art: string;
  alt: string;
  note: string;
  mark: string;
}

const CAST: Resonator[] = [
  {
    n: "02",
    name: "April",
    drip: "Truth & Illusion",
    time: "10:10 PM",
    art: "/images/leaks/official-card-april.webp",
    alt: "Official character card art of April: pale pink hair, white and teal maid-style dress, holding a camera-like device",
    note: "Pale pink hair and a maid-style white and teal dress, with a camera-like device raised in one hand — the most playful design of the seven.",
    mark: "Right eye",
  },
  {
    n: "03",
    name: "Gordia",
    drip: "Silent & Honed",
    time: "10:15 PM",
    art: "/images/leaks/official-card-gordia.webp",
    alt: "Official character card art of Gordia: black hair, military cap, black and red uniform with a red cape, holding a whip",
    note: "Black hair under a military cap, a black and red uniform with a sweeping red cape — and a whip carried like a dress accessory.",
    mark: "Inner right thigh",
  },
  {
    n: "04",
    name: "Lucielle",
    drip: "Future & Falsehoods",
    time: "10:20 PM",
    art: "/images/leaks/official-card-lucielle.webp",
    alt: "Official character card art of Lucielle: long blonde hair, animal ears, green eyes, red and black outfit with white fur trim",
    note: "The animal ears are real — her official card settles the oldest argument in her leak file. Green eyes, and a red and black outfit trimmed with white fur.",
    mark: "Not visible on her card",
  },
  {
    n: "05",
    name: "Cairn",
    drip: "Blood Debts & Purifying Rain",
    time: "10:25 PM",
    art: "/images/leaks/official-card-cairn.webp",
    alt: "Official character card art of Cairn: white-haired man, black mask over the lower face, dark outfit, one glowing blue arm",
    note: "The only man in the reveal set: white hair, a black mask over the lower face, and one arm glowing blue to the shoulder.",
    mark: "Right shoulder",
  },
  {
    n: "06",
    name: "Iya",
    drip: "UFOs & Sparkles",
    time: "10:30 PM",
    art: "/images/leaks/official-card-iya.webp",
    alt: "Official character card art of Iya: long light-blue hair, white and blue outfit, ring and sparkle motifs",
    note: "Light-blue hair and a white and blue outfit built around rings and sparkles — she floats inside a halo-like ring on her card. Her name is styled I.YA on the art itself.",
    mark: "Not visible on her card",
  },
  {
    n: "07",
    name: "Simulsys",
    drip: "Bones & Bygones",
    time: "10:35 PM",
    art: "/images/leaks/official-card-simulsys.webp",
    alt: "Official character card art of Simulsys: long blonde hair, elegant black and white gown",
    note: "The last drip of the night: long blonde hair and an elegant black and white gown — the most formal design of the seven, and the least leaked beforehand.",
    mark: "Upper left thigh",
  },
];

function CastCard({ c, delay }: { c: Resonator; delay: number }) {
  return (
    <Reveal delay={delay}>
      <figure className="v4-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={c.art} alt={c.alt} width={720} height={1280} loading="lazy" />
        <figcaption>
          <div className="v4-card-top">
            <span className="v4-num">{c.n}</span>
            <span className="v4-time">{c.time} ET</span>
          </div>
          <h3 className="v4-name">{c.name}</h3>
          <p className="v4-drip">&ldquo;{c.drip}&rdquo;</p>
          <p className="v4-note">{c.note}</p>
          <p className="v4-mark">
            Tacet Mark: <strong>{c.mark}</strong>
          </p>
        </figcaption>
      </figure>
    </Reveal>
  );
}

/* Playable drips. The two pieces of art are different shapes — Anna's is a
   tall portrait, Lucielle's a wide key visual — so each plate is built around
   its art's own ratio and nothing is cropped. */
interface Drip {
  name: string;
  slug: string;
  date: string;
  quote: string;
  art: string;
  alt: string;
  w: number;
  h: number;
  tint: string;
  shape: "tall" | "wide";
  note: ReactNode;
}

const DRIPS: Drip[] = [
  {
    name: "Anna",
    slug: "anna",
    date: "November 18",
    quote: "The night is long, and your desires are like wine.",
    art: "/images/leaks/official-drip-anna.webp",
    alt: "Official playable drip art of Anna: seated on a balcony railing among thorny vines, red roses and red drapery, red wide-brim hat and white and red gothic dress",
    w: 720,
    h: 844,
    tint: "#b4405a",
    shape: "tall",
    note: (
      <>
        A day after the teaser card, Kuro gave Anna the full playable drip: new art, her
        five stars on show, and an animated version minutes later. She is the first of the
        seven with a confirmed rarity. Her element and weapon followed on November 20, in
        her Resonator Preview: Fusion, with a Rectifier — though her gameplay swings it
        like a scythe.
      </>
    ),
  },
  {
    name: "Lucielle",
    slug: "lucielle",
    date: "November 19",
    quote: "Relax! From here on out, leave it all to me!",
    art: "/images/leaks/official-drip-lucielle.webp",
    alt: "Official playable drip art of Lucielle: long blonde hair and cat ears, seated at a desert outpost beside a large dragon-like mount, holding a long rifle, cactus and hanging gold coins under a sunset sky",
    w: 1280,
    h: 720,
    tint: "#d08a46",
    shape: "wide",
    note: (
      <>
        A day after Anna&rsquo;s, Kuro gave Lucielle the same full playable drip: new art
        and her five stars on show. The post names her a cat-eared Goldrunner from Buffalo
        Rock, working to become a leader everyone can depend on. An animated version
        followed five minutes later, carrying her lore: a deep affinity with Tacetites —
        she has communed with Remnant Creatures since she was young, gives them shape with
        Tacetite dust, and fights beside them as comrades. The big creature resting beside
        her in the art is one of those companions. She holds a long rifle-style weapon in
        the art; her element and weapon class were announced on November 20: Spectro,
        with Pistols.
      </>
    ),
  },
];

function Stars() {
  return (
    <span className="v4-stars" role="img" aria-label="Five-star">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 1.2l2.5 5.6 6.1.6-4.6 4.1 1.3 6-5.3-3.1-5.3 3.1 1.3-6L1.4 7.4l6.1-.6z" />
        </svg>
      ))}
    </span>
  );
}

function DripPlate({ d }: { d: Drip }) {
  return (
    <figure
      className={`v4-plate v4-plate-${d.shape}`}
      style={{ "--tint": d.tint } as CSSProperties}
    >
      <a
        className="v4-plate-art"
        href={d.art}
        target="_blank"
        rel="noopener"
        aria-label={`Open ${d.name}’s drip art full size`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={d.art} alt={d.alt} width={d.w} height={d.h} loading="lazy" />
      </a>
      <figcaption className="v4-plate-body">
        <div className="v4-plate-head">
          <h3 className="v4-plate-name">{d.name}</h3>
          <Stars />
          <span className="v4-plate-date">{d.date}</span>
        </div>
        <p className="v4-plate-quote">&ldquo;{d.quote}&rdquo;</p>
        <p className="v4-plate-note">{d.note}</p>
        <p className="v4-plate-note">
          <Link href={`/characters/${d.slug}`}>See {d.name}&rsquo;s character page →</Link>
        </p>
      </figcaption>
    </figure>
  );
}

export default function Version40Page() {
  return (
    <>
      <Link href="/" className="og-back" transitionTypes={["nav-back"]}>
        ← Home
      </Link>

      <PageHero
        kicker="Version 4.0 · Officially revealed November 17, 2026"
        title="Embers of the Everbright"
        meta={<UpdatedStamp />}
      >
        {
          <>
            Chapter of the Year. Kuro revealed Version 4.0 on the evening of November 17 — a
            trailer, a launch date, and seven new Resonators inside forty minutes. This page
            collects every official 4.x announcement from that reveal onward. If it is not
            official, it is not here — the rumors live on the{" "}
            <Link href="/leaks">leaks page</Link>.
          </>
        }
      </PageHero>

      <Reveal>
        <div className="v4-launch">
          <div className="v4-launch-main">
            <p className="v4-launch-k">
              <span className="v4-dot" aria-hidden /> Launches
            </p>
            <p className="v4-launch-date">December 22, 2026</p>
            <p className="v4-launch-sub">Server time (UTC+8) · The New Federation opens</p>
          </div>
          <div className="v4-launch-side">
            <p>
              There is no Version 3.9 — the game jumps straight from 3.8 to 4.0. Version 3.8
              ends on December 21, and 4.0 opens the next day.
            </p>
            <p>
              Pre-registration opened on November 18. Pre-register on Kuro&rsquo;s official
              page — linked from their character posts — and claim Astrite ×100 in-game after
              4.0 goes live. Each of the seven sends a welcome message as you register.
            </p>
          </div>
        </div>
      </Reveal>

      <div className="og-section">
        <ObsidianSectionHead
          title="The trailer"
          blurb="“Beneath Promeus's Embrace” — the 1:44 animated reveal, first shown on November 17."
        />
        <Reveal>
          <div className="v4-cols">
            <div className="gk-card">
              <h3>What it showed</h3>
              <p>
                The seven Resonators below, the New Federation&rsquo;s city, and the
                version&rsquo;s full title on the end card:{" "}
                <strong>Embers of the Everbright — Chapter of the Year</strong>, coming
                December 22 (UTC+8).
              </p>
            </div>
            <div className="gk-card">
              <h3>One name with no face</h3>
              <p>
                A spoken line in the trailer says: <em>&ldquo;This time, I&rsquo;ll come to
                you, Glenn.&rdquo;</em> Glenn is named and never shown — no face, no role,
                and no drip post. Whoever he is, he is the reveal&rsquo;s one loose thread.
              </p>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="og-section">
        <ObsidianSectionHead
          title="The seven"
          blurb="Kuro's character cards, posted five minutes apart on November 17, in reveal order. No element, weapon, or kit was given for any of them; Anna&rsquo;s five-star rarity followed a day later."
        />
        <Reveal>
          <figure className="v4-feature">
            <div className="v4-feature-art">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/leaks/official-card-anna.webp"
                alt="Official character card art of Anna: long blonde hair, red wide-brim hat, red black and white outfit with roses, holding a slender sword"
                width={720}
                height={1280}
                loading="lazy"
              />
            </div>
            <figcaption className="v4-feature-body">
              <div className="v4-card-top">
                <span className="v4-num">01</span>
                <span className="v4-time">10:05 PM ET · First drip</span>
              </div>
              <h3 className="v4-name v4-name-lg">Anna</h3>
              <p className="v4-drip">&ldquo;Roses &amp; Desires&rdquo;</p>
              <p className="v4-note">
                The face of the version. Anna&rsquo;s design leaked months ahead of the
                reveal — a full 3D model, renders, even a Garry&rsquo;s Mod port — and her
                official card matches it detail for detail: the red wide-brim hat, the
                roses, the dark markings running down her leg. She is the only one of the
                seven whose design was public before Kuro said a word.
              </p>
              <p className="v4-mark">
                Tacet Mark: <strong>Outer right thigh</strong> — visible on her card, exactly
                where the leaked renders put it.
              </p>
            </figcaption>
          </figure>
        </Reveal>
        <div className="v4-grid">
          {CAST.map((c, i) => (
            <CastCard key={c.name} c={c} delay={(i % 3) * 90} />
          ))}
        </div>
        <Reveal>
          <p className="v4-foot">
            Tacet Mark positions are read from the official cards themselves. Amethyst — the
            name the leaks place in Version 4.1 — was <strong>not</strong> among the seven;
            she has no official card yet.
          </p>
        </Reveal>
      </div>

      <div className="og-section">
        <ObsidianSectionHead
          title="Playable drip"
          blurb="Full art for each five-star, posted a day apart. Their elements and weapons followed on November 20: Fusion and a Rectifier for Anna, Spectro and Pistols for Lucielle."
        />
        {DRIPS.map((d) => (
          <Reveal key={d.name}>
            <DripPlate d={d} />
          </Reveal>
        ))}
      </div>

      <div className="og-section">
        <ObsidianSectionHead
          title="The gameplay reveal"
          blurb="Kuro's official gameplay reveal, November 20 — the first footage of Anna and Lucielle in combat, and of the machine they will ride in."
        />
        <Reveal>
          <div className="v4-cols">
            <div className="gk-card">
              <h3>Anna and Lucielle, fighting</h3>
              <p>
                The video names them as Version 4.0&rsquo;s two new Resonators and shows
                both in combat for the first time. Anna sweeps a scythe-like weapon through
                fights — her Resonator Preview, posted the same evening, classes it as a
                Rectifier, and her attribute as Fusion. Lucielle fights with Pistols
                alongside a conjured Tacetite creature, a Glaucoros; her attribute is
                Spectro. Their banner order is still not stated anywhere official.
              </p>
            </div>
            <div className="gk-card">
              <h3>The Strider Mechsuit</h3>
              <p>
                The reveal&rsquo;s other star is a wearable mech, the Strider Mechsuit,
                with full 360-degree mobility, used for both exploration and combat — the
                footage ranges from city streets to underwater. Kuro&rsquo;s own note on
                the video: it was captured from a test build and does not reflect the final
                quality.
              </p>
            </div>
          </div>
        </Reveal>
        <Reveal>
          <figure className="v4-video">
            <div className="v4-video-frame">
              <iframe
                src="https://www.youtube-nocookie.com/embed/k8X8Gt5KhKI"
                title="Wuthering Waves: Embers of the Everbright — Official Gameplay Reveal"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
            <figcaption className="v4-foot">
              Kuro&rsquo;s official gameplay reveal, posted November 20, 2026. Footage
              captured from a test build.
            </figcaption>
          </figure>
        </Reveal>
      </div>

      <div className="og-section">
        <ObsidianSectionHead
          title="Confirmed, and not yet announced"
          blurb="The line between this page and the leaks page, kept current with every official post."
        />
        <Reveal>
          <div className="v4-cols">
            <div className="gk-card">
              <h3>Confirmed by Kuro</h3>
              <ul className="v4-list">
                <li>Version title: Embers of the Everbright — Chapter of the Year</li>
                <li>Launch date: December 22, 2026 (UTC+8)</li>
                <li>No Version 3.9 — 3.8 is the last 3.x patch</li>
                <li>Seven Resonators: Anna, April, Gordia, Lucielle, Cairn, Iya, Simulsys</li>
                <li>Anna&rsquo;s rarity: five-star (playable drip, November 18)</li>
                <li>Lucielle&rsquo;s rarity: five-star (playable drip, November 19)</li>
                <li>Anna and Lucielle are Version 4.0&rsquo;s two new Resonators (gameplay reveal, November 20)</li>
                <li>Anna: Fusion attribute, Rectifier weapon (Resonator Preview, November 20)</li>
                <li>Lucielle: Spectro attribute, Pistols (announced November 20)</li>
                <li>The Strider Mechsuit: a wearable mech for exploration and combat (gameplay reveal, November 20)</li>
                <li>Every design above, exactly as shown on the cards</li>
              </ul>
            </div>
            <div className="gk-card">
              <h3>Not yet announced</h3>
              <ul className="v4-list">
                <li>Elements, weapons, and kits for the other five</li>
                <li>Full kits for Anna and Lucielle</li>
                <li>Banner order and phases inside 4.0</li>
                <li>Events, codes, and login rewards</li>
                <li>Who Glenn is</li>
              </ul>
              <p>
                The rumor versions of all of these are tracked on the{" "}
                <Link href="/leaks">leaks page</Link> — when Kuro makes any of them
                official, they move here.
              </p>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="og-section">
        <ObsidianSectionHead
          title="What happens next"
          blurb="This page is the standing home for official 4.x news — every announcement from here on lands here first."
        />
        <Reveal>
          <div className="v4-next">
            <div className="v4-next-row">
              <span className="v4-next-when">Dec 3, 2026</span>
              <span className="v4-next-what">
                Version 3.8 Phase 2 opens — Xuanling, Suisui, and Hiyuki return.{" "}
                <Link href="/phase-2">Phase 2 preview</Link>
              </span>
            </div>
            <div className="v4-next-row">
              <span className="v4-next-when">Nov 28, 2026</span>
              <span className="v4-next-what">
                The 4.0 closed beta opened. Kits, banners and the new region have been
                surfacing from it since. <Link href="/leaks">The Leaks page</Link> tracks
                what has come out.
              </span>
            </div>
            <div className="v4-next-row">
              <span className="v4-next-when">Dec 21, 2026</span>
              <span className="v4-next-what">Version 3.8 ends — the last day of the 3.x arc.</span>
            </div>
            <div className="v4-next-row hot">
              <span className="v4-next-when">Dec 22, 2026</span>
              <span className="v4-next-what">
                <strong>Version 4.0 launches.</strong> Embers of the Everbright opens the New
                Federation.
              </span>
            </div>
          </div>
        </Reveal>
        <Reveal>
          <p className="v4-foot">
            Sources: Kuro&rsquo;s official @Wuthering_Waves posts of November 17–20, 2026 — the
            reveal trailer, the seven character cards, both playable drips, the pre-registration announcement,
            the official gameplay reveal and the Resonator Previews — with the attribute and
            weapon announcements cross-checked against Game8&rsquo;s character pages of
            November 21. Art mirrored here via the wiki&rsquo;s uploads of the same official
            art and shown unedited.
          </p>
        </Reveal>
      </div>
    </>
  );
}
