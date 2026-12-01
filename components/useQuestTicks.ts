"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { parseTicks, questKey, toggleTick } from "@/lib/quests";

/* Quest ticks: one store for Home's quest log, the Banners calculator and
   the Events page. Read as an external store, so the static HTML shows
   nothing ticked. Every read goes to storage, so a tick another tab saved
   while no reader here was listening still shows. A tick reaches every
   reader in this tab through the listeners, and other tabs through the
   storage event. If storage refuses a write, the ticks hold here until the
   page reloads. */
const PREFIX = questKey("");
const listeners = new Set<() => void>();
const unsaved = new Map<string, string>();

/** The saved ticks for one version's key, as stored. */
export function readTicks(key: string): string | null {
  const held = unsaved.get(key);
  if (held !== undefined) return held;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null; // storage unavailable: nothing ticked
  }
}

/** Flips one tick, saves it and tells every reader in this tab. Starts from
 *  the latest saved ticks, so two quick taps both land. */
export function flipTick(key: string, id: string): void {
  const next = toggleTick(readTicks(key), id);
  try {
    window.localStorage.setItem(key, next);
    unsaved.delete(key);
  } catch {
    unsaved.set(key, next); // storage unavailable: ticks last until the page reloads
  }
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key.startsWith(PREFIX)) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const none = () => null;

/** This version's ticked event ids, and a toggle that saves and tells
 *  every other reader. */
export default function useQuestTicks(version: string): { ticks: ReadonlySet<string>; toggle: (id: string) => void } {
  const key = questKey(version);
  const raw = useSyncExternalStore(subscribe, () => readTicks(key), none);
  const ticks = useMemo(() => parseTicks(raw), [raw]);
  const toggle = useCallback((id: string) => flipTick(key, id), [key]);
  return { ticks, toggle };
}
