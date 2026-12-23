"use client";

import { useState, type FormEvent } from "react";
import useNow from "@/components/useNow";
import useWaveplates from "@/components/useWaveplates";
import { formatLocalTime, relSpan } from "@/lib/dates";
import { MAX_WAVEPLATES, waveplateState } from "@/lib/waveplates";

/**
 * Live Waveplate cap timer on Home (+1 per 6 minutes up to 240).
 * Viewer-local cap clock time appears only after mount and carries "your time".
 */
export default function WaveplateBar() {
  const clock = useNow(30_000);
  const { saved, setWaveplates, spend, clear } = useWaveplates();
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);

  const nowMs = clock ? clock.getTime() : null;
  const snap = saved && nowMs !== null ? waveplateState(saved, nowMs) : null;

  const submitDraft = (e: FormEvent) => {
    e.preventDefault();
    const digits = draft.replace(/[^0-9]/g, "");
    const val = digits === "" ? 0 : Math.min(MAX_WAVEPLATES, parseInt(digits, 10));
    setWaveplates(val, Date.now());
    setDraft("");
    setEditing(false);
  };

  if (!saved || editing || !snap) {
    return (
      <section className="hf-sec wp" aria-labelledby="waveplates-heading">
        <div className="wp-card">
          <div className="wp-top">
            <h2 id="waveplates-heading" className="wp-title">
              Waveplates
            </h2>
            {editing && saved && (
              <button type="button" className="wp-text-btn nf-focus" onClick={() => setEditing(false)}>
                Cancel
              </button>
            )}
          </div>
          <p className="wp-hint">Enter your current Waveplates (0 to 240) to see when they cap (+1 every 6 minutes).</p>
          <form className="wp-form" onSubmit={submitDraft}>
            <input
              id="wp-current"
              name="waveplates"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              className="wp-input nf-focus"
              aria-label="Current Waveplates"
              placeholder={snap ? String(snap.current) : "0 to 240"}
              value={draft}
              onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))}
            />
            <button type="submit" className="wp-go nf-focus">
              Set
            </button>
            <button
              type="button"
              className="wp-quick nf-focus"
              onClick={() => {
                setWaveplates(0, Date.now());
                setDraft("");
                setEditing(false);
              }}
            >
              0 (just spent)
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="hf-sec wp" aria-labelledby="waveplates-heading">
      <div className="wp-card">
        <div className="wp-top">
          <h2 id="waveplates-heading" className="wp-title">
            Waveplates
          </h2>
          <span className="wp-actions-top">
            <button
              type="button"
              className="wp-text-btn nf-focus"
              onClick={() => {
                setDraft(String(snap.current));
                setEditing(true);
              }}
            >
              Edit
            </button>
            <button type="button" className="wp-text-btn nf-focus" onClick={clear}>
              Clear
            </button>
          </span>
        </div>

        <div className="wp-readout">
          <span className="wp-num">
            <b>{snap.current}</b> / {MAX_WAVEPLATES}
          </span>
          <span className="wp-sub">
            {snap.capped
              ? "Capped at 240"
              : `Full in ${relSpan(snap.msToCap)}, ${formatLocalTime(new Date(snap.capAtMs))} your time`}
          </span>
        </div>

        <span className="wp-bar" aria-hidden="true">
          <i style={{ width: `${snap.pct}%` }} />
        </span>

        <div className="wp-spend" role="group" aria-label="Spend Waveplates">
          <button type="button" className="wp-chip nf-focus" onClick={() => spend(30, Date.now())} title="Weekly boss (first 3 claims)" aria-label="Spend 30 Waveplates, weekly boss">
            -30
          </button>
          <button type="button" className="wp-chip nf-focus" onClick={() => spend(40, Date.now())} title="Forgery challenge" aria-label="Spend 40 Waveplates, Forgery challenge">
            -40
          </button>
          <button type="button" className="wp-chip nf-focus" onClick={() => spend(60, Date.now())} title="World boss or Tacet Field" aria-label="Spend 60 Waveplates, world boss or Tacet Field">
            -60
          </button>
          <button type="button" className="wp-chip nf-focus" onClick={() => setWaveplates(0, Date.now())} title="Reset to 0" aria-label="Reset Waveplates to 0">
            0
          </button>
        </div>
      </div>
    </section>
  );
}
