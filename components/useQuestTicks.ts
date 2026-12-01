"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { parseTicks, questKey, toggleTick } from "@/lib/quests";

/* Quest ticks: one store for Home's quest log, the Banners calculator and
   the Events page. Read as an external store, so the static HTML shows
   nothing ticked. A tick reaches every reader in this tab through the
   listeners, and other tabs through the storage event. If storage is off,
   ticks hold until the page reloads. */
const PREFIX = questKey("");
const listeners = new Set<() => void>();
const memory = new Map<string, string | null>();

function read(key: string): string | null {
  if (!memory.has(key)) {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      // storage unavailable: nothing ticked
    }
    memory.set(key, raw);
  }
  return memory.get(key) ?? null;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null) memory.clear();
    else if (e.key.startsWith(PREFIX)) memory.set(e.key, e.newValue);
    else return;
    onChange();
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
  const raw = useSyncExternalStore(subscribe, () => read(key), none);
  const ticks = useMemo(() => parseTicks(raw), [raw]);
  const toggle = useCallback(
    (id: string) => {
      // Start from the latest saved ticks, so two quick taps both land.
      const next = toggleTick(read(key), id);
      memory.set(key, next);
      try {
        window.localStorage.setItem(key, next);
      } catch {
        // storage unavailable: ticks last until the page reloads
      }
      listeners.forEach((l) => l());
    },
    [key],
  );
  return { ticks, toggle };
}
