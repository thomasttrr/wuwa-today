"use client";

import { useEffect, useState } from "react";
import useNow from "../useNow";
import CdBoot from "../CdBoot";
import { SERVER_OPTIONS, nextDailyReset, nextWeeklyReset, relSpan } from "@/lib/dates";

const STORAGE_KEY = "wuwa-today:server-id";
const D = 86_400_000;

export interface TodayUnlock {
  name: string;
  startsAt: string;
  reward: string | null;
}

const hm = (ms: number) => `${Math.floor(ms / 3_600_000)}h ${String(Math.floor((ms % 3_600_000) / 60_000)).padStart(2, "0")}m`;

/**
 * Today, as a tide table: daily and weekly reset for the visitor's server
 * region (shared with the reset tile's saved choice), and the next event to
 * unlock. Before hydration the readouts come from the boot script
 * (lib/countdown-boot.ts), so the static HTML never shows a stale figure.
 */
export default function TideToday({ unlocks }: { unlocks: TodayUnlock[] }) {
  const [serverId, setServerId] = useState<string>(SERVER_OPTIONS[2].id);
  const server = SERVER_OPTIONS.find((s) => s.id === serverId) ?? SERVER_OPTIONS[2];
  const now = useNow(15_000);
  const t = now?.getTime() ?? null;

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored && SERVER_OPTIONS.some((s) => s.id === stored)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- post-hydration restore keeps the static HTML identical to the first client render.
        setServerId(stored);
      }
    } catch {
      /* storage unavailable: keep the default region */
    }
  }, []);

  const pick = (id: string) => {
    setServerId(id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      /* the choice still applies for this visit */
    }
  };

  const daily = t === null ? null : nextDailyReset(server.offsetHours, now!).getTime() - t;
  const weekly = t === null ? null : nextWeeklyReset(server.offsetHours, now!).getTime() - t;
  const unlock = t === null ? unlocks[0] : unlocks.find((u) => Date.parse(u.startsAt) > t);

  return (
    <section className="ht" aria-labelledby="ht-h">
      <div className="ht-head">
        <h2 id="ht-h">Today</h2>
        <label className="ht-server">
          <span>Server</span>
          <select value={serverId} onChange={(e) => pick(e.target.value)}>
            {SERVER_OPTIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <dl className="ht-rows">
        <div className="ht-row">
          <dt>Daily reset</dt>
          <dd>
            {daily === null ? (
              <b className="tc-num" data-cd-reset="daily" data-cd-off={server.offsetHours} data-cd-v="–" suppressHydrationWarning>
                <CdBoot />
              </b>
            ) : (
              <b className="tc-num">{hm(daily)}</b>
            )}
            <span>Waveplates and dailies, 04:00</span>
          </dd>
          <span className="ht-bar" aria-hidden="true">
            <i style={{ width: daily === null ? 0 : `${100 - (daily / D) * 100}%` }} />
          </span>
        </div>
        <div className="ht-row">
          <dt>Weekly reset</dt>
          <dd>
            {weekly === null ? (
              <b className="tc-num" data-cd-reset="weekly" data-cd-off={server.offsetHours} data-cd-v="–" suppressHydrationWarning>
                <CdBoot />
              </b>
            ) : (
              <b className="tc-num">{relSpan(weekly)}</b>
            )}
            <span>Monday 04:00, weekly bosses and Tower</span>
          </dd>
          <span className="ht-bar" aria-hidden="true">
            <i style={{ width: weekly === null ? 0 : `${100 - (weekly / (7 * D)) * 100}%` }} />
          </span>
        </div>
        <div className="ht-row">
          <dt>Next unlock</dt>
          <dd>
            {unlock && t === null ? (
              <b className="tc-num" data-cd={unlock.startsAt} data-cd-u="rel" data-cd-v="–" suppressHydrationWarning>
                <CdBoot />
              </b>
            ) : (
              <b className="tc-num">{unlock && t !== null ? relSpan(Date.parse(unlock.startsAt) - t) : "None"}</b>
            )}
            <span>{unlock ? `${unlock.name}${unlock.reward ? `, ${unlock.reward}` : ""}` : "No more events announced this version."}</span>
          </dd>
        </div>
      </dl>
    </section>
  );
}
