"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { nextDailyReset } from "@/lib/dates";
import { dockSlot, hasBand } from "@/lib/nav";
import useNow from "../useNow";
import useServerRegion from "../useServerRegion";
import BackPill from "./BackPill";
import { DockSlots } from "./Dock";
import Icon from "./DockIcons";
import useTrail from "./useTrail";

const pad = (n: number) => String(n).padStart(2, "0");
/** "7h 05m", or "1d 3h" past a day (the prototype's short()). */
function short(ms: number): string {
  if (ms <= 0) return "now";
  const d = Math.floor(ms / 864e5);
  const h = Math.floor(ms / 36e5) % 24;
  const m = Math.floor(ms / 6e4) % 60;
  return d ? `${d}d ${h}h` : `${h}h ${pad(m)}m`;
}

/** "NA reset in 7h 05m". The static HTML says "Daily reset" until the clock
 *  and stored server region mount, so SSR never mismatches or shows stale time.
 *  In the top bar, tapping opens the Menu's labeled Game server picker instead
 *  of silently changing server on an accidental tap. */
export function ResetChip({ className, onOpenMenu }: { className: string; onOpenMenu?: () => void }) {
  const now = useNow(30_000);
  const { region, option } = useServerRegion();
  const ready = now !== null && region !== null;
  const left = ready ? nextDailyReset(option.offsetHours, now).getTime() - now.getTime() : null;
  const text = left === null ? "Daily reset" : `${option.short} reset in ${short(left)}`;

  if (!onOpenMenu) {
    return <span className={className}>{text}</span>;
  }

  return (
    <button
      type="button"
      className={`${className} sh-focus`}
      onClick={onOpenMenu}
      title={ready ? `Server: ${option.label}. Open menu to change server` : "Daily reset"}
      aria-label={
        left === null
          ? "Daily reset. Open menu to choose server"
          : `Server: ${option.label}. Daily reset in ${short(left)}. Open menu to change server`
      }
    >
      {text}
    </button>
  );
}

/** Slides the phone bar away on scroll down, back on scroll up (the
 *  prototype's barY: hide past 640px, show on a 6px scroll up). Pages with
 *  the colour band keep it, so their sticky headings have a bar above. */
function useBarHidden(enabled: boolean): boolean {
  const [hidden, setHidden] = useState(false);
  // Leaving or entering a band page shows the bar again, so a bar hidden on
  // Home doesn't stay hidden at the top of the next page.
  const [wasEnabled, setWasEnabled] = useState(enabled);
  if (wasEnabled !== enabled) {
    setWasEnabled(enabled);
    setHidden(false);
  }
  const last = useRef(0);
  useEffect(() => {
    if (!enabled) return;
    last.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const prev = last.current;
      last.current = y;
      setHidden((h) => (!h && y > 640 && y > prev + 2 ? true : h && (y < prev - 6 || y <= 640) ? false : h));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [enabled]);
  return enabled && hidden;
}

const subscribeNothing = () => () => {};
/** "⌘K" on a Mac, "Ctrl K" elsewhere (and in the static HTML). */
function useShortcutLabel(): string {
  return useSyncExternalStore(
    subscribeNothing,
    () => (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? "⌘K" : "Ctrl K"),
    () => "Ctrl K",
  );
}

function Logo() {
  return (
    <Link href="/" className="sh-pill sh-focus">
      <span className="sh-disc">W</span>WuWa Today
    </Link>
  );
}

/**
 * Phone (under 1024px): the WuWa Today pill on dock pages, the back pill
 * everywhere else, and the reset chip. Desktop: one 64px black bar with the
 * logo, the five pages and Menu, search and the reset chip.
 */
export default function TopBar({
  onMenu,
  onSearch,
  menuOpen = false,
}: {
  onMenu(): void;
  onSearch(opener?: HTMLElement): void;
  menuOpen?: boolean;
}) {
  const pathname = usePathname();
  const onDock = dockSlot(pathname) === pathname;
  const { back, goBack } = useTrail();
  const band = hasBand(pathname);
  const hidden = useBarHidden(!band);
  const shortcut = useShortcutLabel();

  return (
    <>
      {band && <div className="sh-band" aria-hidden="true" />}
      <div className="sh-bar" data-hidden={hidden}>
        {onDock ? <Logo /> : <BackPill back={back} onBack={goBack} />}
        <ResetChip className="sh-reset" onOpenMenu={onMenu} />
      </div>

      <header className="sh-desk">
        <Logo />
        <nav className="sh-nav" aria-label="Main">
          <DockSlots onMenu={onMenu} menuOpen={menuOpen} slotClass="sh-dslot" iconSize={18} />
        </nav>
        {/* Without JavaScript, search jumps to the footer's page index, like Menu. */}
        <a
          href="#site-index"
          className="sh-search sh-focus"
          aria-haspopup="dialog"
          onClick={(e) => {
            e.preventDefault();
            onSearch(e.currentTarget);
          }}
        >
          <Icon name="search" size={18} stroke={2.6} />
          <span className="sh-search-label">Search pages and Resonators</span>
          <span className="sh-kbd" aria-hidden="true">
            {shortcut}
          </span>
        </a>
        <ResetChip className="sh-reset sh-reset-desk" onOpenMenu={onMenu} />
      </header>
    </>
  );
}
