"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { NAV_GROUPS, NAV_ITEMS, SEARCH_EVENT, isActiveHref } from "@/lib/nav";
import ServerClock from "./ServerClock";
import ThemeSwitch from "./ThemeSwitch";

/**
 * Index — every section, grouped, as a full-height sheet over the page
 * (phones). Native <dialog>: focus is trapped, Esc closes, the page behind
 * is inert and doesn't scroll.
 */
export default function ChartIndex({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="tc-index"
      aria-labelledby="tc-index-h"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="tc-index-box">
        <div className="tc-index-head">
          <h2 id="tc-index-h">Index</h2>
          <button type="button" className="tc-index-close" onClick={onClose}>
            Close
          </button>
        </div>
        <button type="button" className="tc-index-find" onClick={() => window.dispatchEvent(new Event(SEARCH_EVENT))}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="m20 20-4.6-4.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          Find a Resonator, weapon, event or term
        </button>
        <div className="tc-index-groups">
          {NAV_GROUPS.map((g) => (
            <section key={g} aria-label={g}>
              <h3>{g}</h3>
              <ul>
                {NAV_ITEMS.filter((i) => i.group === g).map((i) => (
                  <li key={i.href}>
                    <Link href={i.href} onClick={onClose} aria-current={isActiveHref(pathname, i.href) ? "page" : undefined}>
                      <span className="tc-index-label">{i.label}</span>
                      <span className="tc-index-hint">{i.hint}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="tc-index-foot">
          <ThemeSwitch />
          <ServerClock className="tc-index-clock" />
        </div>
      </div>
    </dialog>
  );
}
