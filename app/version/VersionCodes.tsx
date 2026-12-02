"use client";

/* The version's preview codes as Home's code tile, one per code: the whole
   tile copies it. A code drops out once its expiry passes on the shared
   clock; with none left, a line points at Home's working code. */

import { useCopy } from "@/components/CopyButton";
import useNow from "@/components/useNow";
import { formatServerDay } from "@/lib/dates";

interface Code {
  code: string;
  rewards: string;
  expiresAt: string | null;
}

function Tile({ c }: { c: Code }) {
  const { copied, copy } = useCopy(c.code);
  return (
    <li>
      <button type="button" className="hf-code hf-press nf-focus" onClick={copy} aria-label={`Copy code ${c.code}`}>
        <span className="hf-code-text">
          <span>{c.expiresAt ? `${c.rewards}. Until ${formatServerDay(c.expiresAt)}` : c.rewards}</span>
          <b>{c.code}</b>
        </span>
        <span className="hf-code-btn" aria-hidden="true">
          {copied ? "Copied" : "Copy"}
        </span>
      </button>
      <span className="sr-only" role="status">
        {copied ? `Copied ${c.code}` : ""}
      </span>
    </li>
  );
}

export default function VersionCodes({ codes, buildNow, version }: { codes: Code[]; buildNow: number; version: string }) {
  const clock = useNow(60_000);
  const now = clock?.getTime() ?? buildNow;
  const live = codes.filter((c) => !c.expiresAt || Date.parse(c.expiresAt) > now);
  if (!live.length) return <p className="gd-intro">The {version} preview codes have expired. Home always shows a working code.</p>;
  return (
    <ul className="vr-codes">
      {live.map((c) => (
        <Tile key={c.code} c={c} />
      ))}
    </ul>
  );
}
