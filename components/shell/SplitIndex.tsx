"use client";

import type { MouseEvent } from "react";
import type { IndexRow } from "@/lib/split-index";

/**
 * The index at the foot of a split-screen page's left half (desktop only; the
 * Split screen section of app/select.css hides it below 1024px). Rows are
 * links that jump to a section, or, with `onPick`, buttons that pick a view.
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
  return (
    <nav className="split-index" aria-label={label}>
      {rows.map((r) => {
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
      })}
    </nav>
  );
}
