"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { LiveArt, useArtHold } from "@/components/art/LiveArt";
import { SERVER_OPTIONS } from "@/lib/dates";
import { hashId, samePageHash } from "@/lib/hash";
import type { ShellArt } from "@/lib/hero";
import { menuGroups, menuSearch } from "@/lib/menu";
import { NAV_ITEMS, navLabel } from "@/lib/nav";
import type { SearchItem } from "@/lib/search";
import useServerRegion from "../useServerRegion";
import { prefersReducedMotion } from "./Dock";
import Icon from "./DockIcons";
import InstallRow from "./InstallRow";
import { ResetChip } from "./TopBar";

/* /search-index.json, fetched once on the first open. */
let indexLoad: Promise<SearchItem[]> | null = null;
function loadIndex(): Promise<SearchItem[]> {
  indexLoad ??= fetch("/search-index.json")
    .then((r) => (r.ok ? (r.json() as Promise<SearchItem[]>) : []))
    .catch(() => {
      indexLoad = null; // try again next open
      return [];
    });
  return indexLoad;
}

/* A spot on the page you're on. router.push and Link move the hash without a
   hashchange, and the pages that open a row or a tab from the hash listen for
   one. Next keeps its own history through pushState. */
function jumpHere(hash: string) {
  const oldURL = location.href;
  if (location.hash !== hash) history.pushState(null, "", hash);
  document.getElementById(hashId())?.scrollIntoView({ block: "start" });
  window.dispatchEvent(new HashChangeEvent("hashchange", { oldURL, newURL: location.href }));
}

/** Ctrl K / ⌘K opens the menu with the search box focused. The Shell owns the
 *  menu's state, so it mounts this. */
export function useMenuShortcut(openWithSearch: () => void) {
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      openWithSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openWithSearch]);
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';
const CLOSE_MS = 260;

/** Where the hero's render sits on the menu's right edge, from its tile
 *  framing (the prototype's artX/artY and deskArtX/deskArtY). Phone art is
 *  560px wide, anchored 116px from the right; desktop art 760px, 380px from
 *  the right. */
function artStyle(art: ShellArt): CSSProperties {
  const phone = 560 / art.tw;
  const desk = 760 / art.tw;
  return {
    "--pm-ax": `${Math.round(-(24 - art.tx) * phone)}px`,
    "--pm-ay": `${Math.round(200 - (24 - art.ty) * phone)}px`,
    "--pm-dax": `${Math.round(-(24 - art.tx) * desk)}px`,
    "--pm-day": `${Math.round(170 - (24 - art.ty) * desk)}px`,
  } as CSSProperties;
}

type Phase = "closed" | "open" | "closing";

/**
 * The pause menu: fills the screen in the current character's colour, every
 * page as a big slanted word, search on top. Esc or Close shuts it and hands
 * focus back to the Menu button.
 */
export default function PauseMenu({
  open,
  withSearch,
  onClose,
  version,
  art,
  returnFocusTo,
}: {
  open: boolean;
  withSearch: boolean;
  onClose(): void;
  version: string;
  art: ShellArt | null;
  returnFocusTo: RefObject<HTMLElement | null>;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { region, setRegion } = useServerRegion();
  const [phase, setPhase] = useState<Phase>("closed");
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<SearchItem[]>([]);
  const [origin, setOrigin] = useState<CSSProperties>({});
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // The open Menu covers the page: the page's animated art holds still behind it.
  useArtHold(phase !== "closed");

  // Open: grow from the Menu button; close: shrink back into it, then hand
  // focus back to it. phaseRef is the last committed phase.
  const phaseRef = useRef<Phase>("closed");
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    if (open) {
      const start = () => {
        const r = returnFocusTo.current?.getBoundingClientRect();
        if (r) setOrigin({ "--mx": `${r.left + r.width / 2}px`, "--my": `${r.top + r.height / 2}px` } as CSSProperties);
        setPhase("open");
      };
      start();
      loadIndex().then(setIndex);
      return;
    }
    if (phaseRef.current === "closed") return;
    const finish = () => {
      // A page change may already have moved focus to its heading: keep it there.
      const a = document.activeElement;
      const lost = !a || a === document.body || !!rootRef.current?.contains(a);
      setPhase("closed");
      setQuery("");
      if (lost) returnFocusTo.current?.focus();
    };
    if (prefersReducedMotion()) {
      finish();
      return;
    }
    const shrink = () => setPhase("closing");
    shrink();
    const timer = setTimeout(finish, CLOSE_MS);
    return () => clearTimeout(timer);
  }, [open, returnFocusTo]);

  // First focus: Close, or the search box when opened by search (Ctrl K).
  useEffect(() => {
    if (phase !== "open") return;
    (withSearch ? searchRef.current : closeRef.current)?.focus();
  }, [phase, withSearch]);

  // Ctrl K while open goes to the search box.
  useEffect(() => {
    if (phase !== "open") return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  // The page behind doesn't scroll while the menu is up.
  useEffect(() => {
    if (phase === "closed") return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, [phase]);

  const pages = useMemo<SearchItem[]>(
    () => NAV_ITEMS.map((i) => ({ kind: "page", label: navLabel(i, version), href: i.href, hint: i.hint })),
    [version],
  );
  const groups = useMemo(() => menuGroups(version), [version]);
  const found = useMemo(() => menuSearch([...pages, ...index], query), [pages, index, query]);

  const go = useCallback(
    (href: string) => {
      onClose();
      const hash = samePageHash(href, pathname);
      if (hash === null) router.push(href);
      else jumpHere(hash);
    },
    [onClose, pathname, router],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key !== "Tab" || !rootRef.current) return;
    // Tab stays inside the menu.
    const els = [...rootRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (els.length === 0) return;
    const first = els[0];
    const last = els[els.length - 1];
    // Focus on the menu itself (a click on its background): Tab goes in.
    if (document.activeElement === rootRef.current) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  if (phase === "closed") return null;

  const rowLink = (href: string, label: string, size: "big" | "small" | "find", key: string, i: number) => {
    const here = href === pathname;
    return (
      <Link
        key={key}
        href={href}
        className={`pm-item pm-${size} sh-focus${here ? " here" : ""}`}
        style={{ animationDelay: `${120 + i * 20}ms` }}
        aria-current={here ? "page" : undefined}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          const hash = samePageHash(href, pathname);
          if (here || hash !== null) e.preventDefault(); // the page you're on: just close
          onClose();
          if (hash !== null) jumpHere(hash);
        }}
      >
        <span className="pm-slab">
          <span className="pm-word">{label}</span>
        </span>
      </Link>
    );
  };

  let n = 0;
  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      // A click on the menu's background focuses the menu, not the page
      // behind it, so Esc and the Tab trap keep working.
      tabIndex={-1}
      className={`pm ${phase === "closing" ? "pm-closing" : "pm-opening"}`}
      style={origin}
      onKeyDown={onKeyDown}
    >
      {art && (
        <div className="pm-art-mask" aria-hidden="true">
          {/* Rank 1: the Menu's character moves, the page's holds still behind it. */}
          <LiveArt rig={art.live ?? null} rank={1} className="pm-art" style={artStyle(art)}>
            {/* eslint-disable-next-line @next/next/no-img-element -- full-body render placed in CSS; export is unoptimized. */}
            <img src={art.src} srcSet={art.srcSet} sizes="(min-width: 1024px) 760px, 560px" alt="" decoding="async" fetchPriority="low" draggable={false} />
          </LiveArt>
        </div>
      )}
      <div className="pm-scroll">
        <label className="pm-qbox">
          <Icon name="search" size={20} stroke={2.6} />
          <input
            ref={searchRef}
            className="pm-q"
            type="search"
            placeholder="Search pages and Resonators"
            aria-label="Search pages and Resonators"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && found.top) {
                e.preventDefault();
                go(found.top.href);
              }
            }}
          />
        </label>

        {query.trim() ? (
          <nav className="pm-nav" aria-label="Search results">
            {found.groups.map((g) => (
              <div key={g.kind} className="pm-group">
                <h2 className="pm-head">{g.title}</h2>
                {g.items.map((it) => rowLink(it.href, it.label, "find", `${it.kind}:${it.href}:${it.label}`, n++))}
              </div>
            ))}
            {found.empty && (
              <p className="pm-empty" role="status">
                {found.empty}
              </p>
            )}
          </nav>
        ) : (
          <nav className="pm-nav" aria-label="All pages">
            {groups.map((g) => (
              <div key={g.group} className="pm-group">
                <h2 className="pm-head">{g.group}</h2>
                {g.items.map((it) => rowLink(it.href, it.label, g.group === "Live" ? "big" : "small", it.href, n++))}
              </div>
            ))}
            <div className="pm-group pm-server-group">
              <h2 className="pm-head">Game server</h2>
              <div className="pm-server" role="group" aria-label="Game server">
                {SERVER_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className="pm-server-btn sh-focus"
                    aria-pressed={region === opt.id}
                    onClick={() => setRegion(opt.id)}
                  >
                    {opt.id === "asia" ? "Asia / SEA" : opt.label}
                  </button>
                ))}
              </div>
            </div>
            <InstallRow />
          </nav>
        )}
      </div>
      <div className="pm-foot">
        <ResetChip className="pm-reset" />
        <button ref={closeRef} type="button" className="pm-close sh-focus" aria-label="Close menu" onClick={onClose}>
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
