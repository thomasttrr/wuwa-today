"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { TRAIL_KEY, backFor, parseTrail, popTrail, type TrailEntry } from "@/lib/trail";

/** The saved trail; empty when sessionStorage is unavailable. */
export function readTrail(): TrailEntry[] {
  try {
    return parseTrail(window.sessionStorage.getItem(TRAIL_KEY));
  } catch {
    return [];
  }
}

export function writeTrail(trail: readonly TrailEntry[]): void {
  try {
    window.sessionStorage.setItem(TRAIL_KEY, JSON.stringify(trail));
  } catch {
    // storage unavailable: Back falls back to Home
  }
}

/** Set while a Back navigation is in flight. The Shell's trail recorder skips
 *  that navigation (Task 10), and the page it lands on scrolls to `scrollY`. */
export const backNav: { pending: TrailEntry | null } = { pending: null };

/**
 * Where the back pill goes, and how to get there. Mount it somewhere that is
 * on every page (the top bar), so the scroll restore runs on dock pages too.
 */
export default function useTrail(): { back: TrailEntry; goBack(): void } {
  const pathname = usePathname();
  const router = useRouter();
  const [trail, setTrail] = useState<TrailEntry[]>([]);

  useEffect(() => {
    // Post-hydration restore: the server render never reads storage.
    const read = () => setTrail(readTrail());
    read();
    const target = backNav.pending;
    if (target && target.href === pathname) {
      backNav.pending = null;
      // A passive effect: the new page is committed, and Next.js (told not to
      // scroll) has left it alone.
      window.scrollTo({ top: target.scrollY, behavior: "instant" });
    }
  }, [pathname]);

  const goBack = useCallback(() => {
    const current = readTrail();
    const target = backFor(current);
    writeTrail(popTrail(current));
    backNav.pending = target;
    router.push(target.href, { scroll: false });
  }, [router]);

  return { back: backFor(trail), goBack };
}
