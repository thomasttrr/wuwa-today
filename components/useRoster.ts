"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { parseRoster, ROSTER_KEY, serializeRoster, toggled } from "@/lib/roster";

const listeners = new Set<() => void>();
let unsaved: string | null | undefined;

function readRaw(): string | null {
  if (unsaved !== undefined) return unsaved;
  try {
    return window.localStorage.getItem(ROSTER_KEY);
  } catch {
    return null;
  }
}

function flipRoster(slug: string): void {
  const next = serializeRoster(toggled(parseRoster(readRaw()), slug));
  try {
    window.localStorage.setItem(ROSTER_KEY, next);
    unsaved = undefined;
  } catch {
    unsaved = next;
  }
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === ROSTER_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const serverSnapshot = (): undefined => undefined;

/**
 * The visitor's site-wide roster (owned Resonators), shared across /teams,
 * /characters, /characters/[slug], /banners, and /echo-sets.
 *
 * - Read via useSyncExternalStore so static HTML always starts empty and
 *   changes sync instantaneously across components and browser tabs.
 * - Keeps ROSTER_KEY ("wuwa-today:roster") so existing /teams saves carry over.
 */
export default function useRoster(): [Set<string>, (slug: string) => void, boolean] {
  const raw = useSyncExternalStore<string | null | undefined>(subscribe, readRaw, serverSnapshot);
  const hydrated = raw !== undefined;
  const owned = useMemo(() => parseRoster(raw ?? null), [raw]);
  const toggle = useCallback((slug: string) => flipRoster(slug), []);
  return [owned, toggle, hydrated];
}
