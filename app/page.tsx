import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { preload } from "react-dom";
import Contours from "../components/Contours";
import CoverFig from "../components/home/CoverFig";
import TideToday, { type TodayUnlock } from "../components/home/TideToday";
import TideEvents, { type TideEvent } from "../components/home/TideEvents";
import { AmCountdown, AmRel } from "../components/home/AmTime";
import HomeCodes from "../components/HomeCodes";
import UpdatedStamp from "../components/UpdatedStamp";
import { CharMedal } from "../components/CharThumb";
import { activeBanners, activeCodes, bannerMeta, codesUpdatedAt, events, nextVersion, nextVersionPending, noBannerLine, upcomingBanners, type GameCharacter, BUILD_NOW } from "../lib/data";
import { formatServerDateTime, formatServerDay } from "../lib/dates";
import { getCharacterByName } from "../lib/characters";
import { elementColor } from "../lib/elements";
import { fullRender, thumbFor } from "../lib/renders";
import { prefarmGuides, prefarmHref } from "../lib/prefarm";
import { hasV4Takeover, V4_CAST, V4_LAUNCH_DAY, V4_TITLE, V4_TRAILER } from "../lib/v4-cast";
import { ARCHIVE_OPEN_QUESTION, ARCHIVE_RECORDS, ARCHIVE_TITLE } from "../lib/archive";
import { lookbook } from "../lib/lookbook";
import "./home.css";

export const metadata: Metadata = {
  title: "WuWa Today — Wuthering Waves banners, codes & events",
  description:
    "Today in Wuthering Waves: live banners with countdowns, working redeem codes, active events, and daily/weekly reset timers. Updated daily.",
  alternates: { canonical: "/" },
};

// Build time seeds the client clock for the live lists (hydration-safe).
const BUILT_AT = BUILD_NOW;

/* ---------- small data helpers ---------- */

const slugOf = (name: string) => getCharacterByName(name)?.slug ?? null;
const thumbOf = (name: string) => {
  const c = getCharacterByName(name);
  return c ? thumbFor(c.slug, c.profile.portrait_url) : null;
};

/** "A", "A and B", "A, B and C". */
function joinNames(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** Pull a headline figure out of an event's reward text: "400 Astrite per phase"
 *  -> 400 / "Astrite per phase"; "Double Echo drops" -> 2× / "Echo drops". */
function rewardHeadline(rewards: string): { amount: string | null; unit: string | null; reward: string } {
  const first = rewards.split(",")[0].trim();
  const a = rewards.match(/^([\d,]+)\s+Astrite(\s+per\s+\w+)?/i) ?? rewards.match(/Astrite\s*[x×]\s*([\d,]+)(\s+per\s+\w+)?/i);
  if (a) return { amount: a[1], unit: `Astrite${a[2] ?? ""}`, reward: first };
  const dbl = first.match(/^Double\s+(.+)$/i);
  if (dbl) return { amount: "2×", unit: dbl[1].charAt(0).toUpperCase() + dbl[1].slice(1), reward: first };
  return { amount: null, unit: null, reward: first.length > 60 ? `${first.slice(0, 58)}…` : first };
}

const rarityLine = (c: GameCharacter) => (c.rarity === 5 ? (c.isNew ? "New 5★" : "5★ rerun") : "4★");

/** A Resonator as a medal row: face, name, kit. Links to the build when we have one. */
function Medal({ c, size = 48 }: { c: GameCharacter; size?: number }) {
  const slug = slugOf(c.name);
  const inner = (
    <>
      <CharMedal thumb={thumbOf(c.name)} name={c.name} size={size} className="hm-medal-pic" />
      <span className="hm-medal-t">
        <b>{c.name}</b>
        <span>
          {rarityLine(c)}, {c.element}, {c.weaponType}
        </span>
      </span>
    </>
  );
  const style = { "--c": elementColor(c.element) } as CSSProperties;
  return slug ? (
    <Link href={`/characters/${slug}`} className="hm-medal" style={style}>
      {inner}
    </Link>
  ) : (
    <span className="hm-medal" style={style}>
      {inner}
    </span>
  );
}

function SectionTitle({ id, title, note, more }: { id: string; title: string; note?: string; more?: { href: string; label: string } }) {
  return (
    <header className="hm-sh">
      <h2 id={id}>{title}</h2>
      {note && <p>{note}</p>}
      {more && (
        <Link href={more.href} className="hm-sh-more">
          {more.label}
        </Link>
      )}
    </header>
  );
}

export default function HomePage() {
  const banner = activeBanners[0];
  const lead = banner?.characters[0];
  const leadSlug = lead ? slugOf(lead.name) : null;
  const art = leadSlug ? fullRender(leadSlug) : null;
  const liveVersion = banner?.version ?? bannerMeta.version;
  const showNext = !!nextVersion?.launchLabel && nextVersionPending;
  const takeover = hasV4Takeover(nextVersion, nextVersionPending);
  const launchShort = nextVersion?.launchLabel?.replace(/,\s*\d{4}$/, "") ?? "";
  const COVER_SIZES = "(max-width: 700px) 92vw, (max-width: 1240px) 50vw, 560px";

  // LCP: start the cover figure from <head>.
  if (art) preload(art.src, { as: "image", imageSrcSet: art.srcSet, imageSizes: COVER_SIZES, fetchPriority: "high" });

  /* cover copy */
  const otherFives = banner?.characters.filter((c) => c.rarity === 5 && c !== lead) ?? [];
  const fours = banner?.characters.filter((c) => c.rarity === 4) ?? [];
  const kit = lead
    ? `${lead.rarity}★ ${lead.element}, ${lead.weaponType}${lead.role ? `. ${lead.role}` : ""}.${otherFives.length ? ` ${joinNames(otherFives.map((c) => c.name))} ${otherFives.length > 1 ? "rerun" : "reruns"} alongside.` : ""}`
    : "";
  const signature = banner && lead ? banner.weapons.find((w) => w.featuredFor === lead.name) : undefined;

  /* codes, soonest expiry first */
  const codes = [...activeCodes].sort((a, b) => {
    if (!a.expiresAt) return b.expiresAt ? 1 : 0;
    if (!b.expiresAt) return -1;
    return Date.parse(a.expiresAt) - Date.parse(b.expiresAt);
  });

  /* events */
  type DatedEvent = (typeof events)[number] & { endsAt: string };
  const current = events.filter((e): e is DatedEvent => !!e.endsAt && Date.parse(e.endsAt) > BUILT_AT);
  const tideEvents: TideEvent[] = current.map((e) => ({
    id: e.id,
    name: e.name,
    image: e.image ?? null,
    startsAt: e.startsAt,
    endsAt: e.endsAt,
    ...rewardHeadline(e.rewards ?? ""),
    startLabel: formatServerDay(e.startsAt),
    endLabel: formatServerDay(e.endsAt),
  }));
  const unlocks: TodayUnlock[] = current
    .filter((e) => Date.parse(e.startsAt) > BUILT_AT)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
    .map((e) => {
      const r = rewardHeadline(e.rewards ?? "");
      return { name: e.name, startsAt: e.startsAt, reward: r.amount && /Astrite/.test(r.unit ?? "") ? `${r.amount} Astrite` : null };
    });

  /* the next phase in this version */
  const nextPhase = upcomingBanners.filter((b) => b.version === liveVersion).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))[0];
  const p2Fives = nextPhase?.characters.filter((c) => c.rarity === 5) ?? [];
  const p2Fours = nextPhase?.characters.filter((c) => c.rarity === 4) ?? [];

  /* pre-farm */
  const prefarmNow = prefarmGuides
    .filter((g) => g.prerelease)
    .map((g) => {
      const b = upcomingBanners.find((x) => x.characters.some((c) => c.name === g.character));
      return { slug: g.slug, name: g.character, startsAt: b?.startsAt ?? null, echoes: (g.echoFarm ?? []).map((e) => e.name.split(" — ")[0]) };
    });

  const looks = lookbook();

  return (
    <div className="hm">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "WuWa Today",
            alternateName: "Wuthering Waves Today",
            url: "https://wuwa-today.vercel.app/",
            description:
              "Daily Wuthering Waves hub: current banners with countdowns, working redeem codes, active events, reset timers, and character build guides.",
          }),
        }}
      />

      <div className="hm-top">
        {banner && lead ? (
          <section className="hc" aria-labelledby="hc-name" style={{ "--c": elementColor(lead.element) } as CSSProperties}>
            <div className="hc-art">
              <Contours seed={leadSlug ?? lead.name} cx={0.66} cy={0.42} />
              {art && <CoverFig slug={leadSlug} render={art} alt={`${lead.name}, official full-body render`} sizes={COVER_SIZES} />}
            </div>
            <div className="hc-text">
              <p className="hc-k">
                <i className="tc-live" aria-hidden="true" />
                Live banner, {banner.phase}
              </p>
              <h1 id="hc-name" className="hc-name">
                {leadSlug ? <Link href={`/characters/${leadSlug}`}>{lead.name}</Link> : lead.name}
              </h1>
              <p className="hc-kit">{kit}</p>
              <div className="hc-count">
                <p className="hc-count-k">Banner ends in</p>
                <AmCountdown target={banner.endsAt} label={`${lead.name}'s banner ends in`} />
                <p className="hc-count-d">
                  {formatServerDateTime(banner.endsAt).replace(",", " at")}, server time
                  {banner.uncertainFields?.includes("endsAt") ? " (estimated)" : ""}
                </p>
              </div>
              {(fours.length > 0 || otherFives.length > 0) && (
                <div className="hc-roster" role="group" aria-label="Also on this banner">
                  {[...otherFives, ...fours].map((c) => (
                    <Medal key={c.name} c={c} size={40} />
                  ))}
                </div>
              )}
              <p className="hc-acts">
                {leadSlug && (
                  <Link href={`/characters/${leadSlug}`} className="rs-btn rs-btn-solid">
                    {lead.name}&apos;s build
                  </Link>
                )}
                <Link href="/banners" className="rs-btn">
                  All banners
                </Link>
                {signature && <span className="hc-sig">Signature weapon: {signature.name}</span>}
              </p>
            </div>
          </section>
        ) : (
          <section className="hc hc-empty" aria-labelledby="hc-name">
            <div className="hc-text">
              <h1 id="hc-name" className="hc-name">
                Wuthering Waves today
              </h1>
              <p className="hc-kit">{noBannerLine(BUILT_AT)}</p>
            </div>
          </section>
        )}

        <aside className="hm-side" aria-label="Today">
          <TideToday unlocks={unlocks} />
          <section className="hm-codes" aria-labelledby="codes-h" id="codes">
            <HomeCodes codes={codes.map(({ code, rewards, expiresAt }) => ({ code, rewards, expiresAt }))} updatedAt={codesUpdatedAt()} builtAt={BUILT_AT} title="Codes" />
          </section>
        </aside>
      </div>

      <div className="hm-stamp">
        <UpdatedStamp />
      </div>

      <div className="hm-mid">
        <section className="hm-blk" id="events" aria-labelledby="hm-h-events">
          <SectionTitle id="hm-h-events" title="Events" note="Ending soonest first, in server time" more={{ href: "/events", label: "Full calendar" }} />
          <TideEvents events={tideEvents} builtAt={BUILT_AT} />
        </section>

        {nextPhase && (
          <section className="hm-blk hm-next" id="phase2" aria-labelledby="hm-h-next">
            <SectionTitle id="hm-h-next" title={nextPhase.phase} more={{ href: "/pull-planner", label: "Pull planner" }} />
            <p className="hm-next-k">Opens in</p>
            <p className="hm-next-n tc-num">
              <AmRel target={nextPhase.startsAt} />
            </p>
            <p className="hm-next-d">
              {formatServerDateTime(nextPhase.startsAt).replace(",", " at")}, server time
              {nextPhase.uncertainFields?.includes("startsAt") ? " (estimated)" : ""}
            </p>
            <div className="hm-next-list">
              {[...p2Fives, ...p2Fours].map((c) => (
                <Medal key={c.name} c={c} />
              ))}
            </div>
          </section>
        )}
      </div>

      {takeover && nextVersion && (
        <section className="hm-blk hm-v4" id="fed" aria-labelledby="hm-h-v4">
          <SectionTitle id="hm-h-v4" title={`Version ${nextVersion.version}, ${V4_TITLE}`} more={{ href: "/version-4-0", label: "What we know" }} />
          <div className="hm-v4-top">
            <div>
              <p className="hm-next-k">Launch day, {launchShort}, in</p>
              <p className="hm-next-n tc-num">
                <AmRel target={V4_LAUNCH_DAY} />
              </p>
            </div>
            <p className="hm-v4-copy">
              The New Federation, watched over by the Sentinel Promeus. Kuro revealed seven new Resonators on {nextVersion.revealLabel} alongside the trailer <em>{V4_TRAILER}</em>. Anna is Fusion with a Rectifier and Lucielle is Spectro with Pistols, both announced November 20. Banner order is not announced yet.
            </p>
          </div>
          <ul className="hm-cast">
            {V4_CAST.map((c) => (
              <li key={c.name}>
                <Link href="/version-4-0">
                  {/* eslint-disable-next-line @next/next/no-img-element -- official card art. */}
                  <img src={c.art} alt={c.alt} decoding="async" loading="lazy" width={540} height={960} />
                  <span>
                    <b>{c.name}</b>
                    <i>{c.tagline}</i>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {looks.length > 0 && (
        <section className="hm-blk hm-look" aria-labelledby="hm-h-look">
          <SectionTitle id="hm-h-look" title="Lookbook" note="Official outfit art, with what each costs in the store" more={{ href: "/outfits", label: "Every outfit" }} />
          <ul className="hm-look-list">
            {looks.map((o) => (
              <li key={o.id}>
                <Link href={`/outfits#${o.id}`} className="hm-look-card" style={{ "--fx": o.crop.fx, "--fy": o.crop.fy, "--z": o.crop.z } as CSSProperties}>
                  <span className="hm-look-art">
                    {/* eslint-disable-next-line @next/next/no-img-element -- official outfit key art, cropped to the figure. */}
                    <img src={o.image} alt={o.alt} decoding="async" loading="lazy" width={1280} height={720} />
                  </span>
                  <span className="hm-look-cap">
                    <b>{o.name}</b>
                    <span>
                      {o.character}, {o.kind.toLowerCase()}
                    </span>
                    {o.price && <span className="tc-num">{o.price}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="hm-foot">
        <section className="hm-blk" id="plan" aria-labelledby="hm-h-plan">
          <SectionTitle id="hm-h-plan" title="Plan ahead" />
          <ul className="hm-links">
            {prefarmNow.map((p) => (
              <li key={p.slug}>
                <Link href={prefarmHref(p.slug)}>
                  <b>Pre-farm {p.name}</b>
                  <span>
                    {p.startsAt ? `Banner from ${formatServerDay(p.startsAt)}. ` : ""}
                    {p.echoes.length ? `Echo sets: ${joinNames(p.echoes)}.` : "Materials to farm before release."}
                  </span>
                </Link>
              </li>
            ))}
            {showNext && nextVersion && (
              <li>
                <Link href="/save-for-40">
                  <b>Save for {nextVersion.version}</b>
                  <span>What to save, and what a guarantee costs.</span>
                </Link>
              </li>
            )}
            <li>
              <Link href="/beginner">
                <b>New to Solaris-3?</b>
                <span>Your first week: what to do first, starter banners and teams.</span>
              </Link>
            </li>
            <li>
              <Link href="/glossary">
                <b>Glossary</b>
                <span>The game&apos;s jargon, a sentence each.</span>
              </Link>
            </li>
          </ul>
        </section>

        <section className="hm-blk hm-arc" id="archive" aria-labelledby="hm-h-arc">
          <SectionTitle id="hm-h-arc" title="Federated Cities archive" />
          <details className="hm-arc-d">
            <summary>
              {ARCHIVE_TITLE}: what the game has shown, {ARCHIVE_RECORDS.length} records
            </summary>
            <ol>
              {ARCHIVE_RECORDS.map((r) => (
                <li key={r.id}>
                  <p>{r.text}</p>
                  <span>{r.source}</span>
                </li>
              ))}
              <li className="is-open">
                <p>{ARCHIVE_OPEN_QUESTION.text}</p>
                <span>{ARCHIVE_OPEN_QUESTION.source}</span>
              </li>
            </ol>
          </details>
        </section>
      </div>
    </div>
  );
}
