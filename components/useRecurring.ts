"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  type EndgameCycles,
  parseRecurring,
  RECURRING_KEY,
  type RecurringId,
  type RecurringState,
  stepWeeklyBosses,
  toggleRecurringItem,
} from "@/lib/recurring";

const listeners = new Set<() => void>();
let unsaved: string | null | undefined;

function readRaw(): string | null {
  if (unsaved !== undefined) return unsaved;
  try {
    return window.localStorage.getItem(RECURRING_KEY);
  } catch {
    return null;
  }
}

function writeRaw(next: string): void {
  try {
    window.localStorage.setItem(RECURRING_KEY, next);
    unsaved = undefined;
  } catch {
    unsaved = next;
  }
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === RECURRING_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const none = () => null;

export default function useRecurring(): {
  state: RecurringState;
  toggle: (id: Exclude<RecurringId, "weekly-bosses">, cycles: EndgameCycles, now: number, offsetHours: number) => void;
  stepBosses: (delta: number, cycles: EndgameCycles, now: number, offsetHours: number, wrap?: boolean) => void;
} {
  const raw = useSyncExternalStore(subscribe, readRaw, none);
  const state = useMemo(() => parseRecurring(raw), [raw]);
  const toggle = useCallback(
    (id: Exclude<RecurringId, "weekly-bosses">, cycles: EndgameCycles, now: number, offsetHours: number) => {
      writeRaw(toggleRecurringItem(readRaw(), id, cycles, now, offsetHours));
    },
    [],
  );
  const stepBosses = useCallback(
    (delta: number, cycles: EndgameCycles, now: number, offsetHours: number, wrap = true) => {
      writeRaw(stepWeeklyBosses(readRaw(), delta, cycles, now, offsetHours, wrap));
    },
    [],
  );
  return { state, toggle, stepBosses };
}
