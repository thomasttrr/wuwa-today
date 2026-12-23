import bannersRaw from "../data/banners.json";
import codesRaw from "../data/codes.json";
import eventsRaw from "../data/events.json";
import newsRaw from "../data/news.json";
import { newestFirst, type NewsItem } from "./news";
import type { QuestEvent } from "./quests";
import outfitsRaw from "../data/outfits.json";
import versionNotesRaw from "../data/version-notes.json";
import launchRaw from "../data/launch.json";
import { formatServerDate } from "./dates";
import { codesLiveAt, liveNewestFirst, parseBuildNow, statusAt } from "./status";

export type BannerStatus = "active" | "upcoming" | "ended";
export type CharacterStatus = "new" | "rerun" | "rate-up";

export interface GameCharacter {
  name: string;
  rarity: 4 | 5;
  element: string;
  weaponType: string;
  status: CharacterStatus;
  isNew?: boolean;
  role?: string;
  /** Local path to the character's official full-sprite art, e.g. "/images/hsin-sprite.webp". */
  sprite?: string;
}

export interface BannerWeapon {
  name: string;
  rarity: 5;
  type: string;
  featuredFor: string;
}

export interface Banner {
  id: string;
  version: string;
  phase: string;
  status: BannerStatus;
  startsAt: string;
  endsAt: string;
  timeNote?: string;
  confidence?: "high" | "medium" | "low";
  uncertainFields?: string[];
  characters: GameCharacter[];
  weapons: BannerWeapon[];
  sources: string[];
  /** Local path to official key/splash art used as the card backdrop, e.g. "/images/hsin-splash.webp". */
  image?: string;
  imageAlt?: string;
  imageCredit?: string;
}

export interface BannerHistoryEntry {
  id: string;
  version: string;
  phase: string;
  startsAt: string;
  endsAt: string;
  note: string;
}

/** Officially announced facts about the next version, before its banners are. */
export interface NextVersion {
  version: string;
  /** Official version title, e.g. "Homebound, Into Twilight, Scars and All". */
  title?: string;
  /** ISO time of the preview broadcast. */
  revealAt: string;
  /** Human label for revealAt, e.g. "Fri Nov 6, 6:00 AM ET". */
  revealLabel: string;
  /** Human label for the confirmed launch date, e.g. "Dec 22, 2026" — set once the reveal confirms it. */
  launchLabel?: string;
  /** Start of launch day, server time (Kuro gives the date, not the hour). */
  launchAt?: string;
}

export interface RedeemCode {
  code: string;
  rewards: string;
  expiresAt: string | null;
  addedAt?: string;
  verifiedBy?: string[];
  notes?: string;
}

export type EventType =
  | "limited"
  | "login"
  | "spending"
  | "permanent"
  | "web"
  | "leisure"
  | "exploration"
  | "community"
  | "trial"
  | "recurring";
export type EventStatus = "active" | "upcoming" | "ended";

export interface GameEvent {
  id: string;
  name: string;
  type: EventType;
  status: EventStatus;
  startsAt: string;
  endsAt: string | null;
  timeNote?: string;
  description: string;
  rewards: string;
  /** Rewards come from early coverage, not the in-game notice yet. */
  rewardsUnconfirmed?: boolean;
  /** Optional link to a dedicated guide page on this site. */
  href?: string;
  hrefLabel?: string;
  /** Official event key art, shown as the card's top strip. */
  image?: string;
  /** Astrite the event pays in total; null when there's no fixed total. Quest-log events only. */
  astrite?: number | null;
  /** A quest log row (Home and Events): the reward, what comes with it, what
   *  to do, the full reward line, an optional warning, and whether the row
   *  names the running phase's trial cast. */
  quest?: { reward: string; more: string; todo: string; rewards: string; note?: string; trials?: boolean };
}

export const banners = (bannersRaw as { banners: Banner[] }).banners;
export const bannerHistory = (bannersRaw as { history: BannerHistoryEntry[] }).history;
export const bannerMeta = (bannersRaw as { _meta: { version: string; versionTitle: string; updatedAt: string } })._meta;

export interface VersionNote {
  tag: string;
  title: string;
  text: string;
  href?: string;
}

/** Story & system changes for a version, from the official announcement.
 *  Empty for versions without an entry — /version hides the section. */
export function versionNotesFor(version: string): VersionNote[] {
  const notes = (versionNotesRaw as { notes: Record<string, VersionNote[]> }).notes;
  return notes[version] ?? [];
}

// Codes whose announced expiry has passed are dropped at build time so a stale
// JSON file never advertises a dead code (codes without an expiry stay).
const allActiveCodes = (codesRaw as { active: RedeemCode[] }).active;
export const nextVersion: NextVersion | null =
  (bannersRaw as { nextVersion?: NextVersion }).nextVersion ?? null;

/** One entry in a selector convene's pool. Resonator entries carry the
 *  roster-aware pick line; weapon entries name the character they belong to. */
export interface SelectorPick {
  name: string;
  pickIf?: string;
  reason?: string;
  forCharacter?: string;
  note?: string;
}

/** A Reverb selector convene (Starpath / Tideforge): runs the whole version,
 *  deliberately kept out of the banners array so phase-driven surfaces
 *  (the Banners rail, Up Next) are untouched. */
export interface SelectorConvene {
  id: string;
  name: string;
  kind: "resonator" | "weapon";
  conveneLabel: string;
  startsAt: string;
  endsAt: string;
  note: string;
  rule?: string;
  pool: SelectorPick[];
  sources: string[];
}

export const selectors: SelectorConvene[] =
  (bannersRaw as { selectors?: SelectorConvene[] }).selectors ?? [];

export const codesMeta = (codesRaw as { _meta: { updatedAt: string } })._meta;

export const events = (eventsRaw as { events: GameEvent[] }).events;
export const eventsMeta = (eventsRaw as { _meta: { updatedAt: string } })._meta;

/** Home's quest log: events with quest fields, in file order. Grouped on the
 *  client by the visitor's clock (lib/quests.ts). */
export function questEvents(): QuestEvent[] {
  return events.flatMap((e) =>
    e.quest
      ? [
          {
            id: e.id,
            name: e.name,
            startsAt: e.startsAt,
            endsAt: e.endsAt,
            astrite: e.astrite ?? null,
            ...e.quest,
            ...(e.href ? { href: e.href } : {}),
            ...(e.hrefLabel ? { hrefLabel: e.hrefLabel } : {}),
            ...(e.timeNote ? { timeNote: e.timeNote } : {}),
          },
        ]
      : [],
  );
}

/** News from data/news.json, newest first (Muse writes it; see lib/news.ts). */
export const news: NewsItem[] = newestFirst((newsRaw as { items: NewsItem[] }).items);
export const newsMeta = (newsRaw as { _meta: { updatedAt: string } })._meta;

export interface OutfitItem {
  id: string;
  name: string;
  character: string;
  characterSlug: string | null;
  kind: string;
  version: string;
  availability: string;
  description: string;
  image: string;
  imageAlt: string;
  imageCredit: string;
  sources: string[];
}

export const outfits = (outfitsRaw as { items: OutfitItem[] }).items;
export const outfitsMeta = (outfitsRaw as { _meta: { updatedAt: string } })._meta;

// Status comes from the dates at build time, not the stored `status` field:
// the stored field only changes when someone edits the JSON, so a phase that
// ends between data updates would otherwise stay "live" on the site. The
// stored value is the fallback only when a record has no usable dates.
/* Set WUWA_BUILD_NOW (any ISO date) to preview how the site reads on another
   day, e.g. WUWA_BUILD_NOW=2026-12-22T12:00:00Z npm run build. Unset in
   production, where the real build time is used. A value that doesn't parse
   fails the build (lib/status.ts). */
export const BUILD_NOW = parseBuildNow(process.env.WUWA_BUILD_NOW, Date.now());
export function statusFromDates<T extends { startsAt: string; endsAt: string | null; status: string }>(x: T): string {
  return statusAt(x, BUILD_NOW);
}

// Same build instant as every other status on the page (not Date.now()), so
// a WUWA_BUILD_NOW preview drops the codes that would have expired by then.
export const activeCodes = codesLiveAt(allActiveCodes, BUILD_NOW);

/** Live banners, the most recently started first: [0] is the one to lead with. */
export const activeBanners = liveNewestFirst(banners, BUILD_NOW);
if (activeBanners.length === 0) {
  // The home hero, banners page and accent color are decided at build time.
  // See UPDATE_PLAYBOOK.md ("Scheduled redeploys") — rebuild at each phase boundary.
  console.warn("[wuwa-today] No active banner at build time — the home hero will use fallback art.");
}
export const upcomingBanners = banners.filter((b) => statusFromDates(b) === "upcoming");

/** True while the next version is announced but its real banners aren't in
 *  banners.json yet. Every "next version" surface keys off this, so entering
 *  the banners switches the whole site over without any other edit. */
export const nextVersionPending =
  !!nextVersion && !banners.some((b) => b.version === nextVersion.version);

/** True once the pending next version's launch day has started. */
export function nextVersionLaunched(now: number = BUILD_NOW): boolean {
  return nextVersionPending && !!nextVersion?.launchAt && now >= Date.parse(nextVersion.launchAt);
}

/**
 * The version the game is on at `now`. Normally banners.json `_meta`; but if
 * the next version's launch day has passed before its banners were entered,
 * the next version (provisional: no banner data yet), so page kickers don't
 * keep naming a version that has ended.
 */
export function versionNow(now: number = BUILD_NOW): { version: string; title: string; provisional: boolean } {
  if (nextVersion && nextVersionLaunched(now)) {
    return { version: nextVersion.version, title: nextVersion.title ?? `Version ${nextVersion.version}`, provisional: true };
  }
  return { version: bannerMeta.version, title: bannerMeta.versionTitle, provisional: false };
}

/** Empty-state line when no banner is live and none is scheduled. */
export function noBannerLine(now: number = BUILD_NOW): string {
  if (nextVersion?.launchLabel && nextVersionPending) {
    return nextVersionLaunched(now)
      ? `Version ${nextVersion.version} arrived ${nextVersion.launchLabel}. Its banners go up here once Kuro's official notice is checked.`
      : `Version ${nextVersion.version} launches ${nextVersion.launchLabel}. Kuro hasn't announced its banner order yet.`;
  }
  return "No live banner right now. Check back after the next version livestream.";
}
export const activeEvents = events
  .filter((e) => statusFromDates(e) === "active")
  .sort((a, b) => {
    if (!a.endsAt) return 1;
    if (!b.endsAt) return -1;
    return Date.parse(a.endsAt) - Date.parse(b.endsAt);
  });
export const upcomingEvents = events.filter((e) => statusFromDates(e) === "upcoming");

/**
 * One event by id, for pages that write about a specific event. Throws at
 * build time if the id is missing, so a renamed event can't silently leave a
 * guide page with no dates.
 */
export function eventById(id: string): GameEvent {
  const e = events.find((x) => x.id === id);
  if (!e) throw new Error(`[wuwa-today] events.json has no event with id "${id}"`);
  return e;
}

function newest(stamps: string[]): string {
  return stamps.reduce((a, b) => (Date.parse(b) > Date.parse(a) ? b : a));
}

/** Banner/event "last verified" stamp: the most recent of the two files. */
export function dataUpdatedAt(): string {
  return newest([bannerMeta.updatedAt, eventsMeta.updatedAt]);
}

/** When the redeem-code list was last verified (tracked separately — it ages faster). */
export function codesUpdatedAt(): string {
  return codesMeta.updatedAt;
}

// ---------------------------------------------------------------------------
// Pure date/format helpers live in lib/dates.ts so client components can
// import them without pulling the JSON-backed data above into the browser
// bundle. Re-exported here so every existing lib/data import keeps working.
// ---------------------------------------------------------------------------
export {
  formatDate,
  formatDateWithNote,
  SERVER_TIME_ZONE,
  formatServerDate,
  formatServerDateWithNote,
  SERVER_OPTIONS,
  nextDailyReset,
  nextWeeklyReset,
} from "./dates";
export type { ServerOption } from "./dates";
// Empty-state line for the banners page and the homepage tile. When the
// next banner is the tracked version launch and go-live is still ahead,
// say so in reader time (ET) instead of only the server date — "Nov 12
// (server time)" reads as tomorrow night to a US reader on launch day.
export function nextBannerLine(next: Banner, builtAt: number): string {
  const name = next.characters[0]?.name ?? "the next banner";
  const launch = launchRaw as { version: string; goLiveAt: string };
  const goLive = new Date(launch.goLiveAt).getTime();
  if (launch.version === next.version && goLive > builtAt) {
    const dayFmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York", year: "numeric", month: "numeric", day: "numeric",
    });
    const tonight = dayFmt.format(goLive) === dayFmt.format(builtAt);
    const time = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York", hour: "numeric",
    }).format(goLive);
    return `No live banner right now. Next up: ${name} — Version ${next.version} ${next.phase} opens ${tonight ? "tonight" : "on launch day"} after maintenance, ~${time} ET (${formatServerDate(next.startsAt)} server time).`;
  }
  return `No live banner right now. Next up: ${name} — Version ${next.version} ${next.phase}, from ${formatServerDate(next.startsAt)} (server time).`;
}

