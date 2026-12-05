"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { DOCK, dockSlot } from "@/lib/nav";
import Icon from "./DockIcons";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Tapping the page you're already on takes you to its top. */
function toTop(e: MouseEvent) {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "instant" : "smooth" });
}

/**
 * The five dock pages plus Menu, as a list of slots. Shared by the phone
 * dock (icon over word) and the desktop bar (icon beside word); `className`
 * picks the look. Pages outside the dock light up Menu.
 */
export function DockSlots({
  onMenu,
  menuOpen,
  slotClass,
  iconSize,
  compact,
}: {
  onMenu(): void;
  menuOpen: boolean;
  slotClass: string;
  iconSize: number;
  /** The phone dock: short labels, and taps switch at once (no wipe). */
  compact?: boolean;
}) {
  const pathname = usePathname();
  const slot = dockSlot(pathname);
  const menuOn = menuOpen || slot === "menu";
  return (
    <>
      {DOCK.map((d) => {
        const here = pathname === d.href;
        const on = !menuOpen && slot === d.href;
        return (
          <Link
            key={d.href}
            href={d.href}
            data-no-wipe=""
            className={`${slotClass} sh-focus${on ? " on" : ""}`}
            aria-current={here ? "page" : on ? "true" : undefined}
            onClick={here ? toTop : undefined}
          >
            <Icon name={d.dock!} size={iconSize} />
            <span className="sh-word">{compact ? (d.short ?? d.label) : d.label}</span>
          </Link>
        );
      })}
      {/* Without JavaScript, Menu jumps to the footer's page index. */}
      <a
        href="#site-index"
        className={`${slotClass} sh-focus${menuOn ? " on" : ""}`}
        aria-haspopup="dialog"
        aria-expanded={menuOpen}
        onClick={(e) => {
          e.preventDefault();
          onMenu();
        }}
      >
        <Icon name="menu" size={iconSize} />
        <span className="sh-word">Menu</span>
      </a>
    </>
  );
}

/** Phone dock (under 1024px): a white pill fixed to the bottom. */
export default function Dock({ onMenu, menuOpen }: { onMenu(): void; menuOpen: boolean }) {
  return (
    <nav className="sh-dock" aria-label="Main">
      <DockSlots onMenu={onMenu} menuOpen={menuOpen} slotClass="sh-slot" iconSize={22} compact />
    </nav>
  );
}
