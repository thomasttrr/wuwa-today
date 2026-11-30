"use client";

import useNow from "./useNow";
import { AmRel } from "./home/AmTime";

/** The red today mark on the version scale. Nothing until the clock is known. */
export function ScaleNow({ start, end }: { start: string; end: string }) {
  const now = useNow(60_000);
  if (!now) return null;
  const s = Date.parse(start);
  const e = Date.parse(end);
  const t = now.getTime();
  if (t < s || t > e) return null;
  return <b className="vs-now" style={{ left: `${(((t - s) / (e - s)) * 100).toFixed(3)}%` }} />;
}

/** "18d 4h left", or the next version's countdown once this one is over. */
export function ScaleLeft({ end, next }: { end: string; next: { version: string; launchAt: string | null } | null }) {
  const now = useNow(60_000);
  const over = now ? now.getTime() >= Date.parse(end) : false;
  if (over) {
    return next?.launchAt && now!.getTime() < Date.parse(next.launchAt) ? (
      <>
        <b className="tc-num">
          <AmRel target={next.launchAt} />
        </b>
        <span>to {next.version}</span>
      </>
    ) : (
      <span>Ended</span>
    );
  }
  return (
    <>
      <b className="tc-num">
        <AmRel target={end} />
      </b>
      <span>left</span>
    </>
  );
}
