"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { LiveArt } from "@/components/art/LiveArt";
import FaceTile from "@/components/guide/FaceTile";
import RichText from "@/components/guide/RichText";
import useScrollSpy from "@/components/shell/useScrollSpy";
import BackPill from "@/components/shell/BackPill";
import useTrail from "@/components/shell/useTrail";
import useFarmingTracker from "@/components/useFarmingTracker";
import useNow from "@/components/useNow";
import useRecurring from "@/components/useRecurring";
import useRoster from "@/components/useRoster";
import useServerRegion from "@/components/useServerRegion";
import { faceSrcSet } from "@/lib/characters-page";
import { farmingItemKey, MAX_PINNED, weeklyBossNeed, weeklyBossRemaining } from "@/lib/farming-tracker";
import { WEEKLY_BOSS_MAX, weeklyBossesUsed } from "@/lib/recurring";
import { bannerLine, iconInitials, pullBadge, RP_SECTIONS } from "@/lib/resonator-page";
import type { ResonatorProps } from "@/lib/resonator-props";

const IDS = RP_SECTIONS.map((s) => s.id);
const SEC = Object.fromEntries(RP_SECTIONS.map((s) => [s.id, s]));

/** A weapon's, set's or material's icon in its slot; its initials when the
 *  site has no icon for it. The name sits beside it, so the icon has no alt. */
function Tile({ src, name, badge = false }: { src: string | null; name: string; badge?: boolean }) {
  if (!src) {
    return (
      <span className="rp-ic is-empty" aria-hidden="true">
        {iconInitials(name)}
      </span>
    );
  }
  return (
    <span className={badge ? "rp-ic is-badge" : "rp-ic"}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize */}
      <img src={src} alt="" width={40} height={40} loading="lazy" decoding="async" draggable={false} />
    </span>
  );
}

/** A section: the old ids first (so shared links still land), then the heading. */
function Section({ id, children }: { id: string; children: ReactNode }) {
  const s = SEC[id];
  return (
    <section className="rp-sec" aria-labelledby={id}>
      {s.aliases.map((a) => (
        <span key={a} id={a} className="gd-alias" aria-hidden="true" />
      ))}
      <h2 id={id} tabIndex={-1}>
        {s.title}
      </h2>
      {children}
    </section>
  );
}

function Empty({ children }: { children: string }) {
  return <p className="rp-empty">{children}</p>;
}

/**
 * A Resonator's page: the art on the element's colour with the build at a
 * glance, sticky chips that follow the sections, then Build, Best teams,
 * Sequences, Farming and Should you pull?. The badge and the banner line
 * follow the clock. From 1024px the header holds the left half and the
 * rest scrolls on the right.
 */
export default function ResonatorPage(p: ResonatorProps) {
  const clock = useNow(60_000);
  const now = clock?.getTime() ?? p.buildNow;
  const badge = pullBadge(p.pull.info, now);
  const line = bannerLine(p.pull.info, now);
  const { at, go, barRef, rowRef } = useScrollSpy(IDS);
  const { back, goBack } = useTrail();
  const [owned, toggleOwned] = useRoster();
  const isOwned = owned.has(p.slug);
  const { state: farmState, togglePin, toggleItem, setWeekly } = useFarmingTracker();
  const { state: recurringState } = useRecurring();
  const { option: serverOpt } = useServerRegion();
  const isPinned = farmState.pinned.includes(p.slug);
  const doneFarm = new Set(farmState.done[p.slug] ?? []);
  const allFarmItems = p.farming.flatMap((g) => g.items.map((m) => ({ head: g.head, item: m, key: farmingItemKey(g.head, m.name) })));
  const farmDoneCount = allFarmItems.filter((x) => doneFarm.has(x.key)).length;
  const weeklyEntry = allFarmItems.find((x) => weeklyBossNeed(x.item.where, x.item.qty) !== null) ?? null;
  const weeklyNeed = weeklyEntry ? weeklyBossNeed(weeklyEntry.item.where, weeklyEntry.item.qty) : null;
  const weeklyHave = farmState.weeklyHave[p.slug] ?? 0;
  const bossesUsed = weeklyBossesUsed(
    recurringState,
    { towerResetEnd: "", wastesResetEnd: "" },
    now,
    serverOpt.offsetHours,
  );
  const weeklyEstimate =
    weeklyNeed !== null ? weeklyBossRemaining(weeklyHave, weeklyNeed, WEEKLY_BOSS_MAX - bossesUsed) : null;
  const style = { "--rc": p.color, "--hs": `${p.size.phone}px`, "--hs-desk": `${p.size.desk}px` } as CSSProperties;

  return (
    <article className="rp" style={style}>
      {/* The phone band takes the element's colour before any script runs. */}
      <style>{`:root{--band:${p.color}}`}</style>

      <header className="rp-head">
        <div className="rp-stage">
          {p.art ? (
            // The box is the picture's size; animated art draws over the still inside it.
            <LiveArt
              rig={p.art.live}
              className="rp-art rp-full"
              style={{ "--fx": p.art.fx, aspectRatio: `${p.art.w} / ${p.art.h}` } as CSSProperties}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize */}
              <img
                src={p.art.src}
                srcSet={p.art.srcSet}
                sizes="(min-width: 1024px) 720px, 420px"
                width={p.art.w}
                height={p.art.h}
                alt=""
                fetchPriority="high"
                draggable={false}
              />
            </LiveArt>
          ) : (
            <span className="rp-sq rp-art">
              {/* eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize */}
              <img src={p.face} srcSet={faceSrcSet(p.face)} sizes="(min-width: 1024px) 417px, 293px" alt="" width={500} height={500} draggable={false} />
            </span>
          )}
          {/* Desktop only: on phones the top bar carries the back pill. */}
          <span className="rp-back">
            <BackPill back={back} onBack={goBack} />
          </span>
          <div className="rp-id">
            {badge && <span className="rp-badge">{badge}</span>}
            <h1>{p.name}</h1>
            <span className="rp-pills">
              <Link href={p.tier.href} prefetch={false} className="rp-tier rp-focus">
                {p.tier.text}
              </Link>
              <span className="rp-meta">{p.meta}</span>
              {!p.thin && (
                <button
                  type="button"
                  aria-pressed={isOwned}
                  onClick={() => toggleOwned(p.slug)}
                  className="rp-own rp-focus"
                >
                  {isOwned ? "In my roster" : "Add to roster"}
                </button>
              )}
            </span>
          </div>
        </div>
        <div className="rp-glance">
          {p.thin ? (
            <p className="rp-thin">{p.thin}</p>
          ) : (
            <dl>
              {p.glance.map((g) => (
                <div key={g.k}>
                  <dt>{g.k}</dt>
                  <dd>
                    <b>{g.v}</b>
                    {g.sub && <span>{g.sub}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </header>

      <div className="rp-main">
        <div className="gd-chips-bar" ref={barRef}>
          <nav ref={rowRef} aria-label="On this page" className="gd-chips">
            {RP_SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                data-gd={s.id}
                data-no-wipe=""
                aria-current={at === s.id ? "location" : undefined}
                className="gd-chip nf-focus"
                onClick={(e) => go(s.id, e)}
              >
                {s.chip}
              </a>
            ))}
          </nav>
        </div>

        <Section id="build">
          {p.thin ? (
            <Empty>{p.released ? "Full build advice still to come." : "No build until launch."}</Empty>
          ) : (
            <>
              <h3 className="rp-h3">Weapons, best first</h3>
              <ol className="rp-weapons">
                {p.weapons.map((w, i) => (
                  <li key={w.name}>
                    <b className="rp-n" aria-hidden="true">
                      {i + 1}
                    </b>
                    <Tile src={w.icon} name={w.name} />
                    <span className="rp-col">
                      <span className="rp-line">
                        <b>{w.name}</b>
                        <span className="rp-pill">{w.rarity}★</span>
                        {w.signature && <span className="rp-pill sig">Signature</span>}
                      </span>
                      <span className="rp-note">{w.note}</span>
                    </span>
                  </li>
                ))}
              </ol>

              {/* Side by side from 1024px. */}
              <div className="rp-two">
                <div>
                  <h3 className="rp-h3">Echo sets</h3>
                  {p.echoes.map((e) => (
                    <div key={e.name} className="rp-echo">
                      <span className="rp-ics">
                        {e.icons.length ? (
                          e.icons.map((ic) => <Tile key={ic.src} src={ic.src} name={ic.name} badge />)
                        ) : (
                          <Tile src={null} name={e.name} />
                        )}
                      </span>
                      <div>
                        <span className="rp-line">
                          {e.href ? (
                            <Link href={e.href} prefetch={false} className="rp-link rp-focus">
                              {e.name}
                            </Link>
                          ) : (
                            <b>{e.name}</b>
                          )}
                          <span className="rp-pill">{e.pieces}</span>
                        </span>
                        <p className="rp-note">{e.line}</p>
                      </div>
                    </div>
                  ))}
                  {p.echoNote && <p className="rp-echo-note">{p.echoNote}</p>}
                </div>
                <div>
                  <h3 className="rp-h3 rp-split">
                    <span>Main stats</span>
                    {p.layout && <span className="rp-lay">Cost layout {p.layout}</span>}
                  </h3>
                  {/* A build may list a piece twice (two 3-costs), so the row's place is its key. */}
                  {p.mains.map((m, i) => (
                    <div key={`${m.piece}-${i}`} className="rp-main-stat">
                      <span>{m.piece}</span>
                      <b>{m.stat}</b>
                    </div>
                  ))}
                </div>
              </div>

              <h3 className="rp-h3">Substats, best first</h3>
              <ol className="rp-subs">
                {p.subs.map((s, i) => (
                  <li key={s}>
                    <span aria-hidden="true">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
              {p.er && <p className="rp-rule">{p.er}</p>}
            </>
          )}
        </Section>

        <Section id="teams">
          {p.teams.length ? (
            p.teams.map((t, i) => (
              <div key={`${t.name}-${i}`} className="rp-team">
                <h3>{t.name}</h3>
                <div className="gd-faces">
                  {t.faces.map((slug) => (
                    <FaceTile key={slug} face={p.faces[slug]} current={slug === p.slug} owned={owned.has(slug)} />
                  ))}
                </div>
              </div>
            ))
          ) : (
            <Empty>{p.released ? "Full team advice still to come." : "No teams until launch."}</Empty>
          )}
        </Section>

        <Section id="chain">
          {p.chain ? (
            <>
              <p className="rp-rule rp-chain-note">{p.chain.note}</p>
              {p.chain.stops.map((s) => (
                <div key={s.stop} className="rp-stop">
                  <b>{s.stop}</b>
                  <span className="rp-col">
                    <b>{s.tag}</b>
                    <span className="rp-note">{s.why}</span>
                  </span>
                </div>
              ))}
            </>
          ) : (
            <Empty>{p.released ? "Full sequence advice still to come." : "No sequence advice until launch."}</Empty>
          )}
        </Section>

        <Section id="farming">
          {p.farming.length ? (
            <>
              <div className="rp-farm-bar">
                <button
                  type="button"
                  aria-pressed={isPinned}
                  className="rp-pin rp-focus"
                  onClick={() => togglePin(p.slug)}
                >
                  {isPinned ? "Building now" : "Pin to Home"}
                </button>
                <span className="rp-farm-prog">
                  <b>{farmDoneCount}</b> / {allFarmItems.length} materials done
                </span>
              </div>
              {!isPinned && farmState.pinned.length >= MAX_PINNED && (
                <p className="rp-farm-note">
                  {MAX_PINNED} of {MAX_PINNED} pinned on Home. Pinning replaces the oldest.
                </p>
              )}
              {weeklyEstimate && weeklyEstimate.remaining > 0 && (
                <p className="rp-farm-week">Weekly boss bottleneck: {weeklyEstimate.label}</p>
              )}
              {p.farming.map((g) => (
                <div key={g.head}>
                  <h3 className="rp-h3 rp-split">
                    <span>{g.head}</span>
                    <span className="rp-lay">{g.sub}</span>
                  </h3>
                  {g.items.map((m) => {
                    const key = farmingItemKey(g.head, m.name);
                    const done = doneFarm.has(key);
                    const need = weeklyBossNeed(m.where, m.qty);
                    return (
                      <div key={m.name} className={`rp-farm-wrap${done ? " done" : ""}`}>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={done}
                          aria-label={`${m.name}, ${done ? "farmed" : "not farmed"}`}
                          className="rp-farm-check rp-focus"
                          onClick={() => toggleItem(p.slug, key)}
                        >
                          <span className="rp-farm-box" aria-hidden="true">
                            <svg width="16" height="16" viewBox="0 0 24 24">
                              <path d="M5 12.5l4.5 4.5L19.5 7" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </span>
                        </button>
                        <div className="rp-farm">
                          <Tile src={m.icon} name={m.name} />
                          <span className="rp-col">
                            <b>{m.name}</b>
                            {m.tiers && (
                              <ul className="rp-tiers" aria-label="Amount per tier">
                                {m.tiers.map((t) => (
                                  <li key={t.label}>
                                    {`${t.label} `}
                                    <b>×{t.qty}</b>
                                  </li>
                                ))}
                              </ul>
                            )}
                            {m.where && <span>{m.where}</span>}
                            {need !== null && (
                              <span className="rp-week-step" role="group" aria-label={`${m.name} count`}>
                                <span className="rp-week-count">
                                  {weeklyHave} / {need}
                                </span>
                                <button
                                  type="button"
                                  className="rp-step-btn rp-focus"
                                  onClick={() => setWeekly(p.slug, weeklyHave - 1, need, key)}
                                  aria-label={`Subtract 1 ${m.name}`}
                                >
                                  -1
                                </button>
                                <button
                                  type="button"
                                  className="rp-step-btn rp-focus"
                                  onClick={() => setWeekly(p.slug, weeklyHave + 1, need, key)}
                                  aria-label={`Add 1 ${m.name}`}
                                >
                                  +1
                                </button>
                                <button
                                  type="button"
                                  className="rp-step-btn rp-focus"
                                  onClick={() => setWeekly(p.slug, weeklyHave + 3, need, key)}
                                  aria-label={`Add 3 ${m.name}`}
                                >
                                  +3
                                </button>
                              </span>
                            )}
                          </span>
                          {!m.tiers && <b className="rp-qty">{m.qty}</b>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </>
          ) : (
            <Empty>The farming list isn’t written yet.</Empty>
          )}
        </Section>

        <Section id="pull">
          <div className="rp-pull">
            <b className="rp-verdict">{p.pull.label}</b>
            <p>{p.pull.text}</p>
            {line && <p className="rp-banner">{line}</p>}
            <Link href="/banners" className="rp-open rp-focus">
              Open Banners
            </Link>
          </div>
        </Section>

        <footer className="rp-foot">
          <p>
            <RichText text={p.sources} />
          </p>
        </footer>
      </div>
    </article>
  );
}
