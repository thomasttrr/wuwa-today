"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import useFarmingTracker from "@/components/useFarmingTracker";
import { faceSrcSet } from "@/lib/characters-page";
import type { FarmingSummary } from "@/lib/farming-tracker";

let indexPromise: Promise<FarmingSummary[]> | null = null;
function loadFarmingIndex(): Promise<FarmingSummary[]> {
  indexPromise ??= fetch("/farming-index.json")
    .then((r) => (r.ok ? (r.json() as Promise<FarmingSummary[]>) : []))
    .catch(() => {
      indexPromise = null;
      return [];
    });
  return indexPromise;
}

/**
 * Home's "Currently building" strip: mounts only when the player has pinned at
 * least one Resonator from /characters/[slug]#farming, fetching the static
 * /farming-index.json on demand so visitors with nothing pinned pay 0 bytes.
 */
export default function BuildingStrip() {
  const { state, togglePin } = useFarmingTracker();
  const [summaries, setSummaries] = useState<FarmingSummary[] | null>(null);

  useEffect(() => {
    if (state.pinned.length === 0) return;
    let live = true;
    loadFarmingIndex().then((list) => {
      if (live) setSummaries(list);
    });
    return () => {
      live = false;
    };
  }, [state.pinned.length]);

  if (state.pinned.length === 0) return null;

  // The index is still loading: hold the section's shape with a skeleton
  // row per pin instead of a blank gap (baseline-ui pass, Tom 2026-12-06).
  if (!summaries) {
    return (
      <section className="hf-sec bd" aria-labelledby="building-heading" aria-busy="true">
        <h2 id="building-heading" className="hf-h2">
          Currently building
        </h2>
        <div className="hf-box" aria-hidden="true">
          {state.pinned.map((slug) => (
            <div key={slug} className="bd-row">
              <div className="bd-link">
                <span className="bd-skel-face" />
                <span className="bd-main">
                  <span className="bd-skel-line bd-skel-a" />
                  <span className="bd-bar" />
                  <span className="bd-skel-line bd-skel-b" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const bySlug = new Map(summaries.map((s) => [s.slug, s]));
  const cards = state.pinned.map((slug) => bySlug.get(slug)).filter((x): x is FarmingSummary => !!x);
  if (cards.length === 0) return null;

  return (
    <section className="hf-sec bd" aria-labelledby="building-heading">
      <h2 id="building-heading" className="hf-h2">
        Currently building
      </h2>
      <div className="hf-box">
        {cards.map((c) => {
          const doneSet = new Set(state.done[c.slug] ?? []);
          const doneCount = c.items.filter((it) => doneSet.has(it.key)).length;
          const total = c.items.length;
          const pct = total > 0 ? Math.round((100 * doneCount) / total) : 0;
          const nextItem = c.items.find((it) => !doneSet.has(it.key)) ?? null;
          const weeklyItem = c.items.find((it) => it.weeklyMax !== null) ?? null;
          const weeklyHave = state.weeklyHave[c.slug] ?? 0;

          return (
            <div key={c.slug} className="bd-row" style={{ "--bd-c": c.color } as CSSProperties}>
              <Link href={`/characters/${c.slug}#farming`} className="bd-link nf-focus">
                <span className="bd-face">
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
                  <img src={c.face} srcSet={faceSrcSet(c.face)} sizes="80px" alt="" width={500} height={500} loading="lazy" decoding="async" draggable={false} />
                </span>
                <span className="bd-main">
                  <span className="bd-head">
                    <b>{c.name}</b>
                    <span>
                      {doneCount} / {total} materials
                    </span>
                  </span>
                  <span className="bd-bar" aria-hidden="true">
                    <i style={{ width: `${pct}%` }} />
                  </span>
                  <span className="bd-next">
                    {nextItem
                      ? `Next: ${nextItem.name}${weeklyItem && nextItem.key === weeklyItem.key ? ` (${weeklyHave}/${weeklyItem.weeklyMax})` : ""}`
                      : "All materials farmed"}
                  </span>
                </span>
              </Link>
              <button
                type="button"
                className="bd-unpin nf-focus"
                aria-label={`Remove ${c.name} from Currently building`}
                onClick={() => togglePin(c.slug)}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
