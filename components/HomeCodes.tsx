"use client";

import { useState } from "react";
import { partitionLiveCodes, type LiveCode } from "../lib/codes-claimed";
import { formatServerDay, relSpan } from "../lib/dates";
import { useCopy } from "./CopyButton";
import useClaimedCodes from "./useClaimedCodes";
import useNow from "./useNow";

function rewardLead(rewards: string): string {
  const parts = rewards.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length <= 1) return rewards;
  return `${parts[0]} and more`;
}

function CodeCard({
  c,
  clockMs,
  isClaimed,
  onToggleClaimed,
}: {
  c: LiveCode;
  clockMs: number | null;
  isClaimed: boolean;
  onToggleClaimed: (code: string) => void;
}) {
  const { copied, copy } = useCopy(c.code);
  const expMs = c.expiresAt ? Date.parse(c.expiresAt) : null;
  // The "Until" day is the last day the code still works: format the moment
  // just before expiry, so a code dying at server midnight names the day
  // before, not the day it is already gone.
  const expiryText =
    c.expiresAt && expMs !== null
      ? clockMs !== null
        ? `Ends in ${relSpan(expMs - clockMs)}`
        : `Until ${formatServerDay(new Date(expMs - 1).toISOString())}`
      : "Redeem code, still working";
  const lead = c.rewards ? rewardLead(c.rewards) : "";
  const meta = lead ? `${expiryText}, ${lead}` : expiryText;

  return (
    <div className={`hf-code hf-code-card${isClaimed ? " claimed" : ""}`}>
      <span className="hf-code-text">
        <span>{meta}</span>
        <b>{c.code}</b>
      </span>
      <span className="hf-code-actions">
        <button
          type="button"
          className="hf-code-btn hf-press nf-focus"
          onClick={copy}
          aria-label={`Copy code ${c.code}`}
        >
          {copied ? "Copied" : "Copy"}
        </button>
        <button
          type="button"
          className="hf-code-claim hf-press nf-focus"
          aria-pressed={isClaimed}
          onClick={() => onToggleClaimed(c.code)}
          aria-label={isClaimed ? `Unmark ${c.code} as claimed` : `Mark ${c.code} as claimed`}
        >
          {isClaimed ? "Undo" : "Claimed"}
        </button>
      </span>
      <span className="sr-only" role="status">
        {copied ? `Copied ${c.code}` : ""}
      </span>
    </div>
  );
}

/**
 * Home and News redeem-code queue: shows all live unclaimed codes sorted
 * soonest-expiry-first, and collapses to a quiet inbox-zero row once every
 * live code is marked claimed.
 */
export function CodeTile({ codes, builtAt }: { codes: LiveCode[]; builtAt: number }) {
  const clock = useNow(60_000);
  const now = clock ? clock.getTime() : builtAt;
  const { claimed, toggle } = useClaimedCodes();
  const [showClaimed, setShowClaimed] = useState(false);

  const { unclaimed, claimedLive } = partitionLiveCodes(codes, claimed, now);
  if (unclaimed.length === 0 && claimedLive.length === 0) return null;

  return (
    <section className="hf-sec hf-code-sec" aria-label="Redeem codes">
      <div className="hf-code-stack">
        {unclaimed.map((c) => (
          <CodeCard key={c.code} c={c} clockMs={clock ? clock.getTime() : null} isClaimed={false} onToggleClaimed={toggle} />
        ))}

        {unclaimed.length === 0 && claimedLive.length > 0 && (
          <div className="hf-code-done">
            <span>
              All working codes claimed ({claimedLive.length})
            </span>
            <button
              type="button"
              className="hf-code-toggle nf-focus"
              aria-expanded={showClaimed}
              onClick={() => setShowClaimed((s) => !s)}
            >
              {showClaimed ? "Hide" : "Show"}
            </button>
          </div>
        )}

        {unclaimed.length > 0 && claimedLive.length > 0 && (
          <button
            type="button"
            className="hf-code-more nf-focus"
            aria-expanded={showClaimed}
            onClick={() => setShowClaimed((s) => !s)}
          >
            {showClaimed ? "Hide claimed codes" : `${claimedLive.length} claimed`}
          </button>
        )}

        {showClaimed &&
          claimedLive.map((c) => (
            <CodeCard key={c.code} c={c} clockMs={clock ? clock.getTime() : null} isClaimed onToggleClaimed={toggle} />
          ))}
      </div>
    </section>
  );
}
