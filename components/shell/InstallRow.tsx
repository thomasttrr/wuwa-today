"use client";

import { useState, useSyncExternalStore } from "react";
import { installMode, isIos } from "@/lib/offline";

/** Chrome's install prompt, held from the moment the page loads (it fires
    once, often before the Menu opens). */
type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let held: PromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    held = e as PromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    held = null;
    notify();
  });
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Whether the site runs from the home screen, and whether it's an iPhone:
    read once on the phone (null in the static HTML). */
let env: { standalone: boolean; ios: boolean } | null = null;
const readEnv = () => {
  if (!env) {
    const nav = navigator as Navigator & { standalone?: boolean };
    env = {
      standalone: window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true,
      ios: isIos(nav.userAgent, nav.maxTouchPoints ?? 0),
    };
  }
  return env;
};

/**
 * "Add to home screen" at the foot of the Menu: Chrome's own prompt, or on
 * an iPhone (no prompt there) the two steps. Hidden once the site runs from
 * the home screen, and where neither works. Nothing in the static HTML.
 */
export default function InstallRow() {
  const canPrompt = useSyncExternalStore(
    subscribe,
    () => held !== null,
    () => false,
  );
  const env = useSyncExternalStore(subscribe, readEnv, () => null);
  const [steps, setSteps] = useState(false);
  const mode = env ? installMode({ ...env, canPrompt }) : null;
  if (!mode) return null;

  const onClick = async () => {
    if (mode === "ios") {
      setSteps((s) => !s);
      return;
    }
    const e = held;
    if (!e) return;
    await e.prompt();
    await e.userChoice.catch(() => null);
    held = null;
    notify();
  };

  return (
    <div className="pm-install">
      <button type="button" className="pm-install-btn sh-focus" aria-expanded={mode === "ios" ? steps : undefined} onClick={onClick}>
        Add to home screen
      </button>
      {mode === "ios" && steps && <p className="pm-install-tip">Tap Share, then Add to Home Screen.</p>}
    </div>
  );
}
