"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import useNow from "@/components/useNow";
import { bannerTabs, headerColor, openingPhase } from "@/lib/banners-page";
import { elementColor } from "@/lib/elements";
import { HERO_KEY, readPick, type HeroChar, type HeroPhase } from "@/lib/hero";
import type { QuestEvent } from "@/lib/quests";
import type { RerunData, Run } from "@/lib/reruns";
import AffordCalc from "./AffordCalc";
import PhasePanel from "./PhasePanel";
import RerunList from "./RerunList";
import WhoToPull from "./WhoToPull";

export interface FiveRow {
  char: HeroChar;
  /** Phases since their previous run; null for a new character. */
  back: number | null;
}

export interface PhaseRows {
  id: string;
  /** "Version 3.8, Phase 1". */
  title: string;
  /** The phase's number since 1.0 Phase 1, when known. */
  number: number | null;
  five: FiveRow[];
  four: string[];
  weapons: { name: string; meta: string }[];
}

export interface PickOne {
  name: string;
  startsAt: string;
  endsAt: string;
  pool: { name: string; pickIf: string }[];
}

const FUSION = elementColor("Fusion");
/** A row tap this soon after a swipe was the end of the swipe. */
const SWIPE_GUARD_MS = 450;
/** In-page sections other pages link to. */
const SECTIONS = ["who", "afford", "reruns"];
function landOn(behavior: ScrollBehavior) {
  const id = window.location.hash.slice(1);
  if (SECTIONS.includes(id)) document.getElementById(id)?.scrollIntoView({ behavior });
}

/* The saved Home pick, read as an external store: the static HTML has none
   (undefined), and another tab picking on Home updates it. */
const subscribeStorage = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};
const readHeroKey = (): string | null => {
  try {
    return window.localStorage.getItem(HERO_KEY);
  } catch {
    return null;
  }
};
const noHeroKey = (): undefined => undefined;

/**
 * The Banners page: a header in the viewed phase's colour with the phase
 * rail, the phase's lineup (swipe or arrow between phases), then Who to
 * pull, Can you afford it, and Waiting for a rerun.
 */
export default function BannersPage({
  phases,
  cast,
  rows,
  pickOne,
  next,
  leakBack,
  leakArt,
  reruns,
  quests,
  version,
  buildNow,
}: {
  phases: HeroPhase[];
  cast: HeroChar[];
  rows: PhaseRows[];
  pickOne: PickOne | null;
  next: { version: string; launchAt: string } | null;
  leakBack: Record<string, number>;
  leakArt: Record<string, Pick<HeroChar, "art" | "face">>;
  reruns: { data: RerunData; runs: Run[] };
  quests: QuestEvent[];
  version: string;
  buildNow: number;
}) {
  const clock = useNow(1000);
  const now = clock?.getTime() ?? buildNow;
  const tabs = bannerTabs(phases, next, now);

  // Until you choose a tab, the page opens on the Home pick's phase (the
  // static HTML, with no pick, on the build's live phase).
  const raw = useSyncExternalStore(subscribeStorage, readHeroKey, noHeroKey);
  const pick = raw ? readPick(raw, cast, phases, now) : null;
  const pickPhase = pick === null ? -1 : phases.findIndex((p) => p.id === cast[pick]?.phaseId);
  const [view, setView] = useState<{ chosen: number | null; dir: number; swap: number }>({ chosen: null, dir: 0, swap: 0 });

  const last = tabs.length - 1;
  const tab = Math.min(view.chosen ?? openingPhase(pickPhase < 0 ? null : pickPhase, phases, now, tabs.length), last);
  const step = (k: number) => {
    const to = Math.max(0, Math.min(last, k));
    if (to !== tab) setView((v) => ({ chosen: to, dir: to > tab ? 1 : -1, swap: v.swap + 1 }));
  };

  const color = headerColor(tab, tabs, cast, pick === null ? null : (cast[pick] ?? null), FUSION);
  // The colour band under the phone bar follows the header.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--band", color);
    return () => {
      root.style.removeProperty("--band");
    };
  }, [color]);

  // A link to #who, #afford or #reruns. Arriving from another page: jump,
  // and jump again when the panel settles on the Home pick's phase (its
  // height changes the section's place), until the reader touches the page.
  // A link on this page: the site's smooth scroll.
  const landing = useRef(false);
  useEffect(() => {
    landing.current = true;
    const stop = () => (landing.current = false);
    const timer = window.setTimeout(stop, 1500);
    const onHash = () => landOn("smooth");
    window.addEventListener("hashchange", onHash);
    const input = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    input.forEach((t) => window.addEventListener(t, stop, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", onHash);
      input.forEach((t) => window.removeEventListener(t, stop));
    };
  }, []);
  useEffect(() => {
    if (landing.current) landOn("instant");
  }, [tab]);

  // Keyboard: the tabs are one tab stop; arrows, Home and End move.
  const focusTab = useRef<number | null>(null);
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const k =
      e.key === "ArrowRight" ? tab + 1 : e.key === "ArrowLeft" ? tab - 1 : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (k === null) return;
    e.preventDefault();
    focusTab.current = Math.max(0, Math.min(last, k));
    step(k);
  };
  useEffect(() => {
    if (focusTab.current === null) return;
    document.getElementById(`bn-tab-${focusTab.current}`)?.focus();
    focusTab.current = null;
  }, [tab]);

  // Swipe across the panel to change phase; vertical scrolls pass through.
  const down = useRef<{ x: number; y: number } | null>(null);
  const swipedAt = useRef(0);
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    down.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent) => {
    const d = down.current;
    down.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      swipedAt.current = Date.now();
      step(tab + (dx < 0 ? 1 : -1));
    }
  };
  const onClickCapture = (e: MouseEvent) => {
    if (Date.now() - swipedAt.current < SWIPE_GUARD_MS) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const t = tabs[tab];
  const slide = view.dir ? `bn-sw-${view.dir > 0 ? "r" : "l"}${view.swap % 2}` : "";

  return (
    <div className="bn" style={{ "--bn": color } as React.CSSProperties}>
      <header className="bn-head">
        <h1>Banners</h1>
        <div className="bn-bars" aria-hidden="true">
          {tabs.map((x) => (
            <span key={x.id}>
              <i style={{ width: `${x.fill}%` }} />
            </span>
          ))}
        </div>
        <div className="bn-tabs" role="tablist" aria-label="Banner phases" onKeyDown={onKeyDown}>
          {tabs.map((x, i) => (
            <button
              key={x.id}
              id={`bn-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={i === tab}
              aria-controls="bn-panel"
              tabIndex={i === tab ? 0 : -1}
              className="bn-tab bn-focus"
              onClick={() => step(i)}
            >
              <span className="bn-tab-top">{x.top}</span>
              <span className="bn-tab-name">{x.name}</span>
              <span className="bn-tab-left">{x.left}</span>
            </button>
          ))}
        </div>
      </header>

      <div
        id="bn-panel"
        className="bn-panel"
        role="tabpanel"
        aria-labelledby={`bn-tab-${tab}`}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (down.current = null)}
        onClickCapture={onClickCapture}
      >
        <div key={`${t.id}-${view.swap}`} className={slide}>
          <PhasePanel
            tab={t}
            phase={phases.find((p) => p.id === t.id) ?? null}
            rows={rows.find((r) => r.id === t.id) ?? null}
            pickOne={pickOne}
            leakBack={leakBack}
            leakArt={leakArt}
            launchAt={next?.launchAt ?? null}
            now={now}
          />
        </div>
      </div>

      <WhoToPull cast={cast} phases={phases} version={version} now={now} />
      <AffordCalc quests={quests} version={version} now={now} />
      <RerunList phases={phases} rows={rows} pickOne={pickOne} reruns={reruns} next={next} now={now} />
    </div>
  );
}
