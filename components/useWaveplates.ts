"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  clampWaveplates,
  parseWaveplates,
  serializeWaveplates,
  spendWaveplates,
  WAVEPLATES_KEY,
  type WaveplateSave,
} from "@/lib/waveplates";

const listeners = new Set<() => void>();
let unsaved: string | null | undefined;

function readRaw(): string | null {
  if (unsaved !== undefined) return unsaved;
  try {
    return window.localStorage.getItem(WAVEPLATES_KEY);
  } catch {
    return null;
  }
}

function writeRaw(next: string | null): void {
  try {
    if (next === null) window.localStorage.removeItem(WAVEPLATES_KEY);
    else window.localStorage.setItem(WAVEPLATES_KEY, next);
    unsaved = undefined;
  } catch {
    unsaved = next;
  }
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === WAVEPLATES_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const none = () => null;

export default function useWaveplates(): {
  saved: WaveplateSave | null;
  setWaveplates: (amount: number, nowMs?: number) => void;
  spend: (amount: number, nowMs?: number) => void;
  clear: () => void;
} {
  const raw = useSyncExternalStore(subscribe, readRaw, none);
  const saved = useMemo(() => parseWaveplates(raw), [raw]);

  const setWaveplates = useCallback((amount: number, nowMs = Date.now()) => {
    writeRaw(serializeWaveplates({ base: clampWaveplates(amount), savedAt: nowMs }));
  }, []);

  const spend = useCallback((amount: number, nowMs = Date.now()) => {
    const cur = parseWaveplates(readRaw());
    if (!cur) return;
    writeRaw(serializeWaveplates(spendWaveplates(cur, amount, nowMs)));
  }, []);

  const clear = useCallback(() => {
    writeRaw(null);
  }, []);

  return { saved, setWaveplates, spend, clear };
}
