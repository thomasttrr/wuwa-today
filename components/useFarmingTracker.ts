"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  FARMING_KEY,
  type FarmingState,
  parseFarming,
  setWeeklyHave,
  toggleFarmItem,
  togglePinned,
} from "@/lib/farming-tracker";

const listeners = new Set<() => void>();
let unsaved: string | null | undefined;

function readRaw(): string | null {
  if (unsaved !== undefined) return unsaved;
  try {
    return window.localStorage.getItem(FARMING_KEY);
  } catch {
    return null;
  }
}

function writeRaw(next: string): void {
  try {
    window.localStorage.setItem(FARMING_KEY, next);
    unsaved = undefined;
  } catch {
    unsaved = next;
  }
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === FARMING_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const none = () => null;

export default function useFarmingTracker(): {
  state: FarmingState;
  togglePin: (slug: string) => void;
  toggleItem: (slug: string, key: string) => void;
  setWeekly: (slug: string, have: number, need: number, key: string) => void;
} {
  const raw = useSyncExternalStore(subscribe, readRaw, none);
  const state = useMemo(() => parseFarming(raw), [raw]);
  const togglePin = useCallback((slug: string) => writeRaw(togglePinned(readRaw(), slug)), []);
  const toggleItem = useCallback((slug: string, key: string) => writeRaw(toggleFarmItem(readRaw(), slug, key)), []);
  const setWeekly = useCallback(
    (slug: string, have: number, need: number, key: string) => writeRaw(setWeeklyHave(readRaw(), slug, have, need, key)),
    [],
  );
  return { state, togglePin, toggleItem, setWeekly };
}
