/* Offline and add-to-home-screen (improvement #10, Tom, Dec 2026). The
   service worker is public/sw.js (plain JS, served as is); these are the
   pure pieces the pages use. Client-safe: no lib/data.ts import. */

import { pageName } from "./nav";
import { isSafeSitePath } from "./url";

/** The service worker's caches. public/sw.js names the same four
    (tests/offline-sw.test.ts checks); bump the version in both to start
    every phone afresh. */
export const SHELL_CACHE = "shell-v2";
export const PAGES_CACHE = "pages-v2";
export const ASSETS_CACHE = "assets-v2";
export const IMAGES_CACHE = "images-v2";

const titleCase = (slug: string) =>
  slug
    .split("-")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");

/** The pages saved on this phone, for the offline page: each with its
    name (a Resonator's from its address), Home first, then A to Z. */
export function savedPageList(urls: readonly string[], version: string): { href: string; label: string }[] {
  const seen = new Set<string>();
  const out: { href: string; label: string }[] = [];
  for (const u of urls) {
    let href: string;
    try {
      href = new URL(u).pathname;
    } catch {
      continue;
    }
    if (!isSafeSitePath(href) || href === "/offline" || seen.has(href)) continue;
    seen.add(href);
    const res = /^\/characters\/([^/]+)$/.exec(href);
    const label = pageName(href, version) ?? (res ? titleCase(res[1]) : titleCase(href.split("/").filter(Boolean).pop() ?? ""));
    if (label) out.push({ href, label });
  }
  return out.sort((a, b) => (a.href === "/" ? -1 : b.href === "/" ? 1 : a.label.localeCompare(b.label)));
}

/** The strip under the bar while offline: the page is as of its build. */
export function offlineStripText(builtAt: number, timeZone?: string): string {
  const when = new Date(builtAt).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
    timeZone,
  });
  return `Offline. This page is as of ${when}.`;
}

/** iPhone or iPad. An iPad's Safari says it's a Mac, but a Mac has no touch. */
export function isIos(ua: string, maxTouchPoints: number): boolean {
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 1);
}

/** What the Menu's "Add to home screen" row does: the browser's own prompt,
    the iPhone steps, or nothing (installed already, or no way to). */
export function installMode({ standalone, canPrompt, ios }: { standalone: boolean; canPrompt: boolean; ios: boolean }): "prompt" | "ios" | null {
  if (standalone) return null;
  if (canPrompt) return "prompt";
  return ios ? "ios" : null;
}
