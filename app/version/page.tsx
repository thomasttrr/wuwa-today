import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { activeCodes, bannerMeta, banners, events, outfits, versionNotesFor, type GameEvent, BUILD_NOW, nextVersion } from "@/lib/data";
import { formatServerDay } from "@/lib/dates";
import { getCharacterByName } from "@/lib/characters";
import { elementColor } from "@/lib/elements";
import { leakLead } from "@/lib/banners-page";
import { buildHero, tileArtFor } from "@/lib/hero-data";
import { getPrefarmGuide, prefarmHref } from "@/lib/prefarm";
import type { IndexRow } from "@/lib/split-index";
import { nextLaunchRow, upcoming, VERSION_PREVIEWS } from "@/lib/version-page";
import rendersData from "@/data/renders.json";
import LaunchChecklist, { launchSectionActive } from "./LaunchChecklist";
import VersionCodes from "./VersionCodes";
import Preview40, { PREVIEW_40_INDEX } from "./Preview40";
import VersionPage from "./VersionPage";
import "../guide-select.css";
import "./version-select.css";

export const metadata: Metadata = {
  title: `Wuthering Waves ${bannerMeta.version} overview, ${bannerMeta.versionTitle}: events, codes and what's new`,
  description: `Everything in Wuthering Waves Version ${bannerMeta.version}: the new Resonator, what changed, every event, the preview codes and the new cosmetics, on one page.`,
  alternates: { canonical: "/version" },
};

/* ---------------------------------------------------------------------------
   The live version, assembled at build time from the same files as every
   other page. Only the site's current version (bannerMeta.version) is built.
   --------------------------------------------------------------------------- */

const V = bannerMeta.version;
/* The version after V. Null once Muse has moved `_meta` to it, even if the
   nextVersion block hasn't been deleted yet, so there is never a second V tab. */
const NEXT = upcoming(nextVersion ?? null, V);
const phases = banners.filter((b) => b.version === V).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
const versionStart = phases[0]?.startsAt ?? "";
const versionEnd = phases[phases.length - 1]?.endsAt ?? "";

const versionNotes = versionNotesFor(V);

const versionEvents: GameEvent[] =
  versionStart && versionEnd
    ? events
        .filter((e) => Date.parse(e.startsAt) >= Date.parse(versionStart) && Date.parse(e.startsAt) <= Date.parse(versionEnd))
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    : [];

/* Event groups, in the order a player cares about them. */
const EVENT_GROUPS: { type: GameEvent["type"]; label: string }[] = [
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
const eventGroups = EVENT_GROUPS.map((g) => ({ ...g, items: versionEvents.filter((e) => e.type === g.type) })).filter((g) => g.items.length > 0);
/* Before the in-game notice most events carry the same timing note: print
   the most common one once under the heading, and only the notes that say
   something different on their own rows. */
const noteCounts = new Map<string, number>();
for (const e of versionEvents) if (e.timeNote) noteCounts.set(e.timeNote, (noteCounts.get(e.timeNote) ?? 0) + 1);
const [topNote, topCount] = [...noteCounts].sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
const sharedEventNote = topCount >= 2 ? topNote : null;

const versionCodes = activeCodes
  .filter((c) => (c.notes ?? "").includes(`Version ${V}`))
  .map(({ code, rewards, expiresAt }) => ({ code, rewards, expiresAt: expiresAt ?? null }));

const newCosmetics = outfits.filter((o) => o.version === V);

/* The new Resonator: the version's first new 5-star. */
const newcomerBanner = phases.find((b) => b.characters.some((c) => c.isNew && c.rarity === 5));
const newcomerEntry = newcomerBanner?.characters.find((c) => c.isNew && c.rarity === 5);
const newcomer = newcomerEntry ? getCharacterByName(newcomerEntry.name) : undefined;
const newcomerWeapon = newcomerBanner?.weapons.find((w) => w.featuredFor === newcomerEntry?.name);
const newcomerGuide = newcomer ? getPrefarmGuide(newcomer.slug) : undefined;

/* The newcomer's full render, every size we have. */
type RenderSizes = Record<string, { sizes: { file: string; w: number }[] }>;
const render = newcomer ? (rendersData.renders as RenderSizes)[newcomer.slug] : undefined;
const renderSizes = render ? [...render.sizes].sort((a, b) => a.w - b.w) : [];
const renderSrc = renderSizes[renderSizes.length - 1]?.file;
const renderSrcSet = renderSizes.map((s) => `${s.file} ${s.w}w`).join(", ");

const launchRow = nextLaunchRow(NEXT, VERSION_PREVIEWS);

const LIVE_INDEX: IndexRow[] = [
  ...(launchSectionActive(BUILD_NOW) ? [{ id: "launch", label: "Launch checklist" }] : []),
  ...(newcomer ? [{ id: "new", label: "What's new" }] : []),
  { id: "banners", label: "Banners" },
  ...(versionNotes.length ? [{ id: "changes", label: "What changed" }] : []),
  ...(versionEvents.length ? [{ id: "events", label: "Events", count: versionEvents.length }] : []),
  ...(versionCodes.length ? [{ id: "codes", label: "Codes" }] : []),
  ...(newCosmetics.length ? [{ id: "cosmetics", label: "Cosmetics" }] : []),
];

/** A live section: its heading, the old `vo-` anchor so old links land, then its body. */
function Sec({ id, alias, title, intro, children }: { id: string; alias: string; title: string; intro?: string | null; children: React.ReactNode }) {
  return (
    <section className="gd-sec" aria-labelledby={id}>
      <span id={alias} className="gd-alias" aria-hidden="true" />
      <h2 id={id} tabIndex={-1}>
        {title}
      </h2>
      {intro && <p className="gd-intro">{intro}</p>}
      {children}
    </section>
  );
}

function Live() {
  return (
    <>
      <LaunchChecklist />

      {newcomer && (
        <Sec id="new" alias="vo-new" title="What's new">
          <div className="vr-spot" style={{ "--c": elementColor(newcomer.profile.element) } as CSSProperties}>
            {renderSrc && (
              <span className="vr-spot-art">
                {/* eslint-disable-next-line @next/next/no-img-element -- static export; srcset from renders.json. */}
                <img
                  src={renderSrc}
                  srcSet={renderSrcSet}
                  sizes="(max-width: 1023px) 92vw, 560px"
                  alt={`${newcomer.name}, the new 5-star Resonator in Version ${V}`}
                  loading="lazy"
                  decoding="async"
                />
              </span>
            )}
            <h3 className="vr-spot-name">{newcomer.name}</h3>
            <p className="vr-spot-kind">
              New 5-star, {newcomer.profile.element}, {newcomer.profile.weapon_type}
            </p>
          </div>
          <div className="gd-rows">
            <div className="gd-row">
              <span className="gd-lead">
                <b>Pull verdict</b>
                <span className="gd-tag">{newcomer.pull_verdict.verdict_label}</span>
              </span>
              <p>{newcomer.pull_verdict.verdict}</p>
            </div>
            <div className="gd-row">
              <span className="gd-lead">
                <b>Role</b>
              </span>
              <p>{newcomer.profile.role}</p>
            </div>
            {newcomerWeapon && (
              <div className="gd-row">
                <span className="gd-lead">
                  <b>Signature weapon</b>
                </span>
                <p>{newcomerWeapon.name}</p>
              </div>
            )}
            {newcomerBanner && (
              <div className="gd-row">
                <span className="gd-lead">
                  <b>Banner</b>
                </span>
                <p>
                  {newcomerBanner.phase}, {formatServerDay(newcomerBanner.startsAt)} to {formatServerDay(newcomerBanner.endsAt)}
                </p>
              </div>
            )}
            {newcomer.profile.uncertain_or_prerelease && (
              <div className="gd-row">
                <span className="gd-lead">
                  <b>Beta</b>
                </span>
                <p>Kit details come from the preview broadcast; numbers can change at launch.</p>
              </div>
            )}
          </div>
          <p className="vr-links">
            <Link href={`/characters/${newcomer.slug}`} prefetch={false}>
              {newcomer.name}&apos;s build
            </Link>
            {newcomerGuide && (
              <Link href={prefarmHref(newcomerGuide.slug)} prefetch={false}>
                What to farm
              </Link>
            )}
            <Link href="/banners#who" prefetch={false}>
              Who to pull
            </Link>
          </p>
        </Sec>
      )}

      <Sec id="banners" alias="vo-banners" title="Banners">
        <div className="gd-rows">
          {launchRow && (
            <div className="gd-row">
              <span className="gd-lead">
                <b>Next version</b>
              </span>
              <p>{launchRow}.</p>
            </div>
          )}
          <Link href="/banners" prefetch={false} className="gd-row vr-row-link">
            <span className="gd-lead">
              <b>Banners</b>
            </span>
            <p>
              Both {V} phases with live countdowns, who to pull for your account, and who is waiting longest for a rerun.
            </p>
          </Link>
        </div>
      </Sec>

      {versionNotes.length > 0 && (
        <Sec id="changes" alias="vo-changes" title="What changed" intro={`From Kuro's official ${V} announcement.`}>
          <div className="gd-rows">
            {versionNotes.map((n) => (
              <div key={n.title} className="gd-row">
                <span className="gd-lead">
                  <b>{n.title}</b>
                  <span className="gd-tag">{n.tag}</span>
                </span>
                <p>
                  {n.text}
                  {n.href && (
                    <>
                      {" "}
                      <Link href={n.href} prefetch={false} className="gd-link">
                        Read the guide
                      </Link>
                    </>
                  )}
                </p>
              </div>
            ))}
          </div>
        </Sec>
      )}

      {versionEvents.length > 0 && (
        <Sec id="events" alias="vo-events" title={`Events in ${V}`} intro={sharedEventNote}>
          {eventGroups.map((g) => (
            <div key={g.type}>
              <h3 className="gd-team-head">{g.label}</h3>
              <div className="gd-rows">
                {g.items.map((e) => (
                  <div key={e.id} className="gd-row">
                    <span className="gd-lead">
                      <b>
                        {e.quest ? (
                          <Link href={`/events#${e.id}`} prefetch={false} className="gd-link">
                            {e.name}
                          </Link>
                        ) : (
                          e.name
                        )}
                      </b>
                    </span>
                    <p>{e.description}</p>
                    <p>
                      <strong>Rewards:</strong> {e.rewards}
                    </p>
                    {e.timeNote && e.timeNote !== sharedEventNote && <p>{e.timeNote}</p>}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <p className="vr-links">
            <Link href="/events" prefetch={false}>
              What&apos;s live and ending soon
            </Link>
          </p>
        </Sec>
      )}

      {versionCodes.length > 0 && (
        <Sec id="codes" alias="vo-codes" title={`${V} preview codes`}>
          <VersionCodes codes={versionCodes} buildNow={BUILD_NOW} version={V} />
        </Sec>
      )}

      {newCosmetics.length > 0 && (
        <Sec id="cosmetics" alias="vo-cosmetics" title={`Also new in ${V}`}>
          <ul className="vr-fits">
            {newCosmetics.map((o) => (
              <li key={o.id}>
                <Link href={`/outfits#${o.id}`} prefetch={false} className="vr-fit">
                  <span className="vr-fit-img">
                    {/* eslint-disable-next-line @next/next/no-img-element -- static export. */}
                    <img src={o.image} alt={o.imageAlt} loading="lazy" decoding="async" />
                  </span>
                  <b>{o.name}</b>
                  <span>
                    {o.kind} for {o.character}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="vr-links">
            <Link href="/outfits" prefetch={false}>
              Every outfit and skin
            </Link>
          </p>
        </Sec>
      )}
    </>
  );
}

/** Version: the live version's sections, and the next version's preview tab while it has one. */
export default function VersionRoute() {
  const hero = buildHero([V]);
  const next = NEXT ? { version: NEXT.version, launchAt: NEXT.launchAt } : null;
  const hasPreview = !!next?.launchAt && VERSION_PREVIEWS.includes(next.version);
  const ll = hasPreview ? leakLead() : null;
  const art = ll ? tileArtFor(ll.name) : null;

  return (
    <VersionPage
      current={{ version: V, startsAt: versionStart, endsAt: versionEnd }}
      title={bannerMeta.versionTitle}
      next={next}
      phases={hero.phases}
      cast={hero.cast}
      live={<Live />}
      preview={hasPreview ? <Preview40 /> : null}
      liveIndex={LIVE_INDEX}
      previewIndex={hasPreview ? PREVIEW_40_INDEX : []}
      previewLead={ll && art ? { color: ll.color, art: art.art, face: art.face } : null}
      previewTitle={NEXT && hasPreview ? (NEXT.title ?? `Version ${NEXT.version}`) : null}
      buildNow={BUILD_NOW}
    />
  );
}
