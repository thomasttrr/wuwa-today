"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { LiveArt } from "@/components/art/LiveArt";
import useNow from "@/components/useNow";
import {
  HERO_EVENT,
  HERO_KEY,
  defaultPick,
  heroArtShown,
  heroArtSizes,
  heroStatus,
  livePhaseIndex,
  longSpan,
  readPick,
  serializePick,
  stripLabel,
  swipeStep,
  tiltOffset,
  versionStatus,
  wrapIndex,
  type HeroChar,
  type HeroPhase,
} from "@/lib/hero";
import { tierId } from "@/lib/characters-page";

type Tilt = "off" | "on" | "blocked";
const TILT_LABEL: Record<Tilt, string> = { off: "Tilt", on: "Tilt on", blocked: "Tilt blocked here" };

/** Where a character without a render shows her face, at the design width. */
const FACE = { x: 85, y: 130, w: 220 };

const clamp1 = (v: number) => Math.max(-1, Math.min(1, v));
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** "Hsin and Suoming". */
function joinNames(names: string[]): string {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** Design-width numbers for app/home-select.css (.hs-char, .hs-tile img). */
const at = (x: number, y: number, w: number) => ({ "--hx": x, "--hy": y, "--hw": w }) as CSSProperties;

interface View {
  pick: number;
  /** The character leaving, for her slide out. */
  prev: number | null;
  /** 1 came from the right, -1 from the left, 0 rose in. */
  dir: -1 | 0 | 1;
  /** Switched for you (the saved pick on load): no motion. */
  still: boolean;
}

/**
 * Home's character select: the current version's 5-stars on their element
 * colour, one at a time. Swipe, tap a thumbnail or use the arrow keys; the
 * pick is remembered for the phase it was made in, and the Shell recolours
 * the site from it (HERO_EVENT).
 */
export default function Hero({
  phases,
  cast,
  buildNow,
  nextVersion = null,
}: {
  phases: HeroPhase[];
  cast: HeroChar[];
  buildNow: number;
  /** The next version while its banners aren't in: the card counts to it. */
  nextVersion?: { version: string; launchAt?: string } | null;
}) {
  const ref = useRef<HTMLElement>(null);
  const [view, setView] = useState<View>(() => ({
    pick: defaultPick(cast, phases, buildNow),
    prev: null,
    dir: 0,
    still: false,
  }));
  const [swiped, setSwiped] = useState(false);
  // The hidden renders join the page once it has loaded (or on a switch).
  const [warm, setWarm] = useState(false);
  const [tilt, setTilt] = useState<Tilt>("off");
  const [canTilt, setCanTilt] = useState(false);

  // The clock: build time until mounted (hydration-safe), then the real one.
  const now = useNow(1000);
  const t = now?.getTime() ?? buildNow;
  const live = livePhaseIndex(phases, t);

  // The saved pick, after mount, with no motion.
  useEffect(() => {
    const restore = () => {
      let raw: string | null = null;
      try {
        raw = window.localStorage.getItem(HERO_KEY);
      } catch {
        // storage unavailable: keep the default
      }
      const i = readPick(raw, cast, phases, Date.now());
      setView((v) => (i === v.pick ? v : { pick: i, prev: null, dir: 0, still: true }));
      // A build from before a phase change hid the column (staleHeroScript).
      document.documentElement.removeAttribute("data-hero-stale");
      setCanTilt(window.matchMedia("(pointer: coarse)").matches && !reducedMotion());
    };
    restore();
  }, [cast, phases]);

  useEffect(() => {
    // Warming downloads every cast render; skip it on Save-Data / 2G and
    // wait for idle so it never competes with the first paint.
    const conn = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn?.saveData || conn?.effectiveType === "slow-2g" || conn?.effectiveType === "2g") return;
    const later = () =>
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(() => setWarm(true), { timeout: 2000 })
        : window.setTimeout(() => setWarm(true), 0);
    if (document.readyState === "complete") {
      const id = later();
      return () => window.clearTimeout(id);
    }
    let id = 0;
    const onLoad = () => {
      id = later();
    };
    window.addEventListener("load", onLoad, { once: true });
    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(id);
    };
  }, []);

  const go = useCallback(
    (to: number, dir: -1 | 1, dxo = 0) => {
      const next = wrapIndex(to, cast.length);
      if (next === view.pick) return;
      ref.current?.style.setProperty("--dxo", `${dxo}px`);
      setView({ pick: next, prev: view.pick, dir, still: false });
      setSwiped(true);
      setWarm(true);
      const phase = phases[livePhaseIndex(phases, Date.now())];
      try {
        window.localStorage.setItem(HERO_KEY, serializePick(cast[next].name, phase?.id ?? ""));
      } catch {
        // storage unavailable: the pick lasts until reload
      }
      window.dispatchEvent(new CustomEvent(HERO_EVENT, { detail: { index: next } }));
    },
    [cast, phases, view.pick],
  );

  // Parallax: drag, mouse or tilt sets a target; the art eases toward it,
  // slowly, so it drifts rather than snaps.
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  // --px/--py go on the two layers that read them, not the whole hero, so a
  // frame restyles those two and nothing that would only inherit them.
  const farRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const ease = useCallback(() => {
    if (frame.current || reducedMotion()) return;
    const step = () => {
      const c = current.current;
      const g = target.current;
      c.x += (g.x - c.x) * 0.08;
      c.y += (g.y - c.y) * 0.08;
      const done = Math.abs(g.x - c.x) < 0.002 && Math.abs(g.y - c.y) < 0.002;
      if (done) Object.assign(c, g);
      for (const el of [farRef.current, artRef.current]) {
        el?.style.setProperty("--px", c.x.toFixed(3));
        el?.style.setProperty("--py", c.y.toFixed(3));
      }
      frame.current = done ? 0 : requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, []);
  const aim = useCallback(
    (x: number, y: number) => {
      target.current = { x, y };
      ease();
    },
    [ease],
  );

  // Swipe: a sideways drag follows the finger; up and down scrolls the page.
  const drag = useRef<{ id: number; x0: number; y0: number; t0: number; side: boolean; dx: number } | null>(null);
  const endDrag = () => {
    const el = ref.current;
    if (el) {
      delete el.dataset.drag;
      el.style.setProperty("--dx", "0px");
    }
    if (tilt !== "on") aim(0, 0);
  };
  const onDown = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, side: false, dx: 0 };
  };
  const onMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    const el = ref.current;
    if (!el) return;
    if (!d || d.id !== e.pointerId) {
      if (e.pointerType === "mouse" && tilt !== "on") {
        const r = el.getBoundingClientRect();
        aim(clamp1(((e.clientX - r.left) / r.width) * 2 - 1), clamp1(((e.clientY - r.top) / r.height) * 2 - 1));
      }
      return;
    }
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    if (!d.side) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        d.side = true;
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          // the pointer is already gone (released mid-move): drag uncaptured
        }
        el.dataset.drag = "1";
      } else {
        if (Math.abs(dy) > 8) drag.current = null; // a scroll
        return;
      }
    }
    d.dx = dx;
    if (reducedMotion()) return;
    el.style.setProperty("--dx", `${dx * 0.55}px`);
    aim(clamp1(dx / 200), target.current.y);
  };
  const onUp = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.id !== e.pointerId || !d.side) return;
    endDrag();
    const step = swipeStep(d.dx, d.dx / Math.max(1, e.timeStamp - d.t0));
    if (step) go(view.pick + step, step, reducedMotion() ? 0 : d.dx * 0.55);
  };
  const onCancel = () => {
    if (drag.current?.side) endDrag();
    drag.current = null;
  };
  const onLeave = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse" && !drag.current && tilt !== "on") aim(0, 0);
  };
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey || (e.target as Element).closest("a")) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const step = e.key === "ArrowRight" ? 1 : -1;
    go(view.pick + step, step);
  };

  // Tilt: iOS asks for permission on the tap; a phone that never reports a
  // reading (no sensor, blocked by the browser) says so.
  const stopTilt = useRef<(() => void) | null>(null);
  const tiltTimer = useRef(0);
  useEffect(
    () => () => {
      stopTilt.current?.();
      window.clearTimeout(tiltTimer.current);
    },
    [],
  );
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const toggleTilt = async () => {
    if (tilt === "on") {
      stopTilt.current?.();
      stopTilt.current = null;
      setTilt("off");
      aim(0, 0);
      return;
    }
    const DOE = (window as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } })
      .DeviceOrientationEvent;
    try {
      if (DOE?.requestPermission && (await DOE.requestPermission()) !== "granted") {
        setTilt("blocked");
        return;
      }
    } catch {
      setTilt("blocked");
      return;
    }
    let heard = false;
    const onTilt = (ev: DeviceOrientationEvent) => {
      if (ev.beta === null || ev.gamma === null) return;
      heard = true;
      const o = tiltOffset(ev.beta, ev.gamma);
      aim(o.x, o.y);
    };
    window.addEventListener("deviceorientation", onTilt);
    const stop = () => window.removeEventListener("deviceorientation", onTilt);
    stopTilt.current = stop;
    setTilt("on");
    window.clearTimeout(tiltTimer.current);
    tiltTimer.current = window.setTimeout(() => {
      if (heard || stopTilt.current !== stop) return;
      stop();
      stopTilt.current = null;
      setTilt("blocked");
    }, 1500);
  };

  const char = cast[view.pick];
  if (!char) return null;
  const phaseOf = (c: HeroChar) => phases.find((p) => p.id === c.phaseId);
  const charPhase = phaseOf(char);
  // Between versions every card counts to the next one instead.
  const status = versionStatus(phases, nextVersion, t) ?? (charPhase ? heroStatus(charPhase, t) : null);
  const timer = status && now && status.target !== null ? longSpan(status.target - t) : (status?.count ?? status?.when ?? "");
  const marquee = `${char.name}  `.repeat(6);

  const groups = phases
    .map((phase, gi) => ({ phase, big: gi === live, items: cast.flatMap((c, i) => (c.phaseId === phase.id ? [i] : [])) }))
    .filter((g) => g.items.length > 0);

  const charClass = (i: number) => {
    if (i === view.pick) {
      if (view.still) return "hs-char on";
      return `hs-char on ${view.dir > 0 ? "from-r" : view.dir < 0 ? "from-l" : "up"}`;
    }
    if (i === view.prev) return `hs-char ${view.dir > 0 ? "off-l" : "off-r"}`;
    return "hs-char";
  };

  return (
    <section
      ref={ref}
      className={`hs hs-wipe${view.still ? " hs-still" : ""}`}
      style={{ background: char.color }}
      tabIndex={0}
      aria-label="Banner characters. Swipe or use the arrow keys to switch."
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onCancel}
      onPointerLeave={onLeave}
      onKeyDown={onKey}
    >
      <div ref={farRef} className="hs-far" aria-hidden="true">
        {["hs-track", "hs-track rev", "hs-track"].map((cls, i) => (
          <div key={i} className={cls}>
            <span>{marquee}</span>
            <span>{marquee}</span>
          </div>
        ))}
      </div>

      <div className="hs-col">
        <div ref={artRef} className={swiped ? "hs-art" : "hs-art hs-nudge"} aria-hidden="true">
          {cast.map((c, i) =>
            !heroArtShown(i, view.pick, warm) ? null : c.art ? (
              // Only the picked character moves; one swiped away goes back to her still picture,
              // which carries the slide out (components/art/LiveArt.tsx).
              <LiveArt
                key={c.slug}
                rig={i === view.pick ? (c.art.live ?? null) : null}
                className={charClass(i)}
                style={at(c.art.x, c.art.y, c.art.w)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize */}
                <img
                  src={c.art.src}
                  srcSet={c.art.srcSet}
                  sizes={heroArtSizes(c.art.w)}
                  alt=""
                  draggable={false}
                  decoding="async"
                  fetchPriority={i === view.pick ? "high" : "low"}
                />
              </LiveArt>
            ) : c.face ? (
              // eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize
              <img
                key={c.slug}
                className={`${charClass(i)} hs-face`}
                style={at(FACE.x, FACE.y, FACE.w)}
                src={c.face}
                alt=""
                draggable={false}
              />
            ) : null,
          )}
        </div>

        {canTilt && (
          <button type="button" className="hs-tilt hs-press hs-focus" aria-pressed={tilt === "on"} onClick={toggleTilt}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="7.5" y="3.5" width="9" height="17" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2.2" transform="rotate(-16 12 12)" />
              <path d="M3 9c-1.3 2.2-1.3 3.8 0 6M21 9c1.3 2.2 1.3 3.8 0 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            {TILT_LABEL[tilt]}
          </button>
        )}

        {/* Says who's showing after a switch, on every width (the arrows
            are desktop only). Empty until the first switch, so nothing is
            read out on load. */}
        <span className="sr-only" aria-live="polite">
          {swiped ? `${char.name}, ${view.pick + 1} of ${cast.length}` : ""}
        </span>

        {/* Desktop only (CSS): a mouse can't swipe. */}
        <div className="hs-arrows">
          <button type="button" className="hs-arrow hs-press hs-focus" aria-label="Previous character" onClick={() => go(view.pick - 1, -1)}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <span className="hs-at" aria-hidden="true">
            {view.pick + 1} of {cast.length}
          </span>
          <button type="button" className="hs-arrow hs-press hs-focus" aria-label="Next character" onClick={() => go(view.pick + 1, 1)}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* The h1 node stays put across switches (it may hold focus: the
            Shell focuses it after a page change); the parts around it are
            keyed by the pick so their entrances replay. */}
        <>
          {char.tier && (
            <Link key={`stamp-${view.pick}`} href={`/characters#${tierId(char.tier)}`} className="hs-stamp hs-focus" aria-label={`Tier ${char.tier} on the tier list`}>
              <b>{char.tier}</b>
              <span>tier</span>
            </Link>
          )}
          <div className="hs-info">
            {status && (
              <div key={`tag-${view.pick}`} className="hs-in hs-tag">
                <span>
                  <span>{status.tag}</span>
                </span>
              </div>
            )}
            <h1 className={`hs-name${char.name.length > 6 ? " hs-name-long" : ""}`}>
              <span key={view.pick} className="hs-slam">
                {char.name}
              </span>
            </h1>
            <span key={`meta-${view.pick}`} className="hs-in hs-meta">
              {char.meta}
            </span>
            <div key={`panel-${view.pick}`} className="hs-in hs-panel">
              {char.pullShort && (
                <div className="hs-pull">
                  <span style={{ background: char.color }}>Pull?</span>
                  <b>{char.pullShort}</b>
                </div>
              )}
              {char.mates.length > 0 && (
                <Link href="/teams" className="hs-mates hs-focus-k">
                  <span className="hs-mates-label">Best with</span>
                  <span className="hs-faces">
                    {char.mates.map((m) => (
                      // eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize
                      <img key={m.slug} src={`/images/chars/w280/${m.slug}.webp`} alt="" width={34} height={34} loading="lazy" decoding="async" />
                    ))}
                  </span>
                  <b>{joinNames(char.mates.map((m) => m.name))}</b>
                </Link>
              )}
              {status && (
                <div className="hs-timer">
                  <span className="hs-timer-head">
                    <span>{status.timerLabel}</span>
                    <span>{status.when}</span>
                  </span>
                  <span className="hs-count">{timer}</span>
                  <span className="hs-bar">
                    <span style={{ width: `${status.pct}%`, background: char.color }} />
                  </span>
                  {status.link && (
                    <Link href={status.link.href} className="hs-link hs-focus-k">
                      {status.link.text}
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </>

        <div className="hs-strip">
          {groups.map((g) => {
            const next = heroStatus(g.phase, t).state === "next";
            return (
              <div key={g.phase.id} className="hs-group">
                <span className="hs-chip">{stripLabel(g.phase, t)}</span>
                <div className="hs-tiles">
                  {g.items.map((i) => {
                    const c = cast[i];
                    const on = i === view.pick;
                    return (
                      <button
                        key={c.slug}
                        type="button"
                        className={`hs-tile hs-press hs-focus${g.big ? " hs-tile-big" : ""}${on ? " on" : ""}${next && !on ? " later" : ""}`}
                        style={{ animationDelay: `${420 + i * 70}ms`, background: on ? c.color : undefined }}
                        aria-label={`Show ${c.name}`}
                        aria-pressed={on}
                        onClick={() => go(i, i > view.pick ? 1 : -1)}
                      >
                        {c.art ? (
                          // eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize
                          <img
                            src={c.art.src}
                            srcSet={c.art.tileSrcSet}
                            sizes={`${c.art.tw}px`}
                            style={at(c.art.tx, c.art.ty, c.art.tw)}
                            alt=""
                            draggable={false}
                            fetchPriority="low"
                          />
                        ) : c.face ? (
                          // eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize
                          <img className="hs-tile-face" src={c.face} alt="" draggable={false} fetchPriority="low" />
                        ) : (
                          <span className="hs-tile-letter" aria-hidden="true">
                            {c.name.charAt(0)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
