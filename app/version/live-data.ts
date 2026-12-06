/* The Version page's data, assembled at build time from the same files as
   every other page: the live version (bannerMeta.version), its phases,
   events, codes, cosmetics and newcomer, and the sections the live tab
   draws. Plain TypeScript (no JSX), so the link tests read the same list
   of sections the page renders. */
import { activeCodes, bannerMeta, banners, events, outfits, versionNotesFor, type GameEvent, BUILD_NOW, nextVersion } from "@/lib/data";
import { getCharacterByName } from "@/lib/characters";
import { getPrefarmGuide } from "@/lib/prefarm";
import type { IndexRow } from "@/lib/split-index";
import { nextLaunchRow, upcoming, VERSION_PREVIEWS } from "@/lib/version-page";
import launch from "@/data/launch.json";
import rendersData from "@/data/renders.json";

/** The launch checklist's gates (data/launch.json, server times). */
export const T = {
  predownload: Date.parse(launch.predownloadOpensAt),
  maintenance: Date.parse(launch.maintenanceStartsAt),
  goLive: Date.parse(launch.goLiveAt),
  hideAfter: Date.parse(launch.sectionHideAfter),
};

/** The checklist shows until the version it launched ends. */
export function launchSectionActive(now: number): boolean {
  return now < T.hideAfter;
}

export const V = bannerMeta.version;
/* The version after V. Null once Muse has moved `_meta` to it, even if the
   nextVersion block hasn't been deleted yet, so there is never a second V tab. */
export const NEXT = upcoming(nextVersion ?? null, V);
export const phases = banners.filter((b) => b.version === V).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
export const versionStart = phases[0]?.startsAt ?? "";
export const versionEnd = phases[phases.length - 1]?.endsAt ?? "";

export const versionNotes = versionNotesFor(V);

export const versionEvents: GameEvent[] =
  versionStart && versionEnd
    ? events
        .filter((e) => Date.parse(e.startsAt) >= Date.parse(versionStart) && Date.parse(e.startsAt) <= Date.parse(versionEnd))
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    : [];

/* Event groups, in the order a player cares about them. */
export const EVENT_GROUPS: { type: GameEvent["type"]; label: string }[] = [
  { type: "limited", label: "Limited events and convenes" },
  { type: "login", label: "Log-in rewards" },
  { type: "leisure", label: "Leisure" },
  { type: "spending", label: "Spending events" },
  { type: "exploration", label: "Exploration" },
  { type: "trial", label: "Trials" },
  { type: "web", label: "Web events" },
  { type: "community", label: "Community" },
  { type: "permanent", label: "Permanent additions" },
];
export const eventGroups = EVENT_GROUPS.map((g) => ({ ...g, items: versionEvents.filter((e) => e.type === g.type) })).filter((g) => g.items.length > 0);
/* Before the in-game notice most events carry the same timing note: print
   the most common one once under the heading, and only the notes that say
   something different on their own rows. */
export const noteCounts = new Map<string, number>();
for (const e of versionEvents) if (e.timeNote) noteCounts.set(e.timeNote, (noteCounts.get(e.timeNote) ?? 0) + 1);
export const [topNote, topCount] = [...noteCounts].sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
export const sharedEventNote = topCount >= 2 ? topNote : null;

export const versionCodes = activeCodes
  .filter((c) => (c.notes ?? "").includes(`Version ${V}`))
  .map(({ code, rewards, expiresAt }) => ({ code, rewards, expiresAt: expiresAt ?? null }));

export const newCosmetics = outfits.filter((o) => o.version === V);

/* The new Resonator: the version's first new 5-star. */
export const newcomerBanner = phases.find((b) => b.characters.some((c) => c.isNew && c.rarity === 5));
export const newcomerEntry = newcomerBanner?.characters.find((c) => c.isNew && c.rarity === 5);
export const newcomer = newcomerEntry ? getCharacterByName(newcomerEntry.name) : undefined;
export const newcomerWeapon = newcomerBanner?.weapons.find((w) => w.featuredFor === newcomerEntry?.name);
export const newcomerGuide = newcomer ? getPrefarmGuide(newcomer.slug) : undefined;

/* The newcomer's full render, every size we have. */
export type RenderSizes = Record<string, { sizes: { file: string; w: number }[]; focusX?: number }>;
export const render = newcomer ? (rendersData.renders as RenderSizes)[newcomer.slug] : undefined;
export const renderSizes = render ? [...render.sizes].sort((a, b) => a.w - b.w) : [];
export const renderSrc = renderSizes[renderSizes.length - 1]?.file;
export const renderSrcSet = renderSizes.map((s) => `${s.file} ${s.w}w`).join(", ");
export const renderFx = render?.focusX ?? 0.5;

export const launchRow = nextLaunchRow(NEXT, VERSION_PREVIEWS);

export const LIVE_INDEX: IndexRow[] = [
  ...(launchSectionActive(BUILD_NOW) ? [{ id: "launch", label: "Launch checklist" }] : []),
  ...(newcomer ? [{ id: "new", label: "What's new" }] : []),
  { id: "banners", label: "Banners" },
  ...(versionNotes.length ? [{ id: "changes", label: "What changed" }] : []),
  ...(versionEvents.length ? [{ id: "events", label: "Events", count: versionEvents.length }] : []),
  ...(versionCodes.length ? [{ id: "codes", label: "Codes" }] : []),
  ...(newCosmetics.length ? [{ id: "cosmetics", label: "Cosmetics" }] : []),
];
