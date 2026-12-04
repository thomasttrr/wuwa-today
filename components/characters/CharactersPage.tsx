"use client";

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import RichText from "@/components/guide/RichText";
import useNow from "@/components/useNow";
import { bannerState, countLine, FACE_SIZES, faceLabel, faceSrcSet, filterGroups, type RosterFace } from "@/lib/characters-page";
import type { RosterProps } from "@/lib/characters-props";

function Face({ f, state }: { f: RosterFace; state: ReturnType<typeof bannerState> }) {
  return (
    <Link
      href={`/characters/${f.slug}`}
      prefetch={false}
      className="cr-face cr-focus"
      aria-label={faceLabel(f, state)}
      style={{ "--fc": f.color } as CSSProperties}
    >
      <span className="cr-sq">
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize */}
        <img src={f.face} srcSet={faceSrcSet(f.face)} sizes={FACE_SIZES} alt="" width={500} height={500} loading="lazy" decoding="async" draggable={false} />
        {state && <span className={`cr-badge ${state}`}>{state === "now" ? "Now" : "Next"}</span>}
      </span>
      <span className="cr-name" aria-hidden="true">
        <span>{f.name}</span>
        {f.rarity === 4 && <small>4★</small>}
      </span>
    </Link>
  );
}

/**
 * Characters: every Resonator's face under our tier headings, with element
 * chips that filter the grid. It opens on All every visit; the badges follow
 * the banner phases by the clock.
 */
export default function CharactersPage({ groups, chips, phases, sub, note, buildNow }: RosterProps) {
  const [element, setElement] = useState("all");
  const clock = useNow(60_000);
  const now = clock?.getTime() ?? buildNow;
  const shown = useMemo(() => filterGroups(groups, element), [groups, element]);

  return (
    <article className="cr">
      <header className="cr-head">
        <h1>Characters</h1>
        <p className="cr-sub">{sub}</p>
        <div role="group" aria-label="Show element" className="cr-chips">
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              aria-pressed={element === c.key}
              className="cr-chip cr-focus"
              onClick={() => setElement(c.key)}
            >
              {c.color && <span className="cr-dot" aria-hidden="true" style={{ background: c.color }} />}
              <span>{c.label}</span>
              <span className="cr-n">{c.n}</span>
            </button>
          ))}
        </div>
        {/* Desktop only: the left half's index of the tiers on show. */}
        <nav className="cr-index" aria-label="Jump to a tier">
          {shown.map((g) => (
            <a key={g.id} href={`#${g.id}`} data-no-wipe="" className="cr-index-row cr-focus">
              <b>{g.tier}</b>
              <span>{g.label}</span>
              <small>{countLine(g.faces.length)}</small>
            </a>
          ))}
        </nav>
      </header>

      <div className="cr-body">
        <div id="tiers" className="cr-grid">
          {shown.map((g) => (
            // The section carries the anchor: a link to #tier-s lands its
            // heading under the bar, where it then sticks over its faces.
            <section key={g.id} id={g.id} className="cr-tier" aria-labelledby={`${g.id}-h`}>
              <h2 id={`${g.id}-h`}>
                <b>{g.tier}</b>
                <span>{g.label}</span>
                <small>{countLine(g.faces.length)}</small>
              </h2>
              {g.faces.map((f) => (
                <Face key={f.slug} f={f} state={bannerState(f.runs, phases, now)} />
              ))}
            </section>
          ))}
        </div>
        <p className="cr-note">
          <RichText text={note} />
        </p>
      </div>
    </article>
  );
}
