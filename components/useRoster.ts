"use client";

import { useCallback, useEffect, useState } from "react";
import { parseRoster, ROSTER_KEY, serializeRoster, toggled } from "@/lib/roster";

/**
 * The visitor's roster (owned Resonators), shared by /teams and /tier-list.
 *
 * - Restored after hydration, so the static HTML never depends on storage.
 * - Follows other tabs: a change saved in one tab shows up in the others.
 * - A toggle starts from the latest stored roster, not this tab's copy, so
 *   two open tabs can't overwrite each other's changes.
 * - Without storage (private mode, blocked) it still works for the visit.
 */
export default function useRoster(): [Set<string>, (slug: string) => void] {
  const [owned, setOwned] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const read = () => {
      try {
        setOwned(parseRoster(window.localStorage.getItem(ROSTER_KEY)));
      } catch {
        // storage unavailable: roster stays session-only
      }
    };
    // Post-hydration restore: the server render never reads localStorage.
    read();
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === ROSTER_KEY) read();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggle = useCallback((slug: string) => {
    try {
      const stored = window.localStorage.getItem(ROSTER_KEY);
      if (stored !== null) {
        const next = toggled(parseRoster(stored), slug);
        window.localStorage.setItem(ROSTER_KEY, serializeRoster(next));
        setOwned(next);
        return;
      }
    } catch {
      // storage unavailable: fall through to this tab's copy
    }
    setOwned((prev) => {
      const next = toggled(prev, slug);
      try {
        window.localStorage.setItem(ROSTER_KEY, serializeRoster(next));
      } catch {
        // storage unavailable: roster stays session-only
      }
      return next;
    });
  }, []);

  return [owned, toggle];
}
