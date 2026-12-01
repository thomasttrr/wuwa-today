"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import useNow from "@/components/useNow";
import { formatServerWeekday } from "@/lib/dates";
import {
  claimBox,
  parseTicks,
  questKey,
  questLog,
  questWhen,
  serializeTicks,
  unlocking,
  type QuestEvent,
} from "@/lib/quests";

const fmt = (n: number) => n.toLocaleString("en-US");

function Lock() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
      <rect x="7" y="13" width="16" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M10.5 13v-3a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

/**
 * This version's paying events as a checklist. Ticks are kept per version
 * on this device (questKey); the total under the list is what's still on
 * the table. Grouped by the visitor's clock once mounted.
 */
export default function QuestLog({ events, version, buildNow }: { events: QuestEvent[]; version: string; buildNow: number }) {
  const clock = useNow(60_000);
  const now = clock?.getTime() ?? buildNow;
  const { live, upcoming } = questLog(events, now);

  // Ticks are this device's: read after mount so the build's HTML matches.
  const [ticks, setTicks] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    const load = () => {
      try {
        setTicks(parseTicks(window.localStorage.getItem(questKey(version))));
      } catch {
        // storage unavailable: nothing ticked
      }
    };
    load();
  }, [version]);
  // Set by the first tick: the claim line is read out from then on.
  const [touched, setTouched] = useState(false);
  const toggle = useCallback(
    (id: string) => {
      setTouched(true);
      setTicks((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        try {
          window.localStorage.setItem(questKey(version), serializeTicks(next));
        } catch {
          // storage unavailable: ticks last until reload
        }
        return next;
      });
    },
    [version],
  );

  const done = live.filter((e) => ticks.has(e.id)).length;
  const claim = claimBox(live, upcoming, ticks);
  const later = unlocking(upcoming);

  return (
    <section className="hf-sec ql" aria-labelledby="quest-log">
      <div className="ql-top">
        <h2 id="quest-log" className="hf-h2">
          Quest log
        </h2>
        <span className="ql-count">
          <b>{done}</b> / {live.length} done
        </span>
      </div>
      <div className="ql-segs" aria-hidden="true">
        {live.map((e, i) => (
          <span key={e.id} className={i < done ? "on" : undefined} style={{ transitionDelay: `${i * 40}ms` }} />
        ))}
      </div>
      <div className="hf-box">
        {live.length === 0 && <p className="ql-none">Nothing is live right now.</p>}
        {live.map((e) => {
          const on = ticks.has(e.id);
          const when = questWhen(e, now);
          return (
            <button
              key={e.id}
              type="button"
              role="checkbox"
              aria-checked={on}
              className={`ql-row nf-focus${on ? " done" : ""}`}
              onClick={() => toggle(e.id)}
            >
              <span className="ql-box">
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19.5 7" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="ql-text">
                <b className="ql-name">{e.name}</b>
                <span className="ql-pay">
                  <b>{e.reward}</b> {e.more}
                </span>
              </span>
              <span className={`ql-when${when.soon && !on ? " soon" : ""}`}>{when.text}</span>
            </button>
          );
        })}
        {/* Read out after a tick only: the restore on load changes the box too. */}
        <span className="sr-only" aria-live="polite">
          {touched ? `${claim.label}: ${fmt(claim.astrite)} Astrite` : ""}
        </span>
        <div className="ql-claim">
          <span className="ql-claim-label">{claim.label}</span>
          <b>{fmt(claim.astrite)} Astrite</b>
          <span className="ql-claim-note">{claim.note}</span>
        </div>
      </div>

      {upcoming.length > 0 && (
        <>
          <div className="ql-later-top">
            <h3>Unlocks later</h3>
            {later.astrite > 0 && <span>{fmt(later.astrite)} Astrite coming</span>}
          </div>
          <ul className="ql-later">
            {upcoming.map((e) => (
              <li key={e.id}>
                <Lock />
                <span className="ql-text">
                  <b>{e.name}</b>
                  <span>
                    {e.reward} {e.more}
                  </span>
                </span>
                <span className="ql-unlock">{formatServerWeekday(e.startsAt)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <Link href="/events" className="hf-pill hf-press nf-focus">
        See all events
      </Link>
    </section>
  );
}
