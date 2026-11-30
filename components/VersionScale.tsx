import Link from "next/link";
import { formatServerDay } from "@/lib/dates";
import type { VersionScale as Scale } from "@/lib/version-scale";
import { ScaleLeft, ScaleNow } from "./VersionScaleNow";

/**
 * The graduated band at the top of every page: the live version as a chart
 * scale, one segment per server day, phase starts as tall ticks, Monday
 * resets as short ones, today in red (placed after hydration, so the static
 * HTML never claims a date). The whole band opens the version overview.
 */
export default function VersionScale({ scale }: { scale: Scale | null }) {
  if (!scale) return null;
  const pct = (f: number) => `${(f * 100).toFixed(3)}%`;
  const label = `Version ${scale.version}${scale.title ? `, ${scale.title}` : ""}: ${formatServerDay(scale.start)} to ${formatServerDay(scale.end)}, ${scale.days} days. Open the version overview.`;
  return (
    <div className="vs">
      <Link href="/version" className="vs-in" aria-label={label} prefetch={false}>
        <span className="vs-v">
          <i>{scale.version}</i>
          {scale.title && <span className="vs-title">{scale.title}</span>}
        </span>
        <span className="vs-track" aria-hidden="true">
          <span className="vs-bar" style={{ gridTemplateColumns: scale.segments.map((s) => `${Math.max(0.0001, s.to - s.from).toFixed(5)}fr`).join(" ") }}>
            {scale.segments.map((s, i) => (
              <i key={i} className={s.filled ? "is-f" : undefined} />
            ))}
          </span>
          {scale.segments
            .filter((s) => s.monday)
            .map((s) => (
              <b key={s.from} className="vs-mon" style={{ left: pct(s.from) }} />
            ))}
          {scale.phases.map((p) => (
            <b key={p.id} className="vs-ph" style={{ left: pct(p.at) }}>
              <span>{p.label}</span>
            </b>
          ))}
          <ScaleNow start={scale.start} end={scale.end} />
          <span className="vs-dates">
            <span>{formatServerDay(scale.start)}</span>
            <span>{formatServerDay(scale.end)}</span>
          </span>
        </span>
        <span className="vs-end">
          <ScaleLeft end={scale.end} next={scale.next} />
        </span>
      </Link>
    </div>
  );
}
