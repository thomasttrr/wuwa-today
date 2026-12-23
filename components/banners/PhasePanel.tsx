"use client";

import { Fragment, type CSSProperties } from "react";
import Link from "next/link";
import EvidenceTag from "@/components/news/EvidenceTag";
import useRoster from "@/components/useRoster";
import { panelTitle, type BannerTab } from "@/lib/banners-page";
import { formatServerWeekday, serverDaysTo } from "@/lib/dates";
import { elementColor } from "@/lib/elements";
import { heroWhen, longSpan, type HeroChar, type HeroPhase } from "@/lib/hero";
import { joinNames } from "@/lib/ticker";
import { V4_PHASES, V4_WEAPONS } from "@/lib/v4-banners";
import type { PhaseRows, PickOne } from "./BannersPage";

const backText = (n: number) => `Back after ${n} phase${n === 1 ? "" : "s"}`;
/** Home's tile framing is drawn for a 50px tile; this one is 56px. */
const tileArt = (c: Pick<HeroChar, "art">) =>
  c.art ? ({ "--hx": c.art.tx, "--hy": c.art.ty, "--hw": c.art.tw } as CSSProperties) : undefined;

function Tile({ char, color, letter }: { char?: Pick<HeroChar, "art" | "face">; color: string; letter: string }) {
  return (
    <span className="bn-tile" style={{ background: color }}>
      {char?.art ? (
        // eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize
        <img src={char.art.src} srcSet={char.art.tileSrcSet} sizes={`${Math.round(char.art.tw * 1.12)}px`} style={tileArt(char)} alt="" loading="lazy" fetchPriority="low" draggable={false} />
      ) : char?.face ? (
        // eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize
        <img className="bn-tile-face" src={char.face} alt="" loading="lazy" fetchPriority="low" draggable={false} />
      ) : (
        <b aria-hidden="true">{letter}</b>
      )}
    </span>
  );
}

function Status({ isNew }: { isNew: boolean }) {
  return (
    <span className={`bn-stat${isNew ? " new" : ""}`}>
      <span>{isNew ? "New" : "Rerun"}</span>
    </span>
  );
}

/** One phase of the rail: its timer, lineup, weapons and the pick-one box;
 *  on the leak tab, the leaked 4.0 lineup. */
export default function PhasePanel({
  tab,
  phase,
  rows,
  pickOne,
  leakBack,
  leakArt,
  launchAt,
  farm,
  now,
}: {
  tab: BannerTab;
  phase: HeroPhase | null;
  rows: PhaseRows | null;
  pickOne: PickOne | null;
  leakBack: Record<string, number>;
  /** Each leaked 5-star's tile art, by name. */
  leakArt: Record<string, Pick<HeroChar, "art" | "face">>;
  launchAt: string | null;
  /** Each 5-star's farming link by slug; a row shows under those with one. */
  farm: Record<string, string>;
  now: number;
}) {
  const [owned] = useRoster();
  let timer: { label: string; when: string; value: string; pct: number | null };
  if (tab.leak || !phase) {
    const at = launchAt ?? new Date(now).toISOString();
    const days = serverDaysTo(Date.parse(at), now);
    timer =
      now < Date.parse(at)
        ? { label: "Starts in", when: `${formatServerWeekday(at)}, time not announced`, value: `${days} day${days === 1 ? "" : "s"}`, pct: null }
        : { label: "Out since", when: formatServerWeekday(at), value: "Banners not listed yet", pct: null };
  } else if (tab.state === "soon") {
    timer = { label: "Starts in", when: heroWhen(phase.startsAt), value: longSpan(Date.parse(phase.startsAt) - now), pct: null };
  } else if (tab.state === "live") {
    timer = { label: "Ends in", when: heroWhen(phase.endsAt), value: longSpan(Date.parse(phase.endsAt) - now), pct: tab.fill };
  } else {
    timer = { label: "Ended", when: heroWhen(phase.endsAt), value: "Over", pct: null };
  }
  const pill = tab.leak ? "Not announced" : tab.state === "live" ? "Live" : tab.state === "past" ? "Ended" : "Next";
  const title = panelTitle(tab, rows?.title ?? null);
  const showPickOne = !tab.leak && tab.state === "live" && pickOne && now < Date.parse(pickOne.endsAt);

  return (
    <>
      <div className="bn-title">
        <h2>{title}</h2>
        <span className={`bn-pill${tab.state === "live" ? " live" : ""}`}>{pill}</span>
      </div>
      <div className="bn-timer">
        <span className="bn-timer-top">
          <span>{timer.label}</span>
          <span>{timer.when}</span>
        </span>
        <span className="bn-timer-value">{timer.value}</span>
        {timer.pct !== null && (
          <span className="bn-timer-bar" aria-hidden="true">
            <i style={{ width: `${timer.pct}%` }} />
          </span>
        )}
      </div>

      {tab.leak ? (
        <>
          <p className="bn-note">Kuro confirmed Anna for Phase 1 on Dec 22 and Lucielle for Phase 2 on Jan 14 at the Dec 11 broadcast.</p>
          {V4_PHASES.map((p) => (
            <div key={p.short}>
              <div className="bn-sub-head">
                <h3>{p.label}</h3>
                <EvidenceTag tag={p.tag} />
                {p.sub && <span className="bn-sub-note">{p.sub}</span>}
              </div>
              {p.five.map((c) => (
                <Link key={c.name} href="/leaks" className="bn-five bn-focus">
                  <Tile char={leakArt[c.name]} color={elementColor(c.element)} letter={c.name.charAt(0)} />
                  <span className="bn-five-main">
                    <span className="bn-five-name">
                      <b>{c.name}</b>
                      <Status isNew={c.isNew} />
                    </span>
                    <span className="bn-five-meta">
                      {c.element}, {c.weapon}
                      {c.note ? `. ${c.note}` : ""}
                    </span>
                    {leakBack[c.name] !== undefined && <span className="bn-five-back">{backText(leakBack[c.name])}</span>}
                  </span>
                </Link>
              ))}
              <p className="bn-line">
                <span>4★ rate-ups:</span> {joinNames(p.four)}
              </p>
            </div>
          ))}
          <div className="bn-sub-head">
            <h3>Signature weapons</h3>
            <EvidenceTag tag={V4_WEAPONS.tag} />
            <span className="bn-sub-note">{V4_WEAPONS.sub}</span>
          </div>
          {V4_WEAPONS.rows.map((w) => (
            <div key={w.name} className="bn-wpn">
              <b>{w.name}</b>
              <span>{w.meta}</span>
            </div>
          ))}
          <Link href="/leaks" className="bn-button bn-focus">
            Read every 4.0 leak
          </Link>
        </>
      ) : (
        rows && (
          <>
            {rows.five.map(({ char: c, back }) => {
              const isOwned = owned.has(c.slug);
              const ownedMates = c.mates.filter((m) => owned.has(m.slug));
              return (
                <Fragment key={c.slug}>
                  <Link href={`/characters/${c.slug}`} className="bn-five bn-focus">
                    <Tile char={c} color={c.color} letter={c.name.charAt(0)} />
                    <span className="bn-five-main">
                      <span className="bn-five-name">
                        <b>{c.name}</b>
                        <Status isNew={c.isNew} />
                        {isOwned && <span className="bn-owned">Owned</span>}
                        {c.tier && <span className="bn-tier">{c.tier} tier</span>}
                      </span>
                      <span className="bn-five-meta">{c.meta}</span>
                      {ownedMates.length > 0 && (
                        <span className="bn-synergy">
                          Pairs with your {joinNames(ownedMates.map((m) => m.name))}
                        </span>
                      )}
                      {c.pullShort && (
                        <span className="bn-verdict">
                          <span>Pull?</span>
                          <b>{c.pullShort}</b>
                        </span>
                      )}
                      {back !== null && <span className="bn-five-back">{backText(back)}</span>}
                    </span>
                  </Link>
                  {farm[c.slug] && (
                    <Link href={farm[c.slug]} className="bn-farm bn-focus">
                      <span>What to farm</span>
                      <b>{c.name}’s materials and echoes</b>
                    </Link>
                  )}
                </Fragment>
              );
            })}
            {rows.four.length > 0 && (
              <p className="bn-line">
                <span>4★ rate-ups:</span> {joinNames(rows.four)}
              </p>
            )}
            {rows.weapons.length > 0 && (
              <>
                <div className="bn-sub-head">
                  <h3>Signature weapons</h3>
                </div>
                {rows.weapons.map((w) => (
                  <div key={w.name} className="bn-wpn">
                    <b>{w.name}</b>
                    <span>{w.meta}</span>
                  </div>
                ))}
              </>
            )}
          </>
        )
      )}

      {showPickOne && pickOne && (
        <div className="bn-pick">
          <h3>Pick-one banner, until {formatServerWeekday(pickOne.endsAt)}</h3>
          <p>{pickOne.name} runs for the whole of Version 3.8. Choose one of these four as your rate-up, and change it any time.</p>
          {pickOne.pool.map((p) => {
            const isOwned = !!p.slug && owned.has(p.slug);
            const ownsPartner = !!p.ifSlug && owned.has(p.ifSlug);
            return (
              <div key={p.name} className="bn-pick-row">
                <span className="bn-pick-who">
                  <b>{p.name}</b>
                  {isOwned && <span className="bn-owned">Owned</span>}
                </span>
                <span className="bn-pick-if">
                  {ownsPartner && p.ifName && <span className="bn-synergy">You own {p.ifName}</span>}
                  <span>if {p.pickIf}</span>
                </span>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
