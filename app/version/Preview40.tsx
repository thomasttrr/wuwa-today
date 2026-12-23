import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import CardStrip from "@/components/shell/CardStrip";
import { elementColor } from "@/lib/elements";
import { DRIPS, PREVIEW_40_INDEX, SEVEN } from "./preview-40-data";

export { PREVIEW_40_INDEX, SEVEN };

/* Version's 4.0 tab: everything Kuro has made official about 4.0 since the
   Nov 17 reveal, as guide sections. Rumors live on Leaks. */

function Sec({ id, title, intro, children }: { id: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section className="gd-sec" aria-labelledby={id}>
      <h2 id={id} tabIndex={-1}>
        {title}
      </h2>
      {intro && <p className="gd-intro">{intro}</p>}
      {children}
    </section>
  );
}

function Rows({ rows }: { rows: { lead: ReactNode; text: ReactNode }[] }) {
  return (
    <div className="gd-rows">
      {rows.map((r, i) => (
        <div key={i} className="gd-row">
          <span className="gd-lead">
            <b>{r.lead}</b>
          </span>
          <p>{r.text}</p>
        </div>
      ))}
    </div>
  );
}

const leaks = (
  <Link href="/leaks" prefetch={false} className="gd-link">
    Leaks
  </Link>
);

export default function Preview40() {
  return (
    <>
      <Sec
        id="embers"
        title="Embers of the Everbright"
        intro={
          <>
            Chapter of the Year. Kuro revealed Version 4.0 on the evening of November 17: a trailer, a launch date, and seven new Resonators
            inside forty minutes. This tab collects every official 4.x announcement since. If it isn&apos;t official, it isn&apos;t here; the
            rumors live on {leaks}.
          </>
        }
      >
        <Rows
          rows={[
            { lead: "Live since Dec 21, 2026", text: "Servers opened early on December 21 (US Eastern), ahead of the scheduled December 22, 11:00 (UTC+8). The New Federation is open. Version 4.0 itself is titled Homebound, Into Twilight, Scars and All; Embers of the Everbright is the Chapter of the Year arc it opens." },
            { lead: "No Version 3.9", text: "The game jumped straight from 3.8 to 4.0. Version 3.8 ended on December 21, and 4.0 opened the same evening (US Eastern)." },
          ]}
        />
      </Sec>

      <Sec id="trailer" title="The trailer" intro={<>&ldquo;Beneath Promeus&apos;s Embrace&rdquo;, the 1:44 animated reveal, first shown on November 17.</>}>
        <Rows
          rows={[
            {
              lead: "What it showed",
              text: (
                <>
                  The seven Resonators below, the New Federation&apos;s city, and the version&apos;s full title on the end card:{" "}
                  <strong>Embers of the Everbright, Chapter of the Year</strong>, the year-long arc Version 4.0 opened.
                </>
              ),
            },
            {
              lead: "One name with no face",
              text: (
                <>
                  A spoken line in the trailer says: <em>&ldquo;This time, I&apos;ll come to you, Glenn.&rdquo;</em> Glenn is named and never
                  shown: no face, no role, and no drip post. Whoever he is, he is the reveal&apos;s one loose thread.
                </>
              ),
            },
          ]}
        />
      </Sec>

      <Sec
        id="seven"
        title="The seven"
        intro="Kuro's character cards, posted five minutes apart on November 17, in reveal order. Tap one for its notes. Tacet Mark positions are read from the cards themselves."
      >
        <CardStrip cards={SEVEN} label="The seven revealed Resonators" />
        <p className="gd-note">
          Amethyst, the name the leaks place in Version 4.1, was <strong>not</strong> among the seven; she has no official card yet.
        </p>
      </Sec>

      <Sec
        id="drip"
        title="Playable drip"
        intro="Full art for each five-star, posted a day apart. Their elements and weapons followed on November 20: Fusion and a Rectifier for Anna, Spectro and Pistols for Lucielle."
      >
        {DRIPS.map((d) => (
          <figure key={d.name} className="vr-drip" style={{ "--c": elementColor(d.element) } as CSSProperties}>
            <a className="vr-drip-art" href={d.art} target="_blank" rel="noopener noreferrer" aria-label={`Open ${d.name}'s drip art full size`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export. */}
              <img src={d.art} alt={d.alt} width={d.w} height={d.h} loading="lazy" decoding="async" />
            </a>
            <figcaption className="gd-row">
              <span className="gd-lead">
                <b>{d.name}</b>
                <span className="gd-tag el" style={{ "--tc": elementColor(d.element) } as CSSProperties}>
                  5-star, {d.element}
                </span>
                <span className="gd-tag">{d.date}</span>
              </span>
              <p>
                <em>&ldquo;{d.quote}&rdquo;</em>
              </p>
              <p>{d.note}</p>
              <p>
                <Link href={`/characters/${d.slug}`} prefetch={false} className="gd-link">
                  {d.name}&apos;s character page
                </Link>
              </p>
            </figcaption>
          </figure>
        ))}
      </Sec>

      <Sec
        id="gameplay"
        title="The gameplay reveal"
        intro="Kuro's official gameplay reveal, November 20: the first footage of Anna and Lucielle in combat, and of the Strider Mechsuit. The December 10 TGA trailer is below it."
      >
        <figure className="vr-video">
          <iframe
            src="https://www.youtube-nocookie.com/embed/k8X8Gt5KhKI"
            title="Wuthering Waves: Embers of the Everbright, Official Gameplay Reveal"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </figure>
        <figure className="vr-video">
          <iframe
            src="https://www.youtube-nocookie.com/embed/OCOe3EyU2xU"
            title="Wuthering Waves TGA 2026 Promotion Video: Strider Mechsuit Fully Charged"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </figure>
        <Rows
          rows={[
            {
              lead: "Anna and Lucielle, fighting",
              text: "The video names them as Version 4.0's two new Resonators and shows both in combat for the first time. Anna sweeps a scythe-like weapon through fights; her Resonator Preview, posted the same evening, classes it as a Rectifier, and her attribute as Fusion. Lucielle fights with Pistols alongside a conjured Tacetite creature, a Glaucoros; her attribute is Spectro. Their banner order was confirmed at the December 11 preview broadcast.",
            },
            {
              lead: "The Strider Mechsuit",
              text: "The reveal's other star is a wearable mech with full 360-degree mobility, used for both exploration and combat; the footage ranges from city streets to underwater. Kuro's own note on the video: it was captured from a test build and does not reflect the final quality.",
            },
            {
              lead: "The TGA trailer",
              text: "Kuro's TGA 2026 promotion video, Strider Mechsuit Fully Charged, shown at The Game Awards on December 10: the Waybreaker suit in aerial, underwater, and ground action.",
            },
          ]}
        />
      </Sec>

      <Sec id="confirmed" title="Confirmed, and not yet announced" intro="The line between this tab and the Leaks page, kept current with every official post.">
        <h3 className="gd-team-head">Confirmed by Kuro</h3>
        <Rows
          rows={[
            { lead: "Title", text: "Homebound, Into Twilight, Scars and All; Embers of the Everbright is the Chapter of the Year arc it opens" },
            { lead: "Launch", text: "Live since December 21, 2026 (US Eastern), ahead of the scheduled December 22, 11:00 (UTC+8)" },
            { lead: "No Version 3.9", text: "3.8 is the last 3.x patch" },
            { lead: "Seven Resonators", text: "Anna, April, Gordia, Lucielle, Cairn, Iya, Simulsys" },
            { lead: "Two new five-stars", text: "Anna (drip, Nov 18) and Lucielle (drip, Nov 19), named as 4.0's new Resonators in the gameplay reveal (Nov 20)" },
            { lead: "Anna", text: "Fusion attribute, Rectifier weapon (Resonator Preview, Nov 20)" },
            { lead: "Lucielle", text: "Spectro attribute, Pistols (announced Nov 20)" },
            { lead: "The Strider Mechsuit", text: "A wearable mech for exploration and combat (gameplay reveal, Nov 20)" },
            { lead: "Designs", text: "Every design above, exactly as shown on the cards" },
            { lead: "Anna and Lucielle kits", text: "Shown in full at the preview broadcast (Dec 11), with their material lists" },
            { lead: "Banner order", text: "Anna in Phase 1 (live, to January 14), Lucielle in Phase 2 from January 14 (preview broadcast, Dec 11)" },
            { lead: "Cyberpunk collab", text: "Lucy and Rebecca are on their final rerun for the whole of Version 4.0, to February 1, 2027, with no future reruns (Kuro final rerun cards, Dec 21)" },
            { lead: "Events", text: "The full slate with dates is on Kuro's official Version 4.0 Event Calendar (Dec 19); every event is listed on the Events page" },
            { lead: "Main Quest", text: "Chapter V Act I, Rustbone's Plaint, live since launch; Calcharo&apos;s Tales Quest, Dust on the Old Trail, from January 14, with the free 4-star Broadblade Old Fang" },
            { lead: "Endstate Matrix", text: "The next cycle, Nightmare's End, runs December 29 to February 2 (official calendar, Dec 19)" },
          ]}
        />
        <h3 className="gd-team-head">Not yet announced</h3>
        <Rows
          rows={[
            { lead: "The other five", text: "Elements, weapons and kits" },
            { lead: "Glenn", text: "Who he is" },
          ]}
        />
        <p className="gd-note">The rumor versions of all of these are on {leaks}; when Kuro makes any of them official, they move here.</p>
      </Sec>

      <Sec id="next" title="The road here, and what is next">
        <Rows
          rows={[
            {
              lead: "Nov 28",
              text: (
                <>
                  The 4.0 closed beta opened. Kits, banners and the new region have been surfacing from it since; {leaks} tracks what has come
                  out.
                </>
              ),
            },
            {
              lead: "Dec 3",
              text: (
                <>
                  Version 3.8 Phase 2 opened: Xuanling, Suisui and Hiyuki returned.{" "}
                  <Link href="/banners#phase-2" prefetch={false} className="gd-link">
                    Phase 2 on Banners
                  </Link>
                </>
              ),
            },
            {
              lead: "Dec 11",
              text: "The Version 4.0 Preview Special Broadcast aired at 19:00 (UTC+8): the confirmed banner order, the full Anna and Lucielle kits, and the stream redeem codes.",
            },
            { lead: "Dec 20", text: "Version 4.0 pre-download opened at 10:00 (UTC+8)." },
            { lead: "Dec 21", text: "Version 3.8 ended and servers opened early that evening (US Eastern), ahead of schedule." },
            { lead: "Jan 14", text: <strong>Phase 2 opens: Lucielle, Qingxiao and Denia, plus Calcharo&apos;s Tales Quest with the free Old Fang.</strong> },
            { lead: "Feb 1", text: "Version 4.0 and the collab final rerun end. Lucy and Rebecca do not rerun again." },
          ]}
        />
        <p className="gd-note">
          Sources: Kuro&apos;s official @Wuthering_Waves posts of November 17 to 20, 2026 (the reveal trailer, the seven character cards,
          both playable drips, the pre-registration announcement, the official gameplay reveal and the Resonator Previews), with the
          attribute and weapon announcements cross-checked against Game8&apos;s character pages of November 21. The December 10 TGA trailer and the December 11 preview
          broadcast (banner order, kits, collab rerun) are Kuro&apos;s official posts and video. Art mirrored via the
          wiki&apos;s uploads of the same official art and shown unedited.
        </p>
      </Sec>
    </>
  );
}
