"use client";

import Link from "next/link";
import useNow from "../useNow";
import { relSpan } from "@/lib/dates";

export interface TideEvent {
  id: string;
  name: string;
  image: string | null;
  startsAt: string;
  endsAt: string;
  /** Headline figure ("1,200") and unit ("Astrite"), when the rewards name one. */
  amount: string | null;
  unit: string | null;
  /** Short reward line for rows without a figure. */
  reward: string;
  startLabel: string;
  endLabel: string;
}

const D = 86_400_000;
const MAX_LIVE = 8;

/**
 * Events as a dense table: live ones first, ending soonest at the top, with
 * how much of each is left; then what opens next. Split by build time until
 * the clock hydrates, so the static HTML matches the first render.
 */
export default function TideEvents({ events, builtAt }: { events: TideEvent[]; builtAt: number }) {
  const now = useNow(60_000);
  const t = now?.getTime() ?? builtAt;
  const current = events.filter((e) => Date.parse(e.endsAt) > t);
  const live = current.filter((e) => Date.parse(e.startsAt) <= t).sort((a, b) => Date.parse(a.endsAt) - Date.parse(b.endsAt));
  const up = current.filter((e) => Date.parse(e.startsAt) > t).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const shown = live.slice(0, MAX_LIVE);

  const reward = (e: TideEvent) =>
    e.amount ? (
      <>
        <b className="tc-num">{e.amount}</b> {e.unit}
      </>
    ) : (
      e.reward
    );

  if (live.length === 0 && up.length === 0) return <p className="he-empty">No events are live or announced right now.</p>;

  return (
    <div className="he">
      {live.length > 0 && (
        <>
          <h3 className="he-grp">
            Live now <span className="tc-num">{live.length}</span>
          </h3>
          <ol className="he-list">
            {shown.map((e) => {
              const left = Math.max(0, Date.parse(e.endsAt) - t);
              const pct = Math.max(2, Math.min(100, (left / (Date.parse(e.endsAt) - Date.parse(e.startsAt))) * 100));
              return (
                <li key={e.id} className={left < 3 * D ? "is-urgent" : undefined}>
                  <Link href={`/events#ev-card-${e.id}`} className="he-row">
                    <span className="he-art">
                      {e.image && (
                        /* eslint-disable-next-line @next/next/no-img-element -- event key art thumbnail. */
                        <img src={e.image} alt="" decoding="async" loading="lazy" />
                      )}
                    </span>
                    <span className="he-main">
                      <b className="he-name">{e.name}</b>
                      <span className="he-rw">{reward(e)}</span>
                    </span>
                    <span className="he-time">
                      <b className="tc-num">{now ? `${relSpan(left)} left` : `Until ${e.endLabel}`}</b>
                      <span>Ends {e.endLabel}</span>
                      <span className="he-bar" aria-hidden="true">
                        <i style={{ width: `${pct.toFixed(1)}%` }} />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
          {live.length > MAX_LIVE && (
            <p className="he-more">
              <Link href="/events">
                {live.length - MAX_LIVE} more live event{live.length - MAX_LIVE === 1 ? "" : "s"} on the events page
              </Link>
            </p>
          )}
        </>
      )}
      {up.length > 0 && (
        <>
          <h3 className="he-grp">
            Coming up <span className="tc-num">{up.length}</span>
          </h3>
          <ol className="he-list">
            {up.map((e) => (
              <li key={e.id} className="is-up">
                <Link href={`/events#ev-card-${e.id}`} className="he-row">
                  <span className="he-art">
                    {e.image && (
                      /* eslint-disable-next-line @next/next/no-img-element -- event key art thumbnail. */
                      <img src={e.image} alt="" decoding="async" loading="lazy" />
                    )}
                  </span>
                  <span className="he-main">
                    <b className="he-name">{e.name}</b>
                    <span className="he-rw">{reward(e)}</span>
                  </span>
                  <span className="he-time">
                    <b className="tc-num">{now ? `In ${relSpan(Date.parse(e.startsAt) - t)}` : `Opens ${e.startLabel}`}</b>
                    <span>Opens {e.startLabel}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
