"use client";

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import RichText from "@/components/guide/RichText";
import useNow from "@/components/useNow";
import useRoster from "@/components/useRoster";
import { bannerState, countLine, FACE_SIZES, faceLabel, faceSrcSet, filterGroups, type RosterFace } from "@/lib/characters-page";
import type { RosterProps } from "@/lib/characters-props";

function TickBadge() {
  return (
    <span className="cr-tick" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="14" height="14">
        <path d="M5 12.5l4.5 4.5L19.5 7" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function Face({
  f,
  state,
  isOwned,
  editing,
  onToggle,
}: {
  f: RosterFace;
  state: ReturnType<typeof bannerState>;
  isOwned: boolean;
  editing: boolean;
  onToggle: (slug: string) => void;
}) {
  const inner = (
    <>
      <span className="cr-sq">
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize */}
        <img src={f.face} srcSet={faceSrcSet(f.face)} sizes={FACE_SIZES} alt="" width={500} height={500} loading="lazy" decoding="async" draggable={false} />
        {state && <span className={`cr-badge ${state}`}>{state === "now" ? "Now" : "Next"}</span>}
        {isOwned && <TickBadge />}
      </span>
      <span className="cr-name" aria-hidden="true">
        <span>{f.name}</span>
        {f.rarity === 4 && <small>4★</small>}
      </span>
    </>
  );

  if (editing) {
    return (
      <button
        type="button"
        className={`cr-face cr-face-btn cr-focus${isOwned ? "" : " cr-face-dim"}`}
        aria-pressed={isOwned}
        aria-label={`${f.name}, ${isOwned ? "in your roster" : "not in your roster"}`}
        style={{ "--fc": f.color } as CSSProperties}
        onClick={() => onToggle(f.slug)}
      >
        {inner}
      </button>
    );
  }

  return (
    <Link
      href={`/characters/${f.slug}`}
      prefetch={false}
      className="cr-face cr-focus"
      aria-label={isOwned ? `${faceLabel(f, state)}, in your roster` : faceLabel(f, state)}
      style={{ "--fc": f.color } as CSSProperties}
    >
      {inner}
    </Link>
  );
}

/**
 * Characters: every Resonator's face under our tier headings, with element
 * and Owned chips that filter the grid, plus an inline "Mark my roster" mode
 * synced site-wide via useRoster.
 */
export default function CharactersPage({ groups, chips, phases, sub, note, buildNow }: RosterProps) {
  const [element, setElement] = useState("all");
  const [editing, setEditing] = useState(false);
  const [owned, toggleOwned] = useRoster();
  const clock = useNow(60_000);
  const now = clock?.getTime() ?? buildNow;

  const shown = useMemo(() => {
    if (element === "owned") {
      return groups
        .map((g) => ({ ...g, faces: g.faces.filter((f) => owned.has(f.slug)) }))
        .filter((g) => g.faces.length > 0);
    }
    return filterGroups(groups, element);
  }, [groups, element, owned]);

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
          <button
            type="button"
            aria-pressed={element === "owned"}
            className="cr-chip cr-focus"
            onClick={() => setElement("owned")}
          >
            <span>Owned</span>
            <span className="cr-n">{owned.size}</span>
          </button>
        </div>
        <div className="cr-roster-bar">
          <button
            type="button"
            aria-pressed={editing}
            className="cr-mark cr-focus"
            onClick={() => {
              setEditing((e) => {
                const next = !e;
                if (next && element === "owned") setElement("all");
                return next;
              });
            }}
          >
            {editing ? `Done marking (${owned.size})` : "Mark my roster"}
          </button>
          {editing && <span className="cr-mark-hint">Tap any face to add or remove</span>}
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
          {shown.length === 0 && element === "owned" ? (
            <div className="cr-empty">
              <p>You haven’t marked any Resonators in your roster yet.</p>
              <button
                type="button"
                className="cr-empty-btn cr-focus"
                onClick={() => {
                  setElement("all");
                  setEditing(true);
                }}
              >
                Mark my roster
              </button>
            </div>
          ) : (
            shown.map((g) => (
              // The section carries the anchor: a link to #tier-s lands its
              // heading under the bar, where it then sticks over its faces.
              <section key={g.id} id={g.id} className="cr-tier" aria-labelledby={`${g.id}-h`}>
                <h2 id={`${g.id}-h`}>
                  <b>{g.tier}</b>
                  <span>{g.label}</span>
                  <small>{countLine(g.faces.length)}</small>
                </h2>
                {g.faces.map((f) => (
                  <Face
                    key={f.slug}
                    f={f}
                    state={bannerState(f.runs, phases, now)}
                    isOwned={owned.has(f.slug)}
                    editing={editing}
                    onToggle={toggleOwned}
                  />
                ))}
              </section>
            ))
          )}
        </div>
        <p className="cr-note">
          <RichText text={note} />
        </p>
      </div>
    </article>
  );
}
