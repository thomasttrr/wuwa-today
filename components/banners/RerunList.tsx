"use client";

import { useState } from "react";
import { formatServerWeekday } from "@/lib/dates";
import { livePhaseIndex, type HeroPhase } from "@/lib/hero";
import { waitingRows, type RerunData, type Run } from "@/lib/reruns";
import { joinNames } from "@/lib/ticker";
import { V4_PHASES, v4Leaks } from "@/lib/v4-banners";
import type { PhaseRows, PickOne } from "./BannersPage";

const SHOWN = 8;
const phasesWord = (n: number) => `${n} phase${n === 1 ? "" : "s"}`;

/** Waiting for a rerun: every limited 5-star by phases since their last banner. */
export default function RerunList({
  phases,
  rows,
  pickOne,
  reruns,
  now,
}: {
  phases: HeroPhase[];
  rows: PhaseRows[];
  pickOne: PickOne | null;
  reruns: { data: RerunData; runs: Run[] };
  now: number;
}) {
  const [open, setOpen] = useState(false);
  const live = livePhaseIndex(phases, now);
  const current = rows[live];
  const all = current?.number ? waitingRows(reruns.data, reruns.runs, current.number, v4Leaks()) : [];
  const shown = open ? all : all.slice(0, SHOWN);

  const onNow = current ? joinNames(current.five.map((f) => f.char.name)) : "";
  const pickOneLive = pickOne && now >= Date.parse(pickOne.startsAt) && now < Date.parse(pickOne.endsAt);
  // Who comes back next phase, and after how long; only while it's still to come.
  const next = phases[live + 1] && now < Date.parse(phases[live + 1].startsAt) ? rows[live + 1] : undefined;
  const back = (next?.five ?? []).filter((f) => f.back !== null);
  const backText = joinNames(back.map((f, i) => `${f.char.name} after ${i === 0 ? phasesWord(f.back!) : f.back}`));

  if (all.length === 0) return null;
  return (
    <section id="reruns" className="bn-sec" aria-labelledby="bn-wait">
      <h2 id="bn-wait">Waiting for a rerun</h2>
      <p className="bn-sec-sub">Every limited 5★, by phases since their last banner. A phase is about three weeks.</p>
      {(onNow || pickOneLive) && (
        <p className="bn-wait-line">
          <b>On a banner now:</b> {onNow && `${onNow}.`}
          {pickOneLive && ` On the pick-one banner: ${joinNames(pickOne.pool.map((p) => p.name))}.`}
        </p>
      )}
      {next && back.length > 0 && (
        <p className="bn-wait-line">
          <b>Back {formatServerWeekday(phases[live + 1].startsAt)}:</b> {backText}.
        </p>
      )}
      <ul id="bn-wait-list" className="bn-wait">
        {shown.map((w) => (
          <li key={w.name}>
            <span className="bn-wait-main">
              <b>{w.name}</b>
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
              <i style={{ width: `${w.pct}%`, background: w.color }} />
            </span>
          </li>
        ))}
      </ul>
      {all.length > SHOWN && (
        <button type="button" className="bn-button bn-focus" aria-expanded={open} aria-controls="bn-wait-list" onClick={() => setOpen((o) => !o)}>
          {open ? "Show fewer" : `Show all ${all.length}`}
        </button>
      )}
      <p className="bn-wait-source">Banner history from WuWa Tracker and Game8. Pick-one banners count as a run.</p>
    </section>
  );
}
