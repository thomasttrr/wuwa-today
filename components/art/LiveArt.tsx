"use client";

/**
 * A character picture that comes alive. The still <img> (children) is drawn first and stays the
 * fallback. Once the page has loaded, the art is near the screen and motion is welcome, a canvas
 * playing the character's idle loop fades in over it (rig-engine.ts, loaded only then, while
 * rig-files.ts downloads the rig alongside it). Anything that fails leaves the still picture.
 *
 * One character moves at a time (artTurns): the open Menu's art outranks the page's, which holds
 * its last frame until the Menu closes.
 *
 * No pause button (Tom, 2026-12-08): the device's Reduce Motion setting is the off switch, and
 * with it on, no animation code or rig file is ever requested. Save-Data and 2G keep it still too.
 *
 * `?art=` flags, for checking a rig by eye (comma-separated):
 *   check  keeps the still picture and shows the rig's setup pose over it at half strength,
 *          to check their alignment
 *   30     caps the loop at 30 fps instead of 60
 *   nomip  turns off mipmapped textures
 *   off    keeps every picture still
 */
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { artTurns, canvasBox, coverCanvas, prefersStill, type LiveRig } from "@/lib/live-art";
import type { RigPlayer } from "./rig-engine";
import { fetchRigFiles } from "./rig-files";

/** How long the canvas takes to fade in; app/select.css hides the still after it. */
const FADE_MS = 320;

type Connection = { saveData?: boolean; effectiveType?: string };

function artFlags(): Set<string> {
  const value = new URLSearchParams(window.location.search).get("art") ?? "";
  return new Set(value.split(",").filter(Boolean));
}

const turns = artTurns();

/** Holds every lower-ranked art still while `active`: the open Menu covers the page, live art or not. */
export function useArtHold(active: boolean, rank = 1) {
  useEffect(() => (active ? turns.claim(rank, () => {}) : undefined), [active, rank]);
}

/** Runs `fn` when the browser is idle (soon after, where it can't say). Returns a cancel function. */
function whenIdle(fn: () => void): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(fn, { timeout: 1500 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(fn, 300);
  return () => window.clearTimeout(id);
}

export function LiveArt({
  rig,
  rank = 0,
  cover,
  className,
  style,
  children,
}: {
  rig: LiveRig | null;
  /** Which art plays when two are on screen: the higher rank (the Menu is 1). */
  rank?: number;
  /**
   * The box crops the picture with `object-fit: cover` and `object-position: x y` (fractions)
   * instead of showing all of it: the canvas follows the same crop (Banners, Version).
   */
  cover?: { aspect: number; x: number; y: number };
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const coverAspect = cover?.aspect;
  const coverX = cover?.x ?? 0.5;
  const coverY = cover?.y ?? 0.5;

  useEffect(() => {
    const box = boxRef.current;
    if (!rig || !box) return;
    const flags = artFlags();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const conn = (navigator as Navigator & { connection?: Connection }).connection;
    const still = prefersStill({ reducedMotion: motion.matches, saveData: conn?.saveData, effectiveType: conn?.effectiveType });
    if (still || flags.has("off")) return;

    const abort = new AbortController();
    let canvas: HTMLCanvasElement | null = null;
    let player: RigPlayer | null = null;
    let resizer: ResizeObserver | null = null;
    let cancelIdle: (() => void) | null = null;
    let loaded = document.readyState === "complete";
    let inView = false;
    let stopped = false;

    // Play only while the art is on screen, the tab is showing and no higher-ranked art is.
    const sync = () => {
      if (!player) return;
      if (inView && document.visibilityState === "visible" && turns.mayPlay(rank)) player.play();
      else player.pause();
    };
    const release = turns.claim(rank, sync);

    // Back to the still picture for the rest of the visit: on failure, a lost GPU context,
    // Reduce Motion switched on, or unmount.
    const stop = () => {
      if (stopped) return;
      stopped = true;
      cancelIdle?.();
      abort.abort();
      resizer?.disconnect();
      player?.dispose();
      player = null;
      canvas?.remove();
      delete box.dataset.live;
      // An art that went back to its still picture no longer holds the others still.
      release();
    };

    // A cropped picture moves with its box's size, so the canvas is placed in px and again on
    // every resize; a whole picture's canvas sits in percentages of the box.
    const place = (cv: HTMLCanvasElement) => {
      if (coverAspect === undefined) return;
      const c = coverCanvas(box.clientWidth, box.clientHeight, coverAspect, coverX, coverY, rig.bleed);
      Object.assign(cv.style, { left: `${c.left}px`, top: `${c.top}px`, width: `${c.width}px`, height: `${c.height}px` });
    };

    const start = async () => {
      const cv = document.createElement("canvas");
      cv.setAttribute("aria-hidden", "true");
      Object.assign(cv.style, coverAspect === undefined ? canvasBox(rig.bleed) : {}, {
        position: "absolute",
        pointerEvents: "none",
        opacity: "0",
        transition: `opacity ${FADE_MS}ms ease-out`,
      });
      // How far the canvas reaches above and below the picture, for a sheet that fades the
      // picture with a mask (the Menu's) to line the canvas's mask up with it.
      cv.style.setProperty("--art-bt", String(rig.bleed[0]));
      cv.style.setProperty("--art-bb", String(rig.bleed[2]));
      place(cv);
      canvas = cv;
      box.append(cv);
      try {
        // The rig's files and the player's code download side by side.
        const files = fetchRigFiles(rig, abort.signal);
        files.catch(() => {}); // a failure is handled where it's awaited (createRigPlayer)
        const { createRigPlayer } = await import("./rig-engine");
        if (stopped) return;
        const check = flags.has("check");
        const ready = await createRigPlayer(cv, rig, files, {
          signal: abort.signal,
          fps: flags.has("30") ? 30 : 60,
          mipmaps: !flags.has("nomip"),
          freeze: check,
          onFirstFrame: () => {
            cv.style.opacity = check ? "0.5" : "1";
            box.dataset.live = check ? "check" : "on";
          },
          onLost: stop,
        });
        if (stopped) {
          ready.dispose();
          return;
        }
        player = ready;
        resizer = new ResizeObserver(() => {
          place(cv);
          player?.resize();
        });
        // A covering canvas is sized from its box by place(), so the box is the one to watch
        // (watching both ran this twice per resize); otherwise the canvas follows its box in CSS.
        resizer.observe(coverAspect !== undefined ? box : cv);
        sync();
      } catch (e) {
        if (!stopped && process.env.NODE_ENV !== "production") console.warn("[live art] keeping the still picture:", e);
        stop();
      }
    };

    const maybeStart = () => {
      if (!loaded || !inView || canvas || cancelIdle || stopped) return;
      cancelIdle = whenIdle(() => {
        cancelIdle = null;
        if (inView && !canvas && !stopped) void start();
      });
    };

    const onLoad = () => {
      loaded = true;
      maybeStart();
    };
    const onMotion = () => {
      if (motion.matches) stop();
    };
    const seen = new IntersectionObserver(
      (entries) => {
        inView = entries[entries.length - 1].isIntersecting;
        maybeStart();
        sync();
      },
      { rootMargin: "200px 0px" },
    );
    seen.observe(box);
    if (!loaded) window.addEventListener("load", onLoad, { once: true });
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", onMotion);

    return () => {
      seen.disconnect();
      window.removeEventListener("load", onLoad);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", onMotion);
      stop();
    };
  }, [rig, rank, coverAspect, coverX, coverY]);

  return (
    <span ref={boxRef} className={className} style={style}>
      {children}
    </span>
  );
}
