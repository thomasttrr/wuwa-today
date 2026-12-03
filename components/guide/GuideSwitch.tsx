"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";

const noop = () => () => {};

/**
 * A guide's switch section: a segmented control over a few views, the first
 * open. One tab stop; arrows, Home and End move and take focus with them.
 * Before the page's script runs (or without it) every view renders in turn
 * under its own label, so nothing is hidden from a reader without JS.
 */
export default function GuideSwitch({
  sectionId,
  label,
  options,
  panels,
}: {
  sectionId: string;
  label: string;
  options: readonly { id: string; label: string; sub?: string }[];
  panels: ReactNode[];
}) {
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const [at, setAt] = useState(0);
  const focusTab = useRef<number | null>(null);
  const tabId = (i: number) => `${sectionId}-tab-${i}`;
  const panelId = (i: number) => `${sectionId}-view-${i}`;
  const last = options.length - 1;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const k =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? at + 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? at - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : null;
    if (k === null) return;
    e.preventDefault();
    focusTab.current = Math.max(0, Math.min(last, k));
    setAt(focusTab.current);
  };
  useEffect(() => {
    if (focusTab.current === null) return;
    document.getElementById(tabId(focusTab.current))?.focus();
    focusTab.current = null;
  });

  return (
    <div className="gd-switch">
      {hydrated && (
        <div className="gd-seg" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
          {options.map((o, i) => (
            <button
              key={o.id}
              id={tabId(i)}
              type="button"
              role="tab"
              aria-selected={i === at}
              aria-controls={panelId(i)}
              tabIndex={i === at ? 0 : -1}
              className="gd-seg-tab"
              onClick={() => setAt(i)}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
      {options.map((o, i) => (
        <div
          key={o.id}
          id={panelId(i)}
          role={hydrated ? "tabpanel" : undefined}
          aria-labelledby={hydrated ? tabId(i) : undefined}
          hidden={hydrated && i !== at}
          className="gd-switch-view"
        >
          {!hydrated && <h3 className="gd-team-head">{o.label}</h3>}
          {o.sub && <p className="gd-switch-sub">{o.sub}</p>}
          {panels[i]}
        </div>
      ))}
    </div>
  );
}
