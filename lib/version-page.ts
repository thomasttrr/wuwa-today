/* The Version page's rail, as pure functions: the live version's tab, and
   the next version's tab when it has a launch day and a written preview.
   It reads the launch time, never the banners, so Muse adding the next
   version's banners early doesn't move the tabs. All times server time. */

import { formatServerDay, formatServerWeekday, relSpan, serverDaysTo } from "./dates";
import { V4_VERSION } from "./v4-cast";

export interface VersionSpan {
  version: string;
  startsAt: string;
  endsAt: string;
}

export interface VersionTab {
  id: string;
  version: string;
  /** The next version's written preview, not a live version. */
  preview: boolean;
  state: "live" | "soon" | "past";
  top: string;
  name: string;
  left: string;
  fill: number;
}

type Next = { version: string; launchAt?: string } | null;

/** Versions with a written preview on the page. */
export const VERSION_PREVIEWS: readonly string[] = [V4_VERSION];

/** "4.0" gives "4-0", the tab's id and hash. */
export const tabHash = (version: string): string => version.replace(/\./g, "-");

/** The next version, unless the block still names the live one: Muse moved
 *  `_meta` to it and hasn't deleted the nextVersion block yet. */
export function upcoming<T extends { version: string }>(next: T | null, live: string): T | null {
  return next && next.version !== live ? next : null;
}

const hasTab = (next: Next, previews: readonly string[]): next is { version: string; launchAt: string } =>
  !!next?.launchAt && previews.includes(next.version);

export function versionTabs(current: VersionSpan, nextBlock: Next, previews: readonly string[], now: number): VersionTab[] {
  const next = upcoming(nextBlock, current.version);
  const start = Date.parse(current.startsAt);
  const end = Date.parse(current.endsAt);
  const launch = hasTab(next, previews) ? Date.parse(next.launchAt) : Infinity;
  const stop = Math.min(end, launch);
  // No phases for the live version yet: no dates to count from.
  const dated = Number.isFinite(start) && Number.isFinite(end);
  const ended = dated && now >= stop;
  const live: VersionTab = {
    id: tabHash(current.version),
    version: current.version,
    preview: false,
    state: ended ? "past" : "live",
    top: ended ? "Ended" : "Live now",
    name: current.version,
    left: !dated ? "Dates not announced yet" : ended ? formatServerDay(current.endsAt) : `${relSpan(stop - now)} left`,
    fill: !dated ? 0 : ended ? 100 : Math.max(0, Math.min(100, ((now - start) / (stop - start)) * 100)),
  };
  if (!hasTab(next, previews)) return [live];

  const out = now >= launch;
  const days = serverDaysTo(launch, now);
  return [
    live,
    {
      id: tabHash(next.version),
      version: next.version,
      preview: true,
      state: out ? "live" : "soon",
      top: out ? "Out now" : `From ${formatServerDay(next.launchAt)}`,
      name: next.version,
      left: out ? "Notes not written yet" : days === 0 ? "today" : days === 1 ? "in 1 day" : `in ${days} days`,
      fill: out ? 100 : 0,
    },
  ];
}

/** A hash naming a tab wins; else the next tab once it has launched; else the live tab. */
export function openingTab(tabs: readonly VersionTab[], hash: string, now: number, next: { launchAt?: string } | null): number {
  const byHash = tabs.findIndex((t) => t.id === hash.replace(/^#/, ""));
  if (byHash >= 0) return byHash;
  const preview = tabs.findIndex((t) => t.preview);
  if (preview >= 0 && next?.launchAt && now >= Date.parse(next.launchAt)) return preview;
  return 0;
}

/** Where a landing hash scrolls: a section on the page shows its heading;
 *  a tab's own hash, or a section that isn't rendered, shows the top. */
export function landingScroll(hash: string, tabIds: readonly string[], found: boolean): "top" | "section" {
  return !tabIds.includes(hash) && found ? "section" : "top";
}

/** For a next version with a launch day but no written preview: one line on the live tab. */
export function nextLaunchRow(next: Next, previews: readonly string[]): string | null {
  if (!next?.launchAt || previews.includes(next.version)) return null;
  return `Version ${next.version} launches ${formatServerWeekday(next.launchAt)}`;
}
