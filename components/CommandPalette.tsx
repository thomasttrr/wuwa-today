"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getThemeMode, setThemeMode, type ThemeMode } from "@/lib/theme-mode";
import { NAV_ITEMS } from "@/lib/nav";
import { defaultGroups, searchGrouped, type SearchItem, type SearchKind } from "@/lib/search";

const PAGE_ITEMS: SearchItem[] = NAV_ITEMS.map((i) => ({ kind: "page", label: i.label, href: i.href, hint: i.hint }));

/* The full index (Resonators, guides, events, weapons, echo sets, outfits,
   glossary) loads once per visit, on first open. */
let indexPromise: Promise<SearchItem[]> | null = null;
function loadIndex() {
  indexPromise ??= fetch("/search-index.json")
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<SearchItem[]>;
    })
    .catch((e) => {
      indexPromise = null;
      throw e;
    });
  return indexPromise;
}

const GLYPH: Partial<Record<SearchKind, string>> = {
  action: "◐",
  guide: "¶",
  event: "◷",
  outfit: "◇",
  term: "Aa",
};

export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState<SearchItem[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const retry = useCallback(() => {
    setLoadError(false);
    loadIndex().then(setIndex, () => setLoadError(true));
  }, []);
  useEffect(() => {
    let live = true;
    loadIndex().then(
      (c) => live && setIndex(c),
      () => live && setLoadError(true),
    );
    return () => {
      live = false;
    };
  }, []);
  const router = useRouter();
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);

  // Appearance toggle as a command: label reflects the mode you'd switch to.
  // `mode` never changes while the palette is open.
  const [mode] = useState<ThemeMode>(() => (typeof document === "undefined" ? "resonance" : getThemeMode()));
  const items = useMemo(() => {
    const themeAction: SearchItem = {
      kind: "action",
      label: mode === "dark" ? "Switch to Element appearance" : "Switch to Neutral appearance",
      href: "#theme",
      hint: "Appearance · theme element neutral dark",
    };
    return PAGE_ITEMS.concat(index ?? [], [themeAction]);
  }, [index, mode]);

  const groups = useMemo(() => (q.trim() ? searchGrouped(items, q) : defaultGroups(items)), [q, items]);
  const results = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  // Index of each group's first option in `results` (keyboard order).
  const starts = useMemo(
    () => groups.reduce<number[]>((acc, _g, i) => acc.concat(i === 0 ? 0 : acc[i - 1] + groups[i - 1].items.length), []),
    [groups],
  );

  useEffect(() => {
    const d = dialogRef.current;
    if (d && !d.open) d.showModal();
  }, []);

  // Keep the highlighted option in view while arrowing through a long list.
  useEffect(() => {
    document.getElementById(`rs-opt-${sel}`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  const go = useCallback(
    (item: SearchItem | undefined) => {
      if (!item) return;
      onClose();
      if (item.kind === "action") {
        setThemeMode(getThemeMode() === "dark" ? "resonance" : "dark");
        return;
      }
      const [path, hash] = item.href.split("#");
      if (hash && path === pathname) {
        // Same page: set the hash so the page's own hashchange handlers run
        // (outfit runway, event cards) and the browser scrolls to it.
        window.location.hash = hash;
        return;
      }
      router.push(item.href);
    },
    [onClose, router, pathname],
  );

  return (
    <dialog
      ref={dialogRef}
      className="rs-palette"
      aria-label="Search"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="rs-palette-box">
        <div className="rs-palette-field">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            autoFocus
            value={q}
            placeholder="Search Resonators, events, weapons, terms"
            aria-label="Search"
            role="combobox"
            aria-expanded="true"
            aria-controls="rs-palette-list"
            aria-activedescendant={results[sel] ? `rs-opt-${sel}` : undefined}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setSel((s) => Math.min(s + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setSel((s) => Math.max(s - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                go(results[sel]);
              }
            }}
          />
          <kbd>Esc</kbd>
        </div>
        <div id="rs-palette-list" role="listbox" aria-label="Results" className="rs-palette-list">
          {loadError && (
            <p className="rs-palette-empty">
              Couldn&apos;t load search. Check your connection and{" "}
              <button type="button" className="rs-palette-retry" onClick={retry}>try again</button>.
            </p>
          )}
          {!index && !loadError && <p className="rs-palette-empty">Loading search…</p>}
          {results.length === 0 && index && <p className="rs-palette-empty">No matches. Try a Resonator, event or weapon name.</p>}
          {groups.map((g, gi) => (
            <div key={g.kind} role="group" aria-labelledby={`rs-grp-${g.kind}`} className="rs-palette-group">
              <p id={`rs-grp-${g.kind}`} className="rs-palette-group-h" aria-hidden="true">
                {g.title}
              </p>
              {g.items.map((r, j) => {
                const i = starts[gi] + j;
                return (
                  <div
                    key={`${r.kind}:${r.href}:${r.label}`}
                    id={`rs-opt-${i}`}
                    role="option"
                    aria-selected={i === sel}
                    className="rs-palette-opt"
                    style={r.color ? ({ "--opt": r.color } as React.CSSProperties) : undefined}
                    onMouseMove={() => setSel(i)}
                    onClick={() => go(r)}
                  >
                    {r.image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- tiny 32px thumb in a client-only dialog; export is unoptimized.
                      <img src={r.image} alt="" width={32} height={32} loading="lazy" />
                    ) : (
                      <span className="rs-palette-glyph" aria-hidden="true">{GLYPH[r.kind] ?? "→"}</span>
                    )}
                    <span className="rs-palette-text">
                      <span className="rs-palette-label">{r.label}</span>
                      <span className="rs-palette-hint">{r.hint}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </dialog>
  );
}
