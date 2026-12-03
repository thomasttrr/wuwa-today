"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { watchHeadHeight, type IndexRow } from "@/lib/split-index";

/**
 * The index at the foot of a split-screen page's left half (desktop only; the
 * Split screen section of app/select.css hides it below 1024px). Rows are
 * links that jump to a section (a nav), or, with `onPick`, toggle buttons
 * that pick a view (a group: filters aren't navigation).
 */
export default function SplitIndex({
  label,
  rows,
  current,
  onJump,
  onPick,
}: {
  label: string;
  rows: readonly IndexRow[];
  current: string | null;
  onJump?: (id: string, e: MouseEvent<HTMLAnchorElement>) => void;
  onPick?: (id: string) => void;
}) {
  // Every split page's left half holds one index: it tells the half how tall it is.
  const ref = useRef<HTMLElement & HTMLDivElement>(null);
  useEffect(() => {
    const head = ref.current?.closest<HTMLElement>(".split-head");
    if (!head || typeof ResizeObserver === "undefined") return;
    return watchHeadHeight<HTMLElement>(head, ResizeObserver);
  }, []);
  const list = rows.map((r) => {
    const inner = (
      <>
        <span>{r.label}</span>
        {typeof r.count === "number" && <small>{r.count}</small>}
      </>
    );
    return onPick ? (
      <button key={r.id} type="button" className="split-row nf-focus" aria-pressed={current === r.id} onClick={() => onPick(r.id)}>
        {inner}
      </button>
    ) : (
      <a
        key={r.id}
        href={`#${r.id}`}
        data-no-wipe=""
        className="split-row nf-focus"
        aria-current={current === r.id ? "location" : undefined}
        onClick={onJump && ((e) => onJump(r.id, e))}
      >
        {inner}
      </a>
    );
  });
  return onPick ? (
    <div ref={ref} className="split-index" role="group" aria-label={label}>
      {list}
    </div>
  ) : (
    <nav ref={ref} className="split-index" aria-label={label}>
      {list}
    </nav>
  );
}
