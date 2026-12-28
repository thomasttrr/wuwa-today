import Link from "next/link";
import { rowTime, runsLine } from "@/lib/events-page";
import type { QuestEvent } from "@/lib/quests";

function Tick() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19.5 7" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Lock() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" role="img" aria-label="Locked">
      <rect x="7" y="13" width="16" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M10.5 13v-3a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

/**
 * One event on the Events page. Live rows tick off; locked rows show a
 * lock and still open, so you can read ahead; ended rows say whether you
 * ticked them. Tapping the row opens what to do, every reward, the exact
 * dates and the guide link in place.
 */
export default function EventRow({
  e,
  mode,
  ticked,
  open,
  extra,
  onOpen,
  onTick,
}: {
  e: QuestEvent;
  mode: "live" | "locked" | "ended";
  ticked: boolean;
  open: boolean;
  /** The trial cast or the event's note, behind a rule. */
  extra: string | null;
  onOpen: () => void;
  onTick: () => void;
}) {
  const panel = `ev-${e.id}-panel`;
  const ended = mode === "ended";
  const time = rowTime(e, mode);
  return (
    <div className={`ev-item${ticked ? " done" : ""}${ended ? " ended" : ""}`} id={e.id}>
      <div className="ev-side">
        {mode === "live" && (
          <button type="button" role="checkbox" aria-checked={ticked} aria-label={e.name} className="ev-tick nf-focus" onClick={onTick}>
            <span className="ev-box">
              <Tick />
            </span>
          </button>
        )}
        {mode === "locked" && (
          <span className="ev-lock">
            <Lock />
          </span>
        )}
        {ended && (
          <span className="ev-box" aria-hidden="true">
            <Tick />
          </span>
        )}
      </div>
      <button type="button" className="nf-row nf-focus ev-row" aria-expanded={open} aria-controls={panel} onClick={onOpen}>
        {e.thumb && (
          // eslint-disable-next-line @next/next/no-img-element -- static export, fixed 96px thumb
          <img className="ev-art" src={e.thumb} alt="" width={96} height={96} loading="lazy" fetchPriority="low" draggable={false} />
        )}
        <span className="ev-text">
          <b className="ev-name">{e.name}</b>
          <span className="ev-pay">
            {ended ? (
              <b>{ticked ? "Ticked off" : "Not ticked off"}</b>
            ) : (
              <>
                <b>{e.reward}</b> {e.more}
              </>
            )}
          </span>
        </span>
        <span className="ev-time">{time}</span>
        <span className="nf-chev" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24">
            <path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
      <div id={panel} className="nf-wrap ev-wrap" data-open={open}>
        <div className="nf-in">
          <div className="ev-body">
            <p>{e.todo}</p>
            <p className="ev-rew">
              <b>Rewards:</b> {e.rewards}
            </p>
            {extra && <p className="ev-extra">{extra}</p>}
            <span className="ev-dates">
              <span>{runsLine(e)}</span>
              {e.href && (
                <Link href={e.href} className="nf-focus">
                  {e.hrefLabel ?? "Read the guide"}
                </Link>
              )}
            </span>
            {e.timeNote && <p className="ev-src">{e.timeNote}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
