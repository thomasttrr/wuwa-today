"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { analyticsRoute } from "@/lib/analytics";
import { HERO_EVENT, HERO_KEY, readPick, type HeroChar, type HeroPhase } from "@/lib/hero";
import { pageName } from "@/lib/nav";
import { menuOnPage, type MenuState } from "@/lib/menu";
import { watchFooterHeight } from "@/lib/split-index";
import { arriveTrail, HOME_Y_KEY, parseHomeY } from "@/lib/trail";
import Dock from "./Dock";
import OfflineStrip from "./OfflineStrip";
import PauseMenu, { useMenuShortcut } from "./PauseMenu";
import { SITE_SEARCH_EVENT } from "./site-search";
import TopBar from "./TopBar";
import { backNav, readTrail, writeTrail } from "./useTrail";
import Wipe from "./Wipe";

function readStore(kind: "local" | "session", key: string): string | null {
  try {
    return (kind === "local" ? window.localStorage : window.sessionStorage).getItem(key);
  } catch {
    return null;
  }
}

function writeSession(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // storage unavailable: Home opens at the top
  }
}

/** The Menu link on screen: the dock's on phones, the top bar's on desktop. */
function menuLink(): HTMLElement | null {
  const links = document.querySelectorAll<HTMLElement>('a[href="#site-index"][aria-haspopup]:not(.sh-search)');
  return [...links].find((el) => el.getClientRects().length > 0) ?? null;
}

/** What Back calls this page: its nav name, else its heading, else its title. */
function currentLabel(pathname: string, version: string): string {
  const nav = pageName(pathname, version);
  if (nav) return nav;
  const h1 = document.querySelector("main h1")?.textContent?.replace(/\s+/g, " ").trim();
  if (h1) return h1;
  return document.title.split(" | ")[0] || "Back";
}

/**
 * Everything around the page: the top bar, the dock, the pause menu and the
 * colour wipe. It colours the site from the hero pick (`--el` on <html>),
 * keeps the back trail and Home's place, and moves focus to the new page's
 * heading after a page change.
 */
export default function Shell({
  version,
  hero,
  builtAt,
}: {
  version: string;
  hero: { phases: HeroPhase[]; cast: HeroChar[] };
  /** When this page was built: the offline strip says it's as of then. */
  builtAt: number;
}) {
  const pathname = usePathname();

  // Pages you've visited open with no signal (public/sw.js). Production
  // only: in dev it would serve stale pages over hot reloads.
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // no worker: the site works as before, online only
      });
    }
  }, []);

  // Cookieless visit counts (app/layout.tsx loads Vercel's script): one
  // pageview per page, the first included, as @vercel/analytics/next does.
  useEffect(() => {
    window.va?.("pageview", { route: analyticsRoute(pathname), path: pathname });
  }, [pathname]);

  // The character's colour, site-wide: the saved pick, then each switch on Home.
  const [pick, setPick] = useState<number | null>(null);
  useEffect(() => {
    const load = () => setPick(readPick(readStore("local", HERO_KEY), hero.cast, hero.phases, Date.now()));
    load();
    const onHero = (e: Event) => {
      const i = (e as CustomEvent<{ index?: unknown }>).detail?.index;
      if (typeof i === "number" && Number.isInteger(i) && i >= 0 && i < hero.cast.length) setPick(i);
    };
    window.addEventListener(HERO_EVENT, onHero);
    return () => window.removeEventListener(HERO_EVENT, onHero);
  }, [hero]);
  const char = pick === null ? null : (hero.cast[pick] ?? null);
  useEffect(() => {
    if (char) document.documentElement.style.setProperty("--el", char.color);
  }, [char]);

  // Desktop split pages size their section by the footer (app/select.css).
  useEffect(() => {
    const footer = document.querySelector<HTMLElement>("footer.ft");
    if (!footer || typeof ResizeObserver === "undefined") return;
    return watchFooterHeight(footer, document.documentElement, ResizeObserver);
  }, []);

  // The menu belongs to the page it was opened on: a page change closes it.
  const [menu, setMenu] = useState<MenuState>({ open: false, search: false, path: "" });
  const menuOpen = menu.open && menu.path === pathname;
  const returnTo = useRef<HTMLElement | null>(null);
  const toggleMenu = useCallback(() => {
    returnTo.current = menuLink();
    setMenu((m) => ({ open: !(m.open && m.path === pathname), search: false, path: pathname }));
  }, [pathname]);
  const openSearch = useCallback((opener?: HTMLElement | null) => {
    const a = opener ?? document.activeElement;
    // Already open: the menu moves focus to its own search box.
    if (!(a instanceof HTMLElement && a.closest(".pm"))) {
      returnTo.current = a instanceof HTMLElement && a !== document.body ? a : menuLink();
    }
    setMenu({ open: true, search: true, path: pathname });
  }, [pathname]);
  const closeMenu = useCallback(() => setMenu((m) => ({ ...m, open: false })), []);
  useMenuShortcut(openSearch);
  // A page's own Search button (the 404) asks for the menu's search.
  useEffect(() => {
    const onAsk = (e: Event) => openSearch((e as CustomEvent<{ opener?: HTMLElement }>).detail?.opener);
    window.addEventListener(SITE_SEARCH_EVENT, onAsk);
    return () => window.removeEventListener(SITE_SEARCH_EVENT, onAsk);
  }, [openSearch]);

  // Where you were: the last scroll position, and whether a dock tap is
  // taking you Home.
  const lastY = useRef(0);
  const homeFromDock = useRef(false);
  useEffect(() => {
    const onScroll = () => {
      lastY.current = window.scrollY;
    };
    onScroll();
    const onClick = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
      homeFromDock.current = !!a && a.getAttribute("href") === "/" && !!a.closest(".sh-dock, .sh-bar, .sh-desk");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  // Each page change. A layout effect, so the trail is written before the
  // top bar's back pill reads it, and lastY is still the old page's (the
  // scroll events for the new page haven't fired yet).
  const prev = useRef<{ path: string; label: string } | null>(null);
  const restoreY = useRef<number | null>(null);
  useLayoutEffect(() => {
    const from = prev.current;
    if (from && from.path !== pathname) {
      const y = lastY.current;
      // A Back tap already took its step off the trail.
      if (!backNav.pending) {
        writeTrail(arriveTrail(readTrail(), { href: from.path, label: from.label, scrollY: y }, pathname));
      }
      // A menu left open on the old page (the browser's Back) stays shut.
      const shut = () => setMenu((m) => menuOnPage(m, pathname));
      shut();
      if (from.path === "/") writeSession(HOME_Y_KEY, String(Math.round(y)));
      restoreY.current = pathname === "/" && homeFromDock.current ? parseHomeY(readStore("session", HOME_Y_KEY)) : null;
      const h1 = document.querySelector<HTMLElement>("main h1");
      if (h1) {
        h1.tabIndex = -1;
        h1.focus({ preventScroll: true });
      }
    }
    homeFromDock.current = false;
    prev.current = { path: pathname, label: currentLabel(pathname, version) };
  }, [pathname, version]);

  // Home's place goes back on after Next.js has put the page at the top (its
  // scroll runs in a layout effect; passive effects come after all of those).
  useEffect(() => {
    const y = restoreY.current;
    restoreY.current = null;
    if (y !== null) window.scrollTo({ top: y, behavior: "instant" });
  }, [pathname]);

  return (
    <>
      <TopBar onMenu={toggleMenu} onSearch={openSearch} menuOpen={menuOpen} />
      <Dock onMenu={toggleMenu} menuOpen={menuOpen} />
      <PauseMenu
        open={menuOpen}
        withSearch={menu.search}
        onClose={closeMenu}
        version={version}
        art={char?.art ?? null}
        returnFocusTo={returnTo}
      />
      <Wipe version={version} />
      <OfflineStrip builtAt={builtAt} />
    </>
  );
}
