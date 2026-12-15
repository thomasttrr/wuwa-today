"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type PointerEvent } from "react";
import useScrollSpy, { barHeight } from "@/components/shell/useScrollSpy";
import SplitIndex from "@/components/shell/SplitIndex";
import TabRail from "@/components/shell/TabRail";
import useNow from "@/components/useNow";
import { LiveArt } from "@/components/art/LiveArt";
import {
  bannerIndex,
  bannerTabs,
  featuredChar,
  headerColor,
  leakLead,
  openingPhase,
  panelTitle,
  phaseForHash,
  phasePickScroll,
  waitingAll,
} from "@/lib/banners-page";
import { hashId } from "@/lib/hash";
import { HERO_KEY, readPick, sideArtCrop, type HeroChar, type HeroPhase } from "@/lib/hero";
import type { QuestEvent } from "@/lib/quests";
import type { EndgameCycles } from "@/lib/recurring";
import type { RerunData, Run } from "@/lib/reruns";
import { V4_PHASES } from "@/lib/v4-banners";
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
  pool: { name: string; pickIf: string; slug: string | null; ifSlug: string | null; ifName: string | null }[];
}

/** The leak tab: its art and colour, from the leaked version’s first 5★. */
const LEAD = leakLead();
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

/** Desktop middle stage between the phase rail and the split index:
 *  featured 5★ summary on the left and unobstructed art on the right. */
function FeaturedStage({
  char,
  art,
  leak,
  color,
  slide,
  phaseId,
  swap,
}: {
  char: HeroChar | null;
  art: Pick<HeroChar, "art" | "face"> | null;
  leak: boolean;
  color: string;
  slide: string;
  phaseId: string;
  swap: number;
}) {
  const hasArt = !!(art?.art || art?.face);
  const leadFive = leak ? V4_PHASES[0]?.five[0] : null;
  if (!char && !leak) return null;

  return (
    <div className={`bn-stage${hasArt ? "" : " bn-stage-solo"}`}>
      <div key={`${phaseId}-info-${swap}`} className={`bn-stage-info ${slide}`}>
        {char ? (
          <>
            <div className="bn-stage-pills">
              <span className="bn-stage-tag">{char.isNew ? "New 5★" : "Featured 5★"}</span>
              {char.tier && <span className="bn-stage-tier">{char.tier} tier</span>}
            </div>
            <p className="bn-stage-name">{char.name}</p>
            <p className="bn-stage-meta">{char.meta}</p>
            <div className="bn-stage-card">
              {char.pullShort && (
                <div className="bn-stage-pull">
                  <span style={{ background: color }}>Pull?</span>
                  <b>{char.pullShort}</b>
                </div>
              )}
              <Link href={`/characters/${char.slug}`} className="bn-stage-link bn-focus">
                Open {char.name}’s build
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="bn-stage-pills">
              <span className="bn-stage-tag">Not announced</span>
            </div>
            <p className="bn-stage-name">{leadFive?.name ?? LEAD.name}</p>
            <p className="bn-stage-meta">
              {leadFive ? `${leadFive.element}, ${leadFive.weapon}, 4.0 Phase 1` : "4.0 lineup"}
            </p>
            <div className="bn-stage-card">
              <p className="bn-stage-note">Kuro confirmed Anna for Phase 1 on Dec 22 and Lucielle for Phase 2 on Jan 14 at the Dec 11 broadcast.</p>
              <Link href="/leaks" className="bn-stage-link bn-focus">
                Read every 4.0 leak
              </Link>
            </div>
          </>
        )}
      </div>

      {art?.art ? (
        <span className="bn-art" aria-hidden="true">
          {/* The frame is hidden under 1024px, so phones never start the animated art. */}
          <LiveArt rig={art.art.live ?? null} cover={sideArtCrop(art.art).cover} className="live-fill">
            {/* eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize */}
            <img
              key={`${phaseId}-art-${swap}`}
              className={`bn-art-img ${slide}`}
              src={art.art.src}
              srcSet={art.art.srcSet}
              sizes="(min-width: 1024px) 360px, 0px"
              style={{ "--art-fx": `${sideArtCrop(art.art).fx}%` } as React.CSSProperties}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </LiveArt>
        </span>
      ) : art?.face ? (
        <span className="bn-art" aria-hidden="true">
          <span key={`${phaseId}-art-${swap}`} className={`bn-sq ${slide}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize */}
            <img src={art.face} alt="" width={500} height={500} loading="lazy" decoding="async" draggable={false} />
          </span>
        </span>
      ) : null}
    </div>
  );
}

/**
 * The Banners page: a header in the viewed phase's colour with the phase
 * rail, the phase's lineup (swipe or arrow between phases), then Who to
 * pull, Can you afford it, and Waiting for a rerun. From 1024px the header
 * holds the left half with the featured Resonator's art and an index of the
 * page; the rest scrolls on the right.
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
  slugByName,
  cycles,
  quests,
  version,
  buildNow,
  farm,
}: {
  phases: HeroPhase[];
  cast: HeroChar[];
  rows: PhaseRows[];
  pickOne: PickOne | null;
  next: { version: string; launchAt: string } | null;
  leakBack: Record<string, number>;
  leakArt: Record<string, Pick<HeroChar, "art" | "face">>;
  reruns: { data: RerunData; runs: Run[] };
  slugByName: Record<string, string>;
  cycles: EndgameCycles;
  quests: QuestEvent[];
  version: string;
  buildNow: number;
  /** Each cast slug's farming link (lib/prefarm.ts farmHrefs). */
  farm: Record<string, string>;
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
    if (to === tab) return;
    setView((v) => ({ chosen: to, dir: to > tab ? 1 : -1, swap: v.swap + 1 }));
    // A pick from the desktop left half, made deep in the page: show the panel it changed.
    const panel = document.getElementById("bn-panel");
    if (panel && phasePickScroll({ panelTop: panel.getBoundingClientRect().top, barH: barHeight() })) {
      panel.scrollIntoView({ block: "start", behavior: "instant" });
    }
  };

  // A link to #phase-N opens that phase while it hasn't ended, as a pick
  // would, and shows its panel: on arrival and on every hashchange.
  useEffect(() => {
    const open = () => {
      const to = phaseForHash(hashId(), bannerTabs(phases, next, Date.now()));
      if (to === null) return;
      setView((v) => ({ chosen: to, dir: 0, swap: v.swap + 1 }));
      document.getElementById("bn-panel")?.scrollIntoView({ block: "start", behavior: "instant" });
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [phases, next]);

  const pickChar = pick === null ? null : (cast[pick] ?? null);
  const color = headerColor(tab, tabs, cast, pickChar, LEAD.color);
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
  const panelRows = rows.find((r) => r.id === t.id) ?? null;
  // On the leak tab, the leaked version's first 5-star.
  const featuredCharObj = t.leak ? null : featuredChar(tab, tabs, cast, pickChar);
  const featuredArt = t.leak ? (leakArt[LEAD.name] ?? null) : featuredCharObj;
  const index = bannerIndex({
    title: panelTitle(t, panelRows?.title ?? null),
    fives: t.leak ? null : cast.filter((c) => c.phaseId === t.id).length,
    waiting: waitingAll(phases, rows, reruns, next !== null, now).length,
  });
  const { at, go, barRef, rowRef } = useScrollSpy(index.map((r) => r.id), { deskBar: true });

  return (
    <div className="bn split" style={{ "--bn": color } as React.CSSProperties}>
      <header className="bn-head split-head">
        <h1>Banners</h1>
        <TabRail tabs={tabs} selected={tab} onPick={step} label="Banner phases" idPrefix="bn-tab" panelId="bn-panel" />
        <FeaturedStage
          char={featuredCharObj}
          art={featuredArt}
          leak={t.leak}
          color={color}
          slide={slide}
          phaseId={t.id}
          swap={view.swap}
        />
        <SplitIndex label="On this page" rows={index} current={at} onJump={go} />
      </header>

      <div className="split-body">
        {/* Phones get the guides' sticky chip bar; from 1024px the split
            index in the header takes over and the bar is hidden. */}
        <div className="gd-chips-bar" ref={barRef}>
          <nav ref={rowRef} aria-label="On this page" className="gd-chips">
            {index.map((r) => (
              <a
                key={r.id}
                href={`#${r.id}`}
                data-gd={r.id}
                data-no-wipe=""
                aria-current={at === r.id ? "location" : undefined}
                className="gd-chip nf-focus"
                onClick={(e) => go(r.id, e)}
              >
                {r.label}
              </a>
            ))}
          </nav>
        </div>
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
              rows={panelRows}
              pickOne={pickOne}
              leakBack={leakBack}
              leakArt={leakArt}
              launchAt={next?.launchAt ?? null}
              farm={farm}
              now={now}
            />
          </div>
        </div>

        <WhoToPull cast={cast} phases={phases} version={version} now={now} />
        <AffordCalc phases={phases} next={next} cycles={cycles} quests={quests} version={version} now={now} />
        <RerunList phases={phases} rows={rows} pickOne={pickOne} reruns={reruns} slugByName={slugByName} next={next} now={now} />
      </div>
    </div>
  );
}
