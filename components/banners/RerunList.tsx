"use client";

import { useState } from "react";
import useRoster from "@/components/useRoster";
import { formatServerWeekday } from "@/lib/dates";
import { comingPhase, idleLine, runningPhase, waitingAll } from "@/lib/banners-page";
import type { HeroPhase } from "@/lib/hero";
import type { RerunData, Run } from "@/lib/reruns";
import { joinNames } from "@/lib/ticker";
import { V4_PHASES } from "@/lib/v4-banners";
import type { PhaseRows, PickOne } from "./BannersPage";

const SHOWN = 8;
const phasesWord = (n: number) => `${n} phase${n === 1 ? "" : "s"}`;

/** Waiting for a rerun: every limited 5-star by phases since their last banner. */
export default function RerunList({
  phases,
  rows,
  pickOne,
  reruns,
  slugByName,
  next,
  now,
}: {
  phases: HeroPhase[];
  rows: PhaseRows[];
  pickOne: PickOne | null;
  reruns: { data: RerunData; runs: Run[] };
  slugByName: Record<string, string>;
  /** The next version while its leaked lineup is shown; null hides the leak chips. */
  next: { version: string; launchAt: string } | null;
  now: number;
}) {
  const [open, setOpen] = useState(false);
  const [hideOwned, setHideOwned] = useState(false);
  const [owned] = useRoster();

  // Phases waiting count from the live phase (in a gap, the one about to start).
  const all = waitingAll(phases, rows, reruns, next !== null, now);
  const filtered = hideOwned
    ? all.filter((w) => {
        const slug = slugByName[w.name];
        return !slug || !owned.has(slug);
      })
    : all;
  const shown = open ? filtered : filtered.slice(0, SHOWN);

  const running = runningPhase(phases, now);
  const coming = comingPhase(phases, now);
  const onNow = running !== null && rows[running] ? joinNames(rows[running].five.map((f) => f.char.name)) : "";
  const pickOneLive = pickOne && now >= Date.parse(pickOne.startsAt) && now < Date.parse(pickOne.endsAt);
  // Who comes back next phase, and after how long.
  const upNext = coming !== null ? rows[coming] : undefined;
  const back = (upNext?.five ?? []).filter((f) => f.back !== null);
  const backText = joinNames(back.map((f, i) => `${f.char.name} after ${i === 0 ? phasesWord(f.back!) : f.back}`));

  if (all.length === 0) return null;
  return (
    <section id="reruns" className="bn-sec" aria-labelledby="bn-wait">
      <h2 id="bn-wait">Waiting for a rerun</h2>
      <p className="bn-sec-sub">Every limited 5★ except collabs, by phases since their last banner. A phase is about three weeks. Lucy and Rebecca are on their final collab rerun for the whole of Version 4.0, to February 1, 2027, with separate collab pity (Dreamcatcher Tide) and no future reruns.</p>
      {(onNow || pickOneLive) && (
        <p className="bn-wait-line">
          <b>On a banner now:</b> {onNow && `${onNow}.`}
          {pickOneLive && ` On the pick-one banner: ${joinNames(pickOne.pool.map((p) => p.name))}.`}
        </p>
      )}
      {coming !== null && back.length > 0 && (
        <p className="bn-wait-line">
          <b>Back {formatServerWeekday(phases[coming].startsAt)}:</b> {backText}.
        </p>
      )}
      {running === null && coming === null && !pickOneLive && (
        <p className="bn-wait-line">
          <b>On a banner now:</b> nothing. {idleLine(next, now)}
        </p>
      )}
      {owned.size > 0 && (
        <div className="bn-wait-filter">
          <button
            type="button"
            className="bn-filter-pill bn-focus"
            aria-pressed={hideOwned}
            onClick={() => setHideOwned((h) => !h)}
          >
            {hideOwned ? "Showing only unowned" : "Hide Resonators I own"}
          </button>
        </div>
      )}
      <ul id="bn-wait-list" className="bn-wait">
        {shown.map((w) => {
          const slug = slugByName[w.name];
          const isOwned = !!slug && owned.has(slug);
          return (
            <li key={w.name}>
              <span className="bn-wait-main">
                <span className="bn-wait-title">
                  <b>{w.name}</b>
                  {isOwned && <span className="bn-owned">Owned</span>}
                </span>
                <span>{w.sub}</span>
                {w.leak && (
                  <span className="bn-wait-leak">
                    <span className="bn-stat">
                      <span>{V4_PHASES.find((p) => p.short === w.leak)?.tag ?? "Repeated leak"}</span>
                    </span>
                    Leaked for {w.leak}
                  </span>
                )}
              </span>
              <span className="bn-wait-n">
                <b>{w.n}</b>
                <span>{w.n === 1 ? "phase" : "phases"}</span>
              </span>
              <span className="bn-wait-bar" aria-hidden="true">
                <i style={{ transform: `scaleX(${w.pct / 100})`, background: w.color }} />
              </span>
            </li>
          );
        })}
      </ul>
      {filtered.length > SHOWN && (
        <button type="button" className="bn-button bn-focus" aria-expanded={open} aria-controls="bn-wait-list" onClick={() => setOpen((o) => !o)}>
          {open ? "Show fewer" : `Show all ${filtered.length}`}
        </button>
      )}
      <p className="bn-wait-source">Banner history from WuWa Tracker and Game8. Pick-one banners count as a run.</p>
    </section>
  );
}
