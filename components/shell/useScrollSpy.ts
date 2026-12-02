"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { chipScrollLeft, spyIndex } from "@/lib/guide";
import { makeFocusable, spyLine } from "@/lib/split-index";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The fixed desktop bar's height, from --bar-h (64 if it can't be read). */
export const barHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bar-h")) || 64;

/**
 * The section chips or a split-screen index: which section is lit as the page
 * scrolls, and a tap that scrolls its heading to just under the stuck chips.
 * `ids` are the headings' ids, in page order. `barRef` goes on the sticky chip
 * bar, `rowRef` on the chip row. With `deskBar`, from 1024px the line sits
 * under the fixed top bar instead, for split-screen pages that hide their
 * chips there. Shared by the guides, Events, Banners and the Resonator page.
 */
export default function useScrollSpy(ids: readonly string[], opts?: { deskBar?: boolean }) {
  const [at, setAt] = useState(ids[0] ?? "");
  const barRef = useRef<HTMLDivElement | null>(null);
  const rowRef = useRef<HTMLElement | null>(null);
  const lockUntil = useRef(0);
  const key = ids.join(" ");
  const deskBar = !!opts?.deskBar;

  const chipsBottom = () => barRef.current?.getBoundingClientRect().bottom ?? 0;

  // The lit chip, whenever the page scrolls or resizes. A tap holds its chip
  // while the page scrolls past the sections in between.
  useEffect(() => {
    const list = key ? key.split(" ") : [];
    // One query for the effect's life; its `matches` follows a resize across
    // 1024px. Pages without the desk line never ask.
    const desk = deskBar ? window.matchMedia("(min-width: 1024px)") : null;
    const spy = () => {
      if (Date.now() < lockUntil.current) return;
      const tops = list.map((id) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity);
      const onDesk = !!desk?.matches;
      const i = spyIndex({
        tops,
        // The bar is read only for the desk line; the chips' bottom only without it.
        line: spyLine({ chipsBottom: onDesk ? 0 : chipsBottom(), barH: onDesk ? barHeight() : 0, deskBar: onDesk }),
        scrollY: window.scrollY,
        viewH: window.innerHeight,
        docH: document.documentElement.scrollHeight,
      });
      setAt(list[i] ?? "");
    };
    spy();
    window.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("resize", spy);
    return () => {
      window.removeEventListener("scroll", spy);
      window.removeEventListener("resize", spy);
    };
  }, [key, deskBar]);

  // The chip row scrolls sideways to keep the lit chip in view. A chip's
  // data-gd lists every section it stands for.
  useEffect(() => {
    const r = rowRef.current;
    const chip = r?.querySelector<HTMLElement>(`[data-gd~="${at}"]`);
    if (!r || !chip) return;
    const left = chipScrollLeft({
      scrollLeft: r.scrollLeft,
      rowLeft: r.getBoundingClientRect().left,
      chipLeft: chip.getBoundingClientRect().left,
    });
    r.scrollTo({ left, behavior: reduced() ? "auto" : "smooth" });
  }, [at]);

  const go = useCallback((id: string, e: MouseEvent) => {
    const head = document.getElementById(id);
    if (!head) return; // the anchor does its own jump
    e.preventDefault();
    const still = reduced();
    lockUntil.current = Date.now() + (still ? 80 : 700);
    setAt(id);
    // The heading's scroll-margin-top (guide-select.css) lands it 14px under
    // the chips once they stick, the same place a link to #id lands.
    head.scrollIntoView({ block: "start", behavior: still ? "instant" : "smooth" });
    // Sections and panels (Events, Banners) don't take focus on their own.
    makeFocusable(head);
    head.focus({ preventScroll: true });
    // Next keeps its own history state through a replaceState with null.
    history.replaceState(null, "", `#${id}`);
  }, []);

  return { at, go, barRef, rowRef };
}
