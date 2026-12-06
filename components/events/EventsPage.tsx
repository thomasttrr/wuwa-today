"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import useScrollSpy from "@/components/shell/useScrollSpy";
import SplitIndex from "@/components/shell/SplitIndex";
import useNow from "@/components/useNow";
import useQuestTicks from "@/components/useQuestTicks";
import {
  eventGroups,
  eventHashTarget,
  eventIndex,
  eventsClaimNote,
  foldLabel,
  groupId,
  groupPill,
  trialsNote,
  weekStrip,
  type NoEndNote,
  type TrialCast,
  type VersionWindow,
} from "@/lib/events-page";
import { claimBox, noQuestsLine, questLog, type QuestEvent } from "@/lib/quests";
import EventRow from "./EventRow";

const fmt = (n: number) => n.toLocaleString("en-US");

/**
 * The Events page: Home's quest log at full size. A header in the Home
 * character's colour with the version's week strip and what's still to
 * claim, then the events grouped by the server day they end (or unlock),
 * the ended ones folded away, and the notes. Every visit opens with rows
 * shut; only a /events#<id> link opens one. From 1024px the header holds the
 * left half with an index of the days; the list scrolls on the right.
 */
export default function EventsPage({
  quests,
  win,
  casts,
  notes,
  version,
  buildNow,
}: {
  quests: QuestEvent[];
  win: VersionWindow;
  casts: TrialCast[];
  notes: NoEndNote[];
  version: string;
  buildNow: number;
}) {
  const clock = useNow(60_000);
  const now = clock?.getTime() ?? buildNow;
  const { live, upcoming, ended } = questLog(quests, now);

  const { ticks, toggle: flip } = useQuestTicks(version);
  // Set by the first tick: the claim line is read out from then on.
  const [touched, setTouched] = useState(false);
  const tick = (id: string) => {
    setTouched(true);
    flip(id);
  };

  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());
  const [showEnded, setShowEnded] = useState(false);
  const toggleRow = (id: string) =>
    setOpen((o) => {
      const next = new Set(o);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  // A /events#<id> link (or an old #ev-card-<id> one): open that row, and
  // the fold when it has ended, then land on it once it's on screen.
  const target = useRef<string | null>(null);
  const [jump, setJump] = useState(0);
  useEffect(() => {
    const go = () => {
      const id = eventHashTarget(window.location.hash, quests);
      if (!id) return;
      target.current = id;
      setOpen((o) => (o.has(id) ? o : new Set(o).add(id)));
      if (questLog(quests, Date.now()).ended.some((e) => e.id === id)) setShowEnded(true);
      setJump((j) => j + 1);
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, [quests]);
  useEffect(() => {
    // On mount this runs once before the render that opens the row and the
    // fold, when an ended row isn't on the page yet: wait for that render.
    if (jump === 0) return;
    const id = target.current;
    if (!id) return;
    target.current = null;
    const el = document.getElementById(id);
    el?.scrollIntoView({ block: "start", behavior: "instant" });
    el?.querySelector<HTMLElement>(".ev-row")?.focus({ preventScroll: true });
  }, [jump]);

  const strip = weekStrip(win, now);
  const claim = claimBox(live, upcoming, ticks);
  const note = eventsClaimNote(live, upcoming, ticks);
  const groups = eventGroups(live, upcoming);
  const index = eventIndex(groups, { version, count: notes.length });
  const { at, go: jumpTo } = useScrollSpy(index.map((r) => r.id), { deskBar: true });
  const trials = trialsNote(casts, now);
  const extraFor = (e: QuestEvent) => (e.trials ? trials : (e.note ?? null));
  const row = (e: QuestEvent, mode: "live" | "locked" | "ended") => (
    <EventRow
      key={e.id}
      e={e}
      mode={mode}
      ticked={mode !== "locked" && ticks.has(e.id)}
      open={open.has(e.id)}
      extra={extraFor(e)}
      onOpen={() => toggleRow(e.id)}
      onTick={() => tick(e.id)}
    />
  );

  return (
    <div className="ev split">
      <header className="ev-head split-head">
        <h1>Events</h1>
        <div className="ev-weekline">
          <span>{strip.weekLine}</span>
          <span>{strip.leftLine}</span>
        </div>
        <div className="ev-strip" role="img" aria-label={strip.label}>
          {strip.weeks.map((w, i) => (
            <span key={i} className={w.current ? "ev-week now" : "ev-week"} style={{ flexGrow: w.flex }}>
              <span className="ev-bar">
                <i style={{ transform: `scaleX(${w.fill / 100})` }} />
              </span>
              <span className="ev-wk">{w.label}</span>
            </span>
          ))}
        </div>
        <div className="ev-claim">
          <span className="ev-claim-label">{claim.label}</span>
          <b>{fmt(claim.astrite)} Astrite</b>
          <span className="ev-claim-note">{note}</span>
        </div>
        {/* Read out after a tick only: the restore on load changes the box too. */}
        <span className="sr-only" aria-live="polite">
          {touched ? `${claim.label}: ${fmt(claim.astrite)} Astrite` : ""}
        </span>
        <SplitIndex label="Jump to a day" rows={index} current={at} onJump={jumpTo} />
      </header>

      <div className="split-body">
        <div className="ev-list">
          {groups.length === 0 && (
            <p className="ev-none">{noQuestsLine(win.next ? { version: win.next, at: win.endsAt } : null, now, "Nothing to play right now.")}</p>
          )}
          {groups.map((g) => {
            const pill = groupPill(g, now);
            return (
              <section key={`${g.kind} ${g.label}`} id={groupId(g)}>
                <h2 className="ev-day">
                  <span>{g.label}</span>
                  {pill.text && <span className={pill.urgent ? "ev-pill urgent" : "ev-pill"}>{pill.text}</span>}
                </h2>
                {g.events.map((e) => row(e, g.kind === "ends" ? "live" : "locked"))}
              </section>
            );
          })}
          {ended.length > 0 && (
            <>
              <div className="ev-fold">
                <button
                  type="button"
                  className="ev-fold-btn nf-focus"
                  aria-expanded={showEnded}
                  aria-controls="ev-ended"
                  onClick={() => setShowEnded((s) => !s)}
                >
                  {foldLabel(ended.length, showEnded)}
                </button>
              </div>
              <div id="ev-ended" className="ev-ended">
                {showEnded && ended.map((e) => row(e, "ended"))}
              </div>
            </>
          )}
        </div>

        {notes.length > 0 && (
          <section className="ev-perm" aria-labelledby="ev-perm">
            <h2 id="ev-perm">New in {version}, no end date</h2>
            {notes.map((n) => (
              <div key={n.name} className="ev-note">
                <b>{n.name}</b>
                <span>{n.description}</span>
                {n.href && (
                  <Link href={n.href} className="ev-link nf-focus">
                    {n.hrefLabel ?? "Read the guide"}
                  </Link>
                )}
              </div>
            ))}
          </section>
        )}

        <div className="ev-foot">
          <p>The pick-one banners and the bonus Radiant Tides for pulling on them are on Banners.</p>
          <Link href="/banners" className="ev-btn nf-focus">
            Open Banners
          </Link>
          <p className="ev-small">Times are server time (UTC+8). Your ticks save on this device and match Home’s quest log.</p>
        </div>
      </div>
    </div>
  );
}
