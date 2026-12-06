"use client";

/* A bar per tab filling as its time runs, then the tab cards: Banners'
   phases and Version's versions. One tab stop; arrows, Home and End move
   and take focus with them. Styles: .rail-* in app/select.css. */

import { useEffect, useRef, type KeyboardEvent } from "react";

export interface RailTab {
  id: string;
  top: string;
  name: string;
  left: string;
  /** How far through its time the tab is, 0 to 100. */
  fill: number;
  /** Lifecycle state for distinct past / live / upcoming styling. */
  state?: "live" | "soon" | "past";
}

export default function TabRail({
  tabs,
  selected,
  onPick,
  label,
  idPrefix,
  panelId,
}: {
  tabs: readonly RailTab[];
  selected: number;
  onPick: (i: number) => void;
  label: string;
  idPrefix: string;
  panelId: string;
}) {
  const last = tabs.length - 1;
  const focusTab = useRef<number | null>(null);
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const k =
      e.key === "ArrowRight" ? selected + 1 : e.key === "ArrowLeft" ? selected - 1 : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (k === null) return;
    e.preventDefault();
    focusTab.current = Math.max(0, Math.min(last, k));
    onPick(focusTab.current);
  };
  useEffect(() => {
    if (focusTab.current === null) return;
    document.getElementById(`${idPrefix}-${focusTab.current}`)?.focus();
    focusTab.current = null;
  }, [selected, idPrefix]);

  return (
    <div className="rail">
      <div className="rail-bars" aria-hidden="true">
        {tabs.map((x) => (
          <span key={x.id} data-state={x.state}>
            <i style={{ transform: `scaleX(${x.fill / 100})` }} />
          </span>
        ))}
      </div>
      <div className="rail-tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map((x, i) => (
          <button
            key={x.id}
            id={`${idPrefix}-${i}`}
            type="button"
            role="tab"
            aria-selected={i === selected}
            aria-controls={panelId}
            tabIndex={i === selected ? 0 : -1}
            data-state={x.state}
            className="rail-tab"
            onClick={() => onPick(i)}
          >
            <span className="rail-top">{x.top}</span>
            <span className="rail-name">{x.name}</span>
            <span className="rail-left">{x.left}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
