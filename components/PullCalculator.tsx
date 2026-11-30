"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_INPUT,
  MAX_COPIES,
  MAX_WEAPON_COPIES,
  normalizeInput,
  parsePulls,
  planPulls,
  PULLS_KEY,
  refineLabel,
  RULES,
  sequenceLabel,
  serializePulls,
  type PullInput,
  type Scenario,
} from "@/lib/pulls";

// Fixed locale: the server and every visitor format numbers the same way.
const fmt = new Intl.NumberFormat("en-US");
const n = (v: number) => fmt.format(v);
const pulls = (v: number) => `${n(v)} pull${v === 1 ? "" : "s"}`;

type NumKey = "astrite" | "radiant" | "forging" | "resonatorPity" | "weaponPity";

function NumberField({ id, label, hint, value, max, onChange }: { id: string; label: string; hint?: string; value: number; max?: number; onChange: (v: string) => void }) {
  return (
    <label className="pp-calc-field" htmlFor={id}>
      <span className="pp-calc-label">{label}</span>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        max={max}
        step={1}
        placeholder="0"
        value={value === 0 ? "" : String(value)}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <span className="pp-calc-hint">{hint}</span>}
    </label>
  );
}

/** The verdict as a sentence; `inline` lowercases it to follow other text. */
function VerdictLine({ s, inline = false }: { s: Scenario; inline?: boolean }) {
  const v = s.verdict;
  if (v.kind === "nothing") return <>Pick a Resonator copy or a weapon to plan for.</>;
  if (v.kind === "covered") {
    return <>{inline ? "covered" : "Covered"}{v.sparePulls > 0 ? <>, with {pulls(v.sparePulls)} to spare</> : <>, exactly</>}</>;
  }
  return <>{inline ? "short" : "Short"} by {pulls(v.pulls)} <span className="pp-calc-aside">({n(v.astrite)} Astrite)</span></>;
}

/**
 * On-device pull calculator: what you have vs what the copies you want can
 * cost at worst. The math is lib/pulls.ts; this only holds the form state.
 * Saved to localStorage (restored after hydration, so the static HTML never
 * reads storage).
 */
export default function PullCalculator() {
  const [input, setInput] = useState<PullInput>(DEFAULT_INPUT);

  useEffect(() => {
    // Post-hydration restore: the server render never reads localStorage.
    const restore = () => {
      try {
        setInput(parsePulls(window.localStorage.getItem(PULLS_KEY)));
      } catch {
        // storage unavailable: the calculator still works for this visit
      }
    };
    restore();
  }, []);

  // Saved only on a visitor's change, so the defaults never overwrite a saved plan.
  const update = (next: (prev: PullInput) => PullInput) =>
    setInput((prev) => {
      const v = next(prev);
      try {
        window.localStorage.setItem(PULLS_KEY, serializePulls(v));
      } catch {
        // storage unavailable: nothing to save to
      }
      return v;
    });

  const plan = useMemo(() => planPulls(input), [input]);
  const set = (patch: Partial<Record<keyof PullInput, unknown>>) => update((prev) => normalizeInput({ ...prev, ...patch }));
  const num = (k: NumKey) => (v: string) => set({ [k]: v === "" ? 0 : v });

  const { worst, lucky } = plan;
  const kind = worst.verdict.kind;
  const maxPity = RULES.resonator.hardPity - 1;
  const maxWeaponPity = RULES.weapon.hardPity - 1;

  return (
    <div className="pp-calc" data-verdict={kind}>
      <form className="pp-calc-form" onSubmit={(e) => e.preventDefault()} aria-label="Your Convene resources">
        <fieldset>
          <legend>What you have</legend>
          <div className="pp-calc-row">
            <NumberField id="pc-astrite" label="Astrite" value={input.astrite} onChange={num("astrite")} />
            <NumberField id="pc-radiant" label="Radiant Tides" value={input.radiant} onChange={num("radiant")} />
            <NumberField id="pc-forging" label="Forging Tides" value={input.forging} onChange={num("forging")} />
          </div>
        </fieldset>

        <fieldset>
          <legend>Featured Resonator</legend>
          <div className="pp-calc-row">
            <label className="pp-calc-field" htmlFor="pc-copies">
              <span className="pp-calc-label">Copies wanted</span>
              <select id="pc-copies" value={input.copies} onChange={(e) => set({ copies: e.target.value })}>
                <option value={0}>None</option>
                {Array.from({ length: MAX_COPIES }, (_, i) => i + 1).map((c) => (
                  <option key={c} value={c}>
                    {c} ({sequenceLabel(c)} from scratch)
                  </option>
                ))}
              </select>
            </label>
            <NumberField id="pc-pity" label="Pulls since last 5★" hint={`0–${maxPity}`} max={maxPity} value={input.resonatorPity} onChange={num("resonatorPity")} />
          </div>
          <label className="pp-calc-check" htmlFor="pc-guaranteed">
            <input id="pc-guaranteed" type="checkbox" checked={input.guaranteed} onChange={(e) => set({ guaranteed: e.target.checked })} />
            <span>I lost my last 50/50 — the next 5★ is the featured one</span>
          </label>
        </fieldset>

        <fieldset>
          <legend>Featured weapon</legend>
          <div className="pp-calc-row">
            <label className="pp-calc-field" htmlFor="pc-wcopies">
              <span className="pp-calc-label">Copies wanted</span>
              <select id="pc-wcopies" value={input.weaponCopies} onChange={(e) => set({ weaponCopies: e.target.value })}>
                <option value={0}>None</option>
                {Array.from({ length: MAX_WEAPON_COPIES }, (_, i) => i + 1).map((c) => (
                  <option key={c} value={c}>
                    {c} ({refineLabel(c)})
                  </option>
                ))}
              </select>
            </label>
            <NumberField id="pc-wpity" label="Pulls since last 5★" hint={`0–${maxWeaponPity}`} max={maxWeaponPity} value={input.weaponPity} onChange={num("weaponPity")} />
          </div>
        </fieldset>
      </form>

      <div className="pp-calc-out" aria-live="polite">
        <p className="pp-calc-kicker">{kind === "covered" ? "Guaranteed" : kind === "short" ? "Not guaranteed yet" : "Your plan"}</p>
        <p className="pp-calc-verdict">
          <VerdictLine s={worst} />
        </p>
        <dl className="pp-calc-facts">
          <div>
            <dt>You have</dt>
            <dd>{pulls(plan.pullsOwned)}</dd>
          </div>
          {kind !== "nothing" && (
            <>
              <div>
                <dt>Worst case</dt>
                <dd>
                  {worst.resonatorPulls > 0 && <span>Resonator {pulls(worst.resonatorPulls)}</span>}
                  {worst.weaponPulls > 0 && <span>Weapon {pulls(worst.weaponPulls)}</span>}
                </dd>
              </div>
              <div>
                <dt>Astrite after Tides</dt>
                <dd>{n(worst.astriteNeeded)}</dd>
              </div>
            </>
          )}
          {plan.luckyDiffers && (
            <div>
              <dt>Every 50/50 won</dt>
              <dd>
                <span>
                  At most {pulls(lucky.resonatorPulls + lucky.weaponPulls)}: <VerdictLine s={lucky} inline />
                </span>
              </dd>
            </div>
          )}
        </dl>
        <p className="pp-calc-note">
          Plans on the published ceilings: a 5★ within {RULES.resonator.hardPity} pulls, and a lost 50/50 costs one more.
          Most pulls land earlier, but Kuro doesn&apos;t publish where the rate rises, so this never counts on it.{" "}
          <Link href="/save-for-40#guarantee-cost">The rules</Link>
        </p>
        <p className="pp-calc-foot">
          <span>Saved on this device only.</span>
          <button type="button" className="pp-calc-reset" onClick={() => update(() => DEFAULT_INPUT)}>
            Reset
          </button>
        </p>
      </div>
    </div>
  );
}
