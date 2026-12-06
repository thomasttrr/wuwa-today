"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { CLAIMED_CODES_KEY, parseClaimedCodes, toggleClaimedCode } from "@/lib/codes-claimed";

const listeners = new Set<() => void>();
let unsaved: string | null | undefined;

function readRaw(): string | null {
  if (unsaved !== undefined) return unsaved;
  try {
    return window.localStorage.getItem(CLAIMED_CODES_KEY);
  } catch {
    return null;
  }
}

function flipCode(code: string): void {
  const next = toggleClaimedCode(readRaw(), code);
  try {
    window.localStorage.setItem(CLAIMED_CODES_KEY, next);
    unsaved = undefined;
  } catch {
    unsaved = next;
  }
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === CLAIMED_CODES_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const none = () => null;

export default function useClaimedCodes(): {
  claimed: ReadonlySet<string>;
  toggle: (code: string) => void;
} {
  const raw = useSyncExternalStore(subscribe, readRaw, none);
  const claimed = useMemo(() => parseClaimedCodes(raw), [raw]);
  const toggle = useCallback((code: string) => flipCode(code), []);
  return { claimed, toggle };
}
