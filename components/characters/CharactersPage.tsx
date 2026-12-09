"use client";

import Link from "next/link";
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import RichText from "@/components/guide/RichText";
import useNow from "@/components/useNow";
import useRoster from "@/components/useRoster";
import { bannerState, countLine, FACE_SIZES, faceLabel, faceSrcSet, filterGroups, tintAfter, washRadius, type RosterFace } from "@/lib/characters-page";
import { elementColor } from "@/lib/elements";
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

/** One wash of colour growing out of a chip (see .cr-wash). */
interface Wash {
  id: number;
  tint: string | null;
  x: number;
  y: number;
  r: number;
  h: number;
}

const tintColor = (tint: string | null) => (tint ? elementColor(tint) : undefined);

/**
 * Characters: every Resonator's face under our tier headings, with element
 * and Owned chips that filter the grid, plus an inline "Mark my roster" mode
 * synced site-wide via useRoster.
 */
export default function CharactersPage({ groups, chips, phases, sub, note, buildNow }: RosterProps) {
  const [element, setElement] = useState("all");
  // The header's colour follows the last element picked ("All" is the site
  // colour, "Owned" keeps it). A new colour washes out from its chip, with
  // an ink line on the front; when the wash has covered the header it
  // becomes the header's own colour and goes.
  const headRef = useRef<HTMLElement>(null);
  const [tint, setTint] = useState<string | null>(null);
  const [washes, setWashes] = useState<Wash[]>([]);
  const target = useRef<string | null>(null);
  const washN = useRef(0);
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

  // The colour band under the phone bar follows the header. Set before
  // paint: the wash that hid it (roster-select.css) goes in the same commit.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const color = tintColor(tint);
    if (color) root.style.setProperty("--band", color);
    else root.style.removeProperty("--band");
    return () => {
      root.style.removeProperty("--band");
    };
  }, [tint]);

  function pick(key: string) {
    setElement(key);
    const next = tintAfter(target.current, key);
    if (next === target.current) return;
    target.current = next;
    const head = headRef.current;
    const chip = head?.querySelector<HTMLElement>(`[data-chip="${next ?? "all"}"]`);
    if (!head || !chip || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setWashes([]);
      setTint(next);
      return;
    }
    // From the chip's centre, in the header's scrolled content (the desktop half can scroll).
    const box = head.getBoundingClientRect();
    const c = chip.getBoundingClientRect();
    const x = c.left + c.width / 2 - box.left;
    const y = c.top + c.height / 2 - box.top + head.scrollTop;
    const h = head.scrollHeight;
    setWashes((w) => [...w, { id: ++washN.current, tint: next, x, y, h, r: washRadius(x, y, box.width, h) }]);
  }

  function settle(wash: Wash) {
    setTint(wash.tint);
    setWashes((w) => w.filter((o) => o.id > wash.id));
  }

  return (
    <article className="cr">
      <header ref={headRef} className="cr-head" style={{ "--cr-tint": tintColor(tint) } as CSSProperties}>
        {washes.map((w) => (
          <span
            key={w.id}
            className="cr-wash"
            aria-hidden="true"
            style={{ "--wash": tintColor(w.tint), "--wx": `${w.x}px`, "--wy": `${w.y}px`, "--wr": `${w.r + 4}px`, "--wh": `${w.h}px` } as CSSProperties}
            onAnimationEnd={(e) => e.animationName === "cr-wash" && !e.pseudoElement && settle(w)}
          />
        ))}
        <h1>Characters</h1>
        <p className="cr-sub">{sub}</p>
        <div role="group" aria-label="Show element" className="cr-chips">
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              data-chip={c.key}
              aria-pressed={element === c.key}
              className="cr-chip cr-focus"
              onClick={() => pick(c.key)}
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
            onClick={() => pick("owned")}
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
              setEditing(!editing);
              if (!editing && element === "owned") pick("all");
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
                  pick("all");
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
