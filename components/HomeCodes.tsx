"use client";

import { useCopy } from "./CopyButton";
import useNow from "./useNow";
import type { RedeemCode } from "../lib/data";
import { newestLiveCode } from "../lib/status";

/**
 * Home's code tile: the newest code that still works, in the hero's colour.
 * The whole tile copies it. Re-checked on the shared clock, so a code that
 * expires while the page is open drops out.
 */
export function CodeTile({ codes, builtAt }: { codes: Pick<RedeemCode, "code" | "expiresAt" | "addedAt">[]; builtAt: number }) {
  const clock = useNow(60_000);
  const code = newestLiveCode(codes, clock ? clock.getTime() : builtAt);
  const { copied, copy } = useCopy(code?.code ?? "");
  if (!code) return null;
  return (
    <section className="hf-sec hf-code-sec" aria-label="Redeem code">
      <button type="button" className="hf-code hf-press nf-focus" onClick={copy} aria-label={`Copy code ${code.code}`}>
        <span className="hf-code-text">
          <span>Redeem code, still working</span>
          <b>{code.code}</b>
        </span>
        <span className="hf-code-btn" aria-hidden="true">
          {copied ? "Copied" : "Copy"}
        </span>
      </button>
      <span className="sr-only" role="status">
        {copied ? `Copied ${code.code}` : ""}
      </span>
    </section>
  );
}
