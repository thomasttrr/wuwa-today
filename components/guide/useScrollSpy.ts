"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { chipScrollLeft, spyIndex } from "@/lib/guide";

const LINE = 40; // a heading counts as reached this far under the chips

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The section chips: which one is lit as the page scrolls, and a tap that
 * scrolls its heading to just under the stuck chips. `ids` are the headings' ids,
 * in page order. `barRef` goes on the sticky chip bar, `rowRef` on the chip row.
 */
export default function useScrollSpy(ids: readonly string[]) {
  const [at, setAt] = useState(ids[0] ?? "");
  const barRef = useRef<HTMLDivElement | null>(null);
  const rowRef = useRef<HTMLElement | null>(null);
  const lockUntil = useRef(0);
  const key = ids.join(" ");

  const chipsBottom = () => barRef.current?.getBoundingClientRect().bottom ?? 0;

  // The lit chip, whenever the page scrolls or resizes. A tap holds its chip
  // while the page scrolls past the sections in between.
  useEffect(() => {
    const list = key ? key.split(" ") : [];
    const spy = () => {
      if (Date.now() < lockUntil.current) return;
      const tops = list.map((id) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity);
      const i = spyIndex({
        tops,
        line: chipsBottom() + LINE,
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
  }, [key]);

  // The chip row scrolls sideways to keep the lit chip in view.
  useEffect(() => {
    const r = rowRef.current;
    const chip = r?.querySelector<HTMLElement>(`[data-gd="${at}"]`);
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
    head.focus({ preventScroll: true });
    // Next keeps its own history state through a replaceState with null.
    history.replaceState(null, "", `#${id}`);
  }, []);

  return { at, go, barRef, rowRef };
}
