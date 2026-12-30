"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { DEFAULT_ACCOUNT, planWhen, PULL_PLANS, type AccountId } from "@/lib/banners-page";
import type { HeroChar, HeroPhase } from "@/lib/hero";

/** Who to pull: one pick per kind of account, from each Resonator's pull verdict. */
export default function WhoToPull({
  cast,
  phases,
  version,
  now,
}: {
  cast: HeroChar[];
  phases: HeroPhase[];
  version: string;
  now: number;
}) {
  const [id, setId] = useState<AccountId>(DEFAULT_ACCOUNT);
  const plan = PULL_PLANS.accounts.find((a) => a.id === id) ?? PULL_PLANS.accounts[0];
  const faces = plan.picks.map((slug) => cast.find((c) => c.slug === slug)).filter((c): c is HeroChar => !!c);
  const lead = faces[0];
  const phase = lead ? phases.find((p) => p.id === lead.phaseId) : undefined;
  const stale = PULL_PLANS.version !== version;

  return (
    <section id="who" className="bn-sec" aria-labelledby="bn-who">
      <h2 id="bn-who">Who to pull</h2>
      <p className="bn-sec-sub">
        One pick for Version {PULL_PLANS.version} per kind of account, from each Resonator’s pull verdict. Anna, Aemeath and Mornye run in Phase 1 until Jan 14.
        {stale && ` These were written for ${PULL_PLANS.version}, before ${version}.`}
      </p>
      <div className="bn-seg" role="group" aria-label="Your account">
        {PULL_PLANS.accounts.map((a) => (
          <button key={a.id} type="button" className="bn-focus" aria-pressed={a.id === plan.id} onClick={() => setId(a.id)}>
            {a.label}
          </button>
        ))}
      </div>
      <div className="bn-card" aria-live="polite">
        <p className="bn-card-who">{plan.who}</p>
        <div className="bn-card-pick">
          <span className="bn-faces">
            {faces.map((c) => (
              <span key={c.slug} className="bn-tile" style={{ background: c.color }}>
                {c.art ? (
                  // eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize
                  <img
                    src={c.art.src}
                    srcSet={c.art.tileSrcSet}
                    sizes={`${Math.round(c.art.tw * 1.12)}px`}
                    style={{ "--hx": c.art.tx, "--hy": c.art.ty, "--hw": c.art.tw } as CSSProperties}
                    alt=""
                    loading="lazy"
                    fetchPriority="low"
                    draggable={false}
                  />
                ) : (
                  <b aria-hidden="true">{c.name.charAt(0)}</b>
                )}
              </span>
            ))}
          </span>
          <span className="bn-card-name">
            <b>{plan.pick}</b>
            {phase && (
              <span className="bn-card-when" style={{ background: lead.color }}>
                {planWhen(phase, now)}
              </span>
            )}
          </span>
        </div>
        <p className="bn-card-why">{plan.why}</p>
        <p className="bn-card-alt">
          <b>Or:</b> {plan.alt}
        </p>
      </div>
      {!stale && PULL_PLANS.phase2Guide && (
        <p className="bn-save-next">
          <b>{PULL_PLANS.phase2Guide.label}:</b> {PULL_PLANS.phase2Guide.text}{" "}
          <Link href={PULL_PLANS.phase2Guide.href} className="bn-focus">
            {PULL_PLANS.phase2Guide.linkLabel}
          </Link>
          .
        </p>
      )}
      {!stale && PULL_PLANS.saveForNext && (
        <p className="bn-save-next">
          <b>{PULL_PLANS.saveForNext.label}:</b> {PULL_PLANS.saveForNext.text}{" "}
          <Link href={PULL_PLANS.saveForNext.href} className="bn-focus">
            {PULL_PLANS.saveForNext.linkLabel}
          </Link>
          .
        </p>
      )}
    </section>
  );
}
