"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { ServerId, ServerOption } from "@/lib/dates";
import {
  DEFAULT_SERVER,
  inferServerRegion,
  nextServerRegion,
  parseServerRegion,
  SERVER_KEY,
  serverOption,
} from "@/lib/server-region";

const listeners = new Set<() => void>();
let unsaved: ServerId | null = null;
let inferredCache: ServerId | null = null;

function browserDefault(): ServerId {
  if (inferredCache !== null) return inferredCache;
  try {
    inferredCache = inferServerRegion(Intl.DateTimeFormat().resolvedOptions().timeZone || "");
  } catch {
    inferredCache = DEFAULT_SERVER;
  }
  return inferredCache;
}

export function readServerRegion(): ServerId {
  if (unsaved !== null) return unsaved;
  try {
    const saved = parseServerRegion(window.localStorage.getItem(SERVER_KEY));
    if (saved) return saved;
  } catch {
    // storage unavailable
  }
  return browserDefault();
}

export function writeServerRegion(id: ServerId): void {
  try {
    window.localStorage.setItem(SERVER_KEY, id);
    unsaved = null;
  } catch {
    unsaved = id;
  }
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === SERVER_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const serverNull = () => null;

/**
 * The visitor's chosen game server (America -5, Europe +1, Asia/SEA +8).
 * Returns `region: null` during SSR/hydration so static HTML never mismatches.
 */
export default function useServerRegion(): {
  region: ServerId | null;
  option: ServerOption;
  setRegion: (id: ServerId) => void;
  cycleRegion: () => void;
} {
  const region = useSyncExternalStore<ServerId | null>(subscribe, readServerRegion, serverNull);
  const option = serverOption(region ?? DEFAULT_SERVER);
  const setRegion = useCallback((id: ServerId) => writeServerRegion(id), []);
  const cycleRegion = useCallback(() => writeServerRegion(nextServerRegion(readServerRegion())), []);
  return { region, option, setRegion, cycleRegion };
}
