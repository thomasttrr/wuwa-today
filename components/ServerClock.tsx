"use client";

import useNow from "./useNow";
import { SERVER_TIME_ZONE } from "@/lib/dates";

const HM = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: SERVER_TIME_ZONE });

/**
 * Server time (UTC+8), the clock every banner and event date on the site is
 * given in. The static HTML says only "UTC+8"; the time appears after
 * hydration and ticks with the shared clock.
 */
export default function ServerClock({ className }: { className?: string }) {
  const now = useNow(10_000);
  return (
    <p className={className}>
      <span>Server time</span> <b className="tc-num">{now ? HM.format(now) : "UTC+8"}</b>
      <small>Daily reset 04:00</small>
    </p>
  );
}
