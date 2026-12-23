"use client";

import Link from "next/link";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Sheet from "@/components/shell/Sheet";
import SplitIndex from "@/components/shell/SplitIndex";
import useScrollSpy from "@/components/shell/useScrollSpy";
import { hashId } from "@/lib/hash";
import { showroomOrder } from "./shelves";
import type { Cosmetic, Shelf, ShelfKey } from "./types";

/**
 * The Showroom: the outfits' art first, newest on top, then the rest of the
 * catalog on shelves by kind, with search, sticky shelf chips, long shelves
 * that open in place, and a quick look in a Sheet for any piece. Any piece
 * can be linked to directly with #its-id, which opens its quick look.
 */
export default function Showroom({
  items,
  shelves,
  newest,
  sub,
  stamp,
}: {
  items: Cosmetic[];
  shelves: Shelf[];
  newest: string;
  sub: string;
  stamp: string;
}) {
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim().toLowerCase());
  const searching = q.length > 0;
  const [opened, setOpened] = useState<ReadonlySet<ShelfKey>>(() => new Set());
  const [openId, setOpenId] = useState<string | null>(null);

  // Each shelf's pieces that match the search, in shelf order.
  const groups = useMemo(() => {
    const match = (i: Cosmetic) =>
      !q || i.name.toLowerCase().includes(q) || i.character.toLowerCase().includes(q) || i.kind.toLowerCase().includes(q) || i.version.toLowerCase() === q;
    return shelves
      .map((shelf) => {
        const all = items.filter((i) => i.shelf === shelf.key);
        return { shelf, list: (shelf.key === "outfits" ? showroomOrder(all) : all).filter(match) };
      })
      .filter((g) => g.list.length > 0);
  }, [shelves, items, q]);

  const ids = useMemo(() => groups.map((g) => g.shelf.key), [groups]);
  const { at, go, barRef, rowRef } = useScrollSpy(ids, { deskBar: true });
  // The order the quick look steps through: every matching piece, top to bottom.
  const flat = useMemo(() => groups.flatMap((g) => g.list), [groups]);
  const total = flat.length;

  const open = useCallback((id: string) => {
    setOpenId(id);
    try {
      history.replaceState(null, "", `#${id}`);
    } catch {
      /* ignore */
    }
  }, []);
  const close = useCallback(() => {
    setOpenId(null);
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch {
      /* ignore */
    }
  }, []);

  // Deep links: #piece-id opens its quick look over its tile, unfolding its
  // shelf if the tile sits past the fold. Runs after hydration (the static
  // render has no hash) and on later hash changes in the same tab.
  useEffect(() => {
    const apply = () => {
      const id = hashId();
      const item = byId.get(id);
      if (!item) return;
      setQuery("");
      setOpened((s) => (s.has(item.shelf) ? s : new Set(s).add(item.shelf)));
      setOpenId(id);
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "center", behavior: "instant" }));
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, [byId]);

  const unfold = (g: { shelf: Shelf; list: Cosmetic[] }) => {
    setOpened((s) => new Set(s).add(g.shelf.key));
    // Focus moves to the first tile that was folded away.
    const next = g.list[g.shelf.preview ?? 0];
    if (next) requestAnimationFrame(() => document.getElementById(next.id)?.focus());
  };

  const current = openId ? (byId.get(openId) ?? null) : null;
  const pos = current ? flat.findIndex((i) => i.id === current.id) : -1;
  const step = useCallback(
    (d: number) => {
      if (pos < 0 || total < 2) return;
      open(flat[(pos + d + total) % total].id);
    },
    [pos, total, flat, open],
  );

  return (
    <article className="gd od split">
      <header className="gd-head od-head split-head">
        <h1>Outfits</h1>
        <p className="gd-sub">{sub}</p>
        <label className="od-search">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.4" />
            <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          <span className="sr-only">Search the catalog</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="A name, Resonator or kind"
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        <SplitIndex
          label="Shelves"
          rows={groups.map((g) => ({ id: g.shelf.key, label: g.shelf.title, count: g.list.length }))}
          current={at}
          onJump={go}
        />
      </header>

      <div className="split-body">
        <div className="gd-chips-bar" ref={barRef}>
          <nav ref={rowRef} aria-label="Shelves" className="gd-chips">
            {groups.map((g) => (
              <a
                key={g.shelf.key}
                href={`#${g.shelf.key}`}
                data-gd={g.shelf.key}
                data-no-wipe=""
                aria-current={at === g.shelf.key ? "location" : undefined}
                className="gd-chip nf-focus"
                onClick={(e) => go(g.shelf.key, e)}
              >
                {g.shelf.title} <span className="od-chip-n">{g.list.length}</span>
              </a>
            ))}
          </nav>
        </div>

        <p className="sr-only" aria-live="polite">
          {searching ? `${total} ${total === 1 ? "piece matches" : "pieces match"} ${query.trim()}.` : ""}
        </p>

        {groups.length === 0 ? (
          <section className="gd-sec od-empty">
            <p>Nothing in the catalog matches “{query.trim()}”.</p>
            <button type="button" className="od-pill" onClick={() => setQuery("")}>
              Clear search
            </button>
          </section>
        ) : (
          groups.map((g) => {
            const { shelf, list } = g;
            const full = searching || !shelf.preview || opened.has(shelf.key);
            const shown = full ? list : list.slice(0, shelf.preview);
            const folded = list.length - shown.length;
            const [lead, ...rest] = shelf.key === "outfits" ? shown : [];
            return (
              <section key={shelf.key} className={`gd-sec od-shelf od-${shelf.shape}`}>
                <h2 id={shelf.key}>
                  {shelf.title} <span className="od-count">{list.length}</span>
                </h2>
                <p className="gd-intro">{shelf.blurb}</p>
                {lead ? (
                  <>
                    <Feature item={lead} newest={newest} onOpen={open} />
                    {rest.length > 0 && (
                      <ul className="od-grid od-grid-fits">
                        {rest.map((i) => (
                          <li key={i.id}>
                            <Tile item={i} onOpen={open} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <ul className="od-grid" id={`od-grid-${shelf.key}`}>
                    {shown.map((i) => (
                      <li key={i.id}>
                        <Tile item={i} onOpen={open} />
                      </li>
                    ))}
                  </ul>
                )}
                {folded > 0 && (
                  <button type="button" className="od-pill" aria-expanded={false} aria-controls={`od-grid-${shelf.key}`} onClick={() => unfold(g)}>
                    All {list.length}
                    <span className="sr-only"> {shelf.title.toLowerCase()}</span>
                  </button>
                )}
              </section>
            );
          })
        )}

        <footer className="gd-foot">
          <p>{stamp}</p>
        </footer>
      </div>

      <Sheet open={current !== null} onClose={close} label={current?.name ?? ""}>
        {current && <QuickLook item={current} pos={pos} total={total} onStep={step} />}
      </Sheet>
    </article>
  );
}

/** The newest outfit: its art across the column, then who, what and the price. */
function Feature({ item, newest, onOpen }: { item: Cosmetic; newest: string; onOpen: (id: string) => void }) {
  return (
    <button type="button" id={item.id} className="od-feature" aria-haspopup="dialog" onClick={() => onOpen(item.id)}>
      <span className="od-feature-art">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- static export; srcset of real downscales.
          <img
            src={item.image}
            srcSet={item.thumb ? `${item.thumb} 480w, ${item.image} 1280w` : undefined}
            sizes="(min-width: 1024px) 664px, 100vw"
            width={1280}
            height={720}
            alt=""
            fetchPriority="high"
            decoding="async"
          />
        ) : (
          <span className="od-noart">No official art yet</span>
        )}
      </span>
      <span className="od-feature-name">{item.name}</span>
      <span className="od-feature-for">for {item.character}</span>
      <Tags item={item} newest={newest} />
      <span className="od-price">{item.availability}</span>
    </button>
  );
}

function Tags({ item, newest }: { item: Cosmetic; newest?: string }) {
  return (
    <span className="od-tags">
      {item.isNew && <span className="gd-tag od-new">{newest ? `New in ${newest}` : "New"}</span>}
      <span className="gd-tag">{item.kind}</span>
      {item.versionShort && !(item.isNew && newest === item.versionShort) && <span className="gd-tag">{item.versionShort}</span>}
    </span>
  );
}

/** One piece: its art in a case, the name under it. */
function Tile({ item, onOpen }: { item: Cosmetic; onOpen: (id: string) => void }) {
  const initials = item.name
    .replace(/^Phantom:\s*/, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return (
    <button type="button" id={item.id} className="od-tile" aria-haspopup="dialog" onClick={() => onOpen(item.id)}>
      <span className="od-case">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- static export; the art is already small.
          <img src={item.thumb ?? item.image} alt="" loading="lazy" decoding="async" />
        ) : (
          <span className="od-initials" aria-hidden="true">
            {initials}
          </span>
        )}
        {item.isNew && <span className="od-new-dot">New</span>}
      </span>
      <span className="od-tile-name">{item.name}</span>
      <span className="od-tile-meta">{item.image ? item.character : `${item.character}, no art yet`}</span>
    </button>
  );
}

/** The quick look: the art, who it's for, how to get it, and steps through the shelf. */
function QuickLook({ item, pos, total, onStep }: { item: Cosmetic; pos: number; total: number; onStep: (d: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);

  // Each piece starts at the top of the sheet.
  useEffect(() => {
    ref.current?.closest("dialog")?.scrollTo({ top: 0 });
  }, [item.id]);

  // Arrow keys step while the sheet is open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onStep]);

  return (
    <div className="od-ql" ref={ref}>
      <div className="od-ql-art">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- quick-look art.
          <img key={item.id} src={item.image} alt={item.imageAlt} width={1280} height={720} decoding="async" />
        ) : (
          <span className="od-noart">No official art has been published for this one.</span>
        )}
      </div>
      <Tags item={{ ...item, versionShort: null }} />
      <p className="od-ql-for">
        For{" "}
        {item.characterSlug ? (
          <Link href={`/characters/${item.characterSlug}`} className="gd-link">
            {item.character}
          </Link>
        ) : (
          <b>{item.character}</b>
        )}
        {item.versionShort ? `, version ${item.versionShort}` : ""}.
      </p>
      <p className="od-ql-desc">{item.description}</p>
      <div className="sheet-rows">
        <div className="sheet-row">
          <b>How to get</b>
          <p>{item.availability}</p>
        </div>
        {item.sources.length > 0 && (
          <div className="sheet-row">
            <b>Sources</b>
            <p className="od-ql-sources">
              {item.sources.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="gd-link">
                  {s.host}
                </a>
              ))}
            </p>
          </div>
        )}
      </div>
      {item.image && <p className="od-ql-credit">Art: {item.imageCredit}</p>}
      {total > 1 && (
        <div className="od-steps">
          <button type="button" className="od-step" onClick={() => onStep(-1)} aria-label="Previous piece">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <span className="od-pos">{pos >= 0 ? `${pos + 1} of ${total}` : ""}</span>
          <button type="button" className="od-step" onClick={() => onStep(1)} aria-label="Next piece">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
