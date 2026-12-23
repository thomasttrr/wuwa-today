import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import Link from "next/link";
import { bannerMeta, BUILD_NOW } from "@/lib/data";
import { formatServerDay } from "@/lib/dates";
import { elementColor } from "@/lib/elements";
import { leakLead } from "@/lib/banners-page";
import { buildHero, tileArtFor } from "@/lib/hero-data";
import { prefarmHref } from "@/lib/prefarm";
import { V4_PHASES } from "@/lib/v4-banners";
import { VERSION_PREVIEWS } from "@/lib/version-page";
import LaunchChecklist from "./LaunchChecklist";
import {
  V,
  NEXT,
  versionStart,
  versionEnd,
  versionNotes,
  versionEvents,
  eventGroups,
  sharedEventNote,
  versionCodes,
  newCosmetics,
  newcomerBanner,
  newcomer,
  newcomerWeapon,
  newcomerGuide,
  renderSrc,
  renderSrcSet,
  renderFx,
  launchRow,
  phases,
  LIVE_INDEX,
} from "./live-data";
import VersionCodes from "./VersionCodes";
import Preview40, { PREVIEW_40_INDEX } from "./Preview40";
import VersionPage from "./VersionPage";
import "../guide-select.css";
import "./version-select.css";

export const metadata: Metadata = pageMeta({
  path: "/version",
  title: `Wuthering Waves ${bannerMeta.version}: what's new`,
  description: `Version ${bannerMeta.version} live now: Anna on the banner, Lucielle in Phase 2, the Cyberpunk collab final rerun, every event and what changed, on one page.`,
});

/* The live version's data (and which sections it draws) is assembled at
   build time in ./live-data.ts. Only the site's current version is built. */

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
                  style={{ "--art-fx": `${Math.round(renderFx * 100)}%` } as CSSProperties}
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
            {/* The pre-release flag can outlive launch while the full guide
                is pending; this note is only true before the banner starts. */}
            {newcomer.profile.uncertain_or_prerelease &&
              (!newcomerBanner || Date.parse(newcomerBanner.startsAt) > BUILD_NOW) && (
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
              {newcomer.name}&apos;s page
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
          {phases.map((b) => (
            <div key={b.id} className="gd-row">
              <span className="gd-lead">
                <b>{b.phase}</b>
                <span className="gd-tag">
                  {formatServerDay(b.startsAt)} to {formatServerDay(b.endsAt)}
                </span>
              </span>
              <p>{b.characters.filter((c) => c.rarity === 5).map((c) => c.name).join(", ")}.</p>
            </div>
          ))}
          {V === "4.0" && (
            <div className="gd-row">
              <span className="gd-lead">
                <b>Collab final rerun</b>
                <span className="gd-tag">To Feb 1</span>
              </span>
              <p>
                Lucy and Rebecca run alongside both phases for the whole version. Kuro&apos;s Final Rerun cards confirm no future reruns
                after February 1, and collab pity stays separate from the featured banners.
              </p>
            </div>
          )}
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
              Both {V} phases, the live countdown, who to pull for your account, and who is waiting longest for a rerun.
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
                  <span className={`vr-fit-img${o.image ? "" : " vr-fit-noart"}`}>
                    {o.image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- static export.
                      <img src={o.image} alt="" loading="lazy" decoding="async" />
                    ) : (
                      <span className="vr-fit-initials" aria-hidden="true">
                        {o.name
                          .replace(/^Phantom:\s*/, "")
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join("")}
                      </span>
                    )}
                  </span>
                  <b>{o.name}</b>
                  <span>
                    {o.kind} for {o.character}
                    {o.image ? "" : ", no art yet"}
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
  const previewFive = hasPreview ? V4_PHASES[0]?.five[0] ?? null : null;

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Version", path: "/version" }])} />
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
        previewLead={
          ll && art && next
            ? {
                color: ll.color,
                art: art.art,
                face: art.face,
                name: previewFive?.name ?? ll.name,
                tag: "Announced Dec 11",
                meta: previewFive ? `${previewFive.element}, ${previewFive.weapon}, ${next.version} Phase 1 from Dec 22` : `The ${next.version} lineup`,
                note: null,
                summary: `Kuro announced the ${next.version} banners at the December 11 preview broadcast.`,
                href: "/banners",
                hrefLabel: `See the ${next.version} banners`,
              }
            : null
        }
        previewTitle={NEXT && hasPreview ? (NEXT.title ?? `Version ${NEXT.version}`) : null}
        buildNow={BUILD_NOW}
      />
    </>
  );
}
