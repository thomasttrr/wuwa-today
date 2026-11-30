"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { DOCK_PRIMARY, NAV_GROUPS, NAV_ITEMS, SEARCH_EVENT, isActiveHref } from "@/lib/nav";
import ServerClock from "./ServerClock";

// The palette and the index sheet mount on first open, out of every page's initial JS.
const CommandPalette = dynamic(() => import("./CommandPalette"));
const ChartIndex = dynamic(() => import("./ChartIndex"));

/* ⌘K on Apple devices, Ctrl K elsewhere. The static HTML says "Ctrl K";
   Apple visitors switch right after hydration, without a mismatch. */
const noopSubscribe = () => () => {};
const isApple = () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
const notApple = () => false;

const DOCK = NAV_ITEMS.filter((i) => DOCK_PRIMARY.includes(i.href));

/** Small line glyphs for the dock, drawn on a 24px grid at 1.6px. */
function Glyph({ name }: { name: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      {name === "/" && (
        <>
          <circle cx="12" cy="12" r="7.5" {...p} />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
          <path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3" {...p} />
        </>
      )}
      {name === "/banners" && <path d="M6 21V3.5M6 4h11.5l-2.6 4.2 2.6 4.3H6" {...p} />}
      {name === "/characters" && (
        <>
          <circle cx="12" cy="7.5" r="3.6" {...p} />
          <path d="M4.5 20.5c.9-4.2 3.9-6.6 7.5-6.6s6.6 2.4 7.5 6.6" {...p} />
        </>
      )}
      {name === "find" && (
        <>
          <circle cx="10.5" cy="10.5" r="6.5" {...p} />
          <path d="m20 20-4.6-4.6" {...p} />
        </>
      )}
      {name === "index" && <path d="M4 6h16M4 12h16M4 18h10" {...p} />}
    </svg>
  );
}

/**
 * The chart's chrome. Desktop (≥1024px, CSS decides): a rail with every
 * section grouped, Find, and server time. Phones: a top bar that scrolls
 * away, and a dock on the safe-area inset with Today, Banners, Characters,
 * Find and Index. The rail's ink mark slides to the current section.
 */
export default function ChartNav() {
  const pathname = usePathname();
  const groupsRef = useRef<HTMLDivElement>(null);
  const indexBtnRef = useRef<HTMLButtonElement>(null);
  const [find, setFind] = useState(false);
  const [index, setIndex] = useState(false);
  const [mark, setMark] = useState<{ y: number; h: number } | null>(null);
  const apple = useSyncExternalStore(noopSubscribe, isApple, notApple);
  const activeHref = NAV_ITEMS.find((i) => isActiveHref(pathname, i.href))?.href;

  useLayoutEffect(() => {
    const box = groupsRef.current;
    if (!box) return;
    const measure = () => {
      const a = box.querySelector<HTMLElement>('a[aria-current="page"]');
      setMark((prev) => {
        if (!a || a.offsetHeight === 0) return null;
        const next = { y: a.offsetTop, h: a.offsetHeight };
        return prev && prev.y === next.y && prev.h === next.h ? prev : next;
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setFind((v) => !v);
      }
    };
    const onSearch = () => {
      setIndex(false);
      setFind(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(SEARCH_EVENT, onSearch);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(SEARCH_EVENT, onSearch);
    };
  }, []);

  const closeIndex = useCallback(() => {
    setIndex(false);
    indexBtnRef.current?.focus();
  }, []);

  const kbd = apple ? "⌘K" : "Ctrl K";

  return (
    <>
      <header className="tc-top">
        <Link href="/" className="tc-brand" aria-label="WuWa Today, home">
          WuWa Today
        </Link>
        <ServerClock className="tc-top-clock" />
      </header>

      <nav className="tc-rail" aria-label="Sections">
        <Link href="/" className="tc-rail-brand">
          <b>WuWa Today</b>
          <span>Wuthering Waves, charted daily</span>
        </Link>
        <button type="button" className="tc-rail-find" onClick={() => setFind(true)}>
          <Glyph name="find" />
          <span>Find anything</span>
          <kbd>{kbd}</kbd>
        </button>
        <div className="tc-rail-groups" ref={groupsRef}>
          {mark && <span className="tc-rail-mark" aria-hidden="true" style={{ transform: `translateY(${mark.y}px)`, height: mark.h }} />}
          {NAV_GROUPS.map((g) => (
            <section key={g} aria-labelledby={`tc-g-${g.replace(/\W+/g, "-")}`}>
              <h2 id={`tc-g-${g.replace(/\W+/g, "-")}`}>{g}</h2>
              <ul>
                {NAV_ITEMS.filter((i) => i.group === g).map((i) => (
                  <li key={i.href}>
                    <Link href={i.href} aria-current={i.href === activeHref ? "page" : undefined}>
                      {i.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <ServerClock className="tc-rail-clock" />
      </nav>

      <nav className="tc-dock" aria-label="Quick">
        {DOCK.map((i) => (
          <Link key={i.href} href={i.href} aria-current={i.href === activeHref ? "page" : undefined}>
            <Glyph name={i.href} />
            <span>{i.short ?? i.label}</span>
          </Link>
        ))}
        <button type="button" onClick={() => setFind(true)}>
          <Glyph name="find" />
          <span>Find</span>
        </button>
        <button
          ref={indexBtnRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={index}
          className={activeHref && !DOCK_PRIMARY.includes(activeHref) ? "is-current" : undefined}
          onClick={() => setIndex(true)}
        >
          <Glyph name="index" />
          <span>Index</span>
        </button>
      </nav>

      {find && <CommandPalette onClose={() => setFind(false)} />}
      {index && <ChartIndex pathname={pathname} onClose={closeIndex} />}
    </>
  );
}
