"use client";

import Link from "next/link";
import useNow from "@/components/useNow";
import useRecurring from "@/components/useRecurring";
import useServerRegion from "@/components/useServerRegion";
import { relSpan } from "@/lib/dates";
import {
  cycleBoundary,
  type EndgameCycles,
  isRecurringDone,
  RECURRING_ITEMS,
  recurringAstriteLeft,
  WEEKLY_BOSS_MAX,
  weeklyBossesUsed,
} from "@/lib/recurring";

const fmt = (n: number) => n.toLocaleString("en-US");
const SOON_MS = 3 * 86_400_000;

function CheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19.5 7" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Weekly and 28-day endgame checklist on Home. Every tick stores the exact
 * reset boundary for the player's chosen server region and auto-clears the
 * moment that reset passes.
 */
export default function RecurringResets({ cycles, buildNow }: { cycles: EndgameCycles; buildNow: number }) {
  const clock = useNow(60_000);
  const now = clock?.getTime() ?? buildNow;
  const { option } = useServerRegion();
  const { state, toggle, stepBosses } = useRecurring();

  const bossesUsed = weeklyBossesUsed(state, cycles, now, option.offsetHours);
  const astriteLeft = recurringAstriteLeft(state, cycles, now, option.offsetHours);
  const doneCount = RECURRING_ITEMS.filter((it) => isRecurringDone(state, it.id, cycles, now, option.offsetHours)).length;

  return (
    <section className="hf-sec rc" aria-labelledby="resets-heading">
      <div className="ql-top">
        <h2 id="resets-heading" className="hf-h2">
          Resets
        </h2>
        <span className="ql-count">
          <b>{doneCount}</b> / {RECURRING_ITEMS.length} done
        </span>
      </div>
      <div className="hf-box">
        {RECURRING_ITEMS.map((item) => {
          const boundary = cycleBoundary(item.id, cycles, now, option.offsetHours);
          const leftMs = Math.max(0, boundary.until - now);
          const done = isRecurringDone(state, item.id, cycles, now, option.offsetHours);
          const soon = leftMs < SOON_MS && !done;
          const whenLabel = boundary.estimated ? `${relSpan(leftMs)} left, est.` : `${relSpan(leftMs)} left`;

          const id = item.id;
          if (id === "weekly-bosses") {
            return (
              <button
                key={id}
                type="button"
                className={`ql-row nf-focus${done ? " done" : ""}`}
                onClick={() => stepBosses(1, cycles, now, option.offsetHours, true)}
                aria-label={`Weekly bosses: ${bossesUsed} of ${WEEKLY_BOSS_MAX} claims used. Activate to add a claim`}
              >
                <span className={`ql-box rc-boss-box${done ? " full" : ""}`}>{bossesUsed}/{WEEKLY_BOSS_MAX}</span>
                <span className="ql-text">
                  <b className="ql-name">{item.label}</b>
                  <span className="ql-pay">{item.sub}</span>
                </span>
                <span className={`ql-when${soon ? " soon" : ""}`}>{whenLabel}</span>
              </button>
            );
          }

          if (item.guideHref) {
            return (
              <div key={id} className={`rc-split-row${done ? " done" : ""}`}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  className={`ql-row rc-check-btn nf-focus${done ? " done" : ""}`}
                  onClick={() => toggle(id, cycles, now, option.offsetHours)}
                >
                  <span className="ql-box">
                    <CheckIcon />
                  </span>
                  <span className="ql-text">
                    <b className="ql-name">{item.label}</b>
                    <span className="ql-pay">
                      <b>{fmt(item.astrite)} Astrite</b> {item.sub}
                    </span>
                  </span>
                </button>
                <span className="rc-right">
                  <span className={`ql-when${soon ? " soon" : ""}`}>{whenLabel}</span>
                  <Link href={item.guideHref} className="rc-guide nf-focus">
                    Guide
                  </Link>
                </span>
              </div>
            );
          }

          return (
            <button
              key={id}
              type="button"
              role="checkbox"
              aria-checked={done}
              className={`ql-row nf-focus${done ? " done" : ""}`}
              onClick={() => toggle(id, cycles, now, option.offsetHours)}
            >
              <span className="ql-box">
                <CheckIcon />
              </span>
              <span className="ql-text">
                <b className="ql-name">{item.label}</b>
                <span className="ql-pay">
                  <b>{fmt(item.astrite)} Astrite</b> {item.sub}
                </span>
              </span>
              <span className={`ql-when${soon ? " soon" : ""}`}>{whenLabel}</span>
            </button>
          );
        })}
        <div className="rc-foot">
          <span>{astriteLeft > 0 ? "Left in current resets" : "All current reset Astrite claimed"}</span>
          <b>{fmt(astriteLeft)} Astrite</b>
        </div>
      </div>
    </section>
  );
}
