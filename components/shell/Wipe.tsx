"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { pageName } from "@/lib/nav";
import { wipeTarget } from "@/lib/wipe";
import { prefersReducedMotion } from "./Dock";

const GROW_MS = 180;
const LIFT_MS = 220;
/** A slow route still gets its curtain lifted. */
const GIVE_UP_MS = 4000;

/** What the curtain says: the nav page's name, else the link's own words
 *  when they're short enough to read as a name. */
function nameFor(a: HTMLAnchorElement, path: string, version: string): string {
  const nav = pageName(new URL(path, window.location.href).pathname, version);
  if (nav) return nav;
  const own = a.getAttribute("aria-label") || a.innerText || "";
  const line = own.split("\n").map((s) => s.trim()).find(Boolean) ?? "";
  return line.length > 32 ? "" : line;
}

/**
 * The colour wipe between pages: a circle in the character's colour grows
 * from the tap and shows the new page's name, the route starts loading at
 * once behind it, then the curtain lifts once the circle has grown and the
 * new page has arrived. About 0.4 seconds. With reduced motion, or no Web
 * Animations, links navigate the normal way.
 */
export default function Wipe({ version }: { version: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtainRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  /** The wipe in progress: the page it started on, whether the circle has
   *  finished growing, and whether the new page has arrived. The curtain
   *  lifts only when both are true, so a cached route never lifts it early. */
  const run = useRef<{ from: string; grown: boolean; arrived: boolean; lifting: boolean } | null>(null);
  const maybeLiftRef = useRef<() => void>(() => {});

  useEffect(() => {
    const curtain = curtainRef.current;
    const name = nameRef.current;
    if (!curtain || !name) return;
    let timers: number[] = [];
    const clear = () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers = [];
    };
    const hide = () => {
      clear();
      curtain.getAnimations().forEach((a) => a.cancel());
      curtain.hidden = true;
      run.current = null;
    };
    const lift = () => {
      if (!run.current || run.current.lifting) return;
      run.current.lifting = true;
      clear();
      curtain.animate([{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], {
        duration: LIFT_MS,
        easing: "cubic-bezier(.7, 0, .3, 1)",
        fill: "forwards",
      });
      // Timers rather than animation promises: they still fire in a tab the
      // browser isn't painting.
      timers.push(window.setTimeout(hide, LIFT_MS));
    };
    /** Lift once the circle has grown AND the new page is in; either one
     *  alone (a fast cached route, a slow one) is not enough. */
    const maybeLift = () => {
      const r = run.current;
      if (!r || r.lifting || !r.grown || !r.arrived) return;
      lift();
    };
    maybeLiftRef.current = maybeLift;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!(a instanceof HTMLAnchorElement)) return;
      const to = wipeTarget(
        e,
        { href: a.href, target: a.target, download: a.hasAttribute("download"), noWipe: a.hasAttribute("data-no-wipe") },
        window.location.href,
      );
      if (!to) return;
      if (run.current) {
        e.preventDefault(); // one page change at a time
        return;
      }
      if (prefersReducedMotion() || typeof curtain.animate !== "function") return;
      // Ahead of next/link's own handler, which skips prevented clicks.
      e.preventDefault();

      // From the tap; a keyboard Enter grows from the link's middle.
      const r = a.getBoundingClientRect();
      const x = e.detail === 0 ? r.left + r.width / 2 : e.clientX;
      const y = e.detail === 0 ? r.top + r.height / 2 : e.clientY;
      const reach = Math.ceil(Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)));
      name.textContent = nameFor(a, to, version);
      const thisRun = { from: window.location.pathname, grown: false, arrived: false, lifting: false };
      run.current = thisRun;
      curtain.hidden = false;
      curtain.animate(
        [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${reach}px at ${x}px ${y}px)` }],
        { duration: GROW_MS, easing: "cubic-bezier(.3, 0, .2, 1)", fill: "forwards" },
      );
      // The route loads during the grow, not after it.
      router.push(to);
      timers.push(
        window.setTimeout(() => {
          if (run.current !== thisRun) return;
          thisRun.grown = true;
          maybeLift();
        }, GROW_MS),
      );
      timers.push(window.setTimeout(lift, GIVE_UP_MS));
    };

    // Capture: runs before the page's own click handlers.
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      hide();
    };
  }, [router, version]);

  // The new page is in: mark it arrived; the curtain lifts once the circle
  // has also finished growing.
  useEffect(() => {
    if (run.current && pathname !== run.current.from) {
      run.current.arrived = true;
      maybeLiftRef.current();
    }
  }, [pathname]);

  return (
    <div ref={curtainRef} className="sh-wipe" hidden aria-hidden="true">
      <span ref={nameRef} className="sh-wipe-name" />
    </div>
  );
}
