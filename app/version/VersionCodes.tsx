"use client";

/* The version's preview codes as Home's code cards, one per code, synced with
   the shared claimed-codes store. A code drops out once its expiry passes on
   the shared clock; with none left, a line points at Home's working code. */

import { useCopy } from "@/components/CopyButton";
import useClaimedCodes from "@/components/useClaimedCodes";
import useNow from "@/components/useNow";
import { normalizeCode } from "@/lib/codes-claimed";
import { formatServerDay, relSpan } from "@/lib/dates";

interface Code {
  code: string;
  rewards: string;
  expiresAt: string | null;
}

function Tile({
  c,
  clockMs,
  isClaimed,
  onToggleClaimed,
}: {
  c: Code;
  clockMs: number | null;
  isClaimed: boolean;
  onToggleClaimed: (code: string) => void;
}) {
  const { copied, copy } = useCopy(c.code);
  const expMs = c.expiresAt ? Date.parse(c.expiresAt) : null;
  // Same rule as Home's code cards: "Until" names the last day the code
  // still works, so format the moment just before expiry.
  const meta =
    c.expiresAt && expMs !== null
      ? clockMs !== null
        ? `${c.rewards}. Ends in ${relSpan(expMs - clockMs)}`
        : `${c.rewards}. Until ${formatServerDay(new Date(expMs - 1).toISOString())}`
      : c.rewards;
  return (
    <li>
      <div className={`hf-code hf-code-card${isClaimed ? " claimed" : ""}`}>
        <span className="hf-code-text">
          <span>{meta}</span>
          <b>{c.code}</b>
        </span>
        <span className="hf-code-actions">
          <button type="button" className="hf-code-btn hf-press nf-focus" onClick={copy} aria-label={`Copy code ${c.code}`}>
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
    </li>
  );
}

export default function VersionCodes({ codes, buildNow, version }: { codes: Code[]; buildNow: number; version: string }) {
  const clock = useNow(60_000);
  const now = clock?.getTime() ?? buildNow;
  const { claimed, toggle } = useClaimedCodes();
  const live = codes.filter((c) => !c.expiresAt || Date.parse(c.expiresAt) > now);
  if (!live.length) return <p className="gd-intro">The {version} preview codes have expired. Home always shows a working code.</p>;
  return (
    <ul className="vr-codes">
      {live.map((c) => (
        <Tile
          key={c.code}
          c={c}
          clockMs={clock ? clock.getTime() : null}
          isClaimed={claimed.has(normalizeCode(c.code))}
          onToggleClaimed={toggle}
        />
      ))}
    </ul>
  );
}
