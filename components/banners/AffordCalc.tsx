"use client";

import { useSyncExternalStore } from "react";
import useQuestTicks from "@/components/useQuestTicks";
import useRecurring from "@/components/useRecurring";
import useServerRegion from "@/components/useServerRegion";
import type { HeroPhase } from "@/lib/hero";
import {
  affordOutcome,
  affordTargets,
  parseAffordPlan,
  projectedIncome,
  PULL_PLAN_KEY,
  serializeAffordPlan,
  type AffordPlan,
} from "@/lib/pull-projection";
import type { QuestEvent } from "@/lib/quests";
import type { EndgameCycles } from "@/lib/recurring";

/* The calculator's numbers live in localStorage. Read as an external store
   (the static HTML shows an empty calculator); if storage is off, they
   still hold for this page load. */
const listeners = new Set<() => void>();
let memory: string | null | undefined;

function readAfford(): string | null {
  if (memory === undefined) {
    try {
      memory = window.localStorage.getItem(PULL_PLAN_KEY);
    } catch {
      memory = null;
    }
  }
  return memory;
}

function writeAfford(a: AffordPlan): void {
  memory = serializeAffordPlan(a);
  try {
    window.localStorage.setItem(PULL_PLAN_KEY, memory);
  } catch {
    // storage unavailable: the numbers last until the page reloads
  }
  listeners.forEach((l) => l());
}

function subscribeAfford(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== PULL_PLAN_KEY) return;
    memory = e.newValue;
    onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const none = () => null;

type Field = "astrite" | "radiant" | "forging" | "resonatorPity";
const FIELDS: { key: Field; label: string; hint: string; max: number }[] = [
  { key: "astrite", label: "Astrite", hint: "160 a pull", max: 999_999 },
  { key: "radiant", label: "Radiant Tides", hint: "Character pulls", max: 9_999 },
  { key: "forging", label: "Forging Tides", hint: "Weapon pulls", max: 9_999 },
  { key: "resonatorPity", label: "Pity", hint: "Pulls since your last 5★", max: 79 },
];

function Switch({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="bn-switch bn-focus" onClick={onToggle}>
      <span>{label}</span>
      <span className="bn-switch-track" aria-hidden="true">
        <span className="bn-knob" />
      </span>
    </button>
  );
}

/** Can you afford it: guaranteed worst case under Kuro's published rules,
 *  target-date Astrite projection, plus 50/50 win and 1.8% consolidated-rate reference. */
export default function AffordCalc({
  phases,
  next,
  cycles,
  quests,
  version,
  now,
}: {
  phases: HeroPhase[];
  next: { version: string; launchAt: string } | null;
  cycles: EndgameCycles;
  quests: QuestEvent[];
  version: string;
  now: number;
}) {
  const a = parseAffordPlan(useSyncExternalStore(subscribeAfford, readAfford, none));
  const { ticks } = useQuestTicks(version);
  const { state: recurring } = useRecurring();
  const { option: serverOpt } = useServerRegion();

  const targets = affordTargets(phases, next, now);
  const activeTarget = targets.find((t) => t.id === a.targetId) ?? targets[0];
  const isFuture = activeTarget.id !== "now";

  const income = projectedIncome({
    plan: a,
    target: activeTarget,
    quests,
    questTicks: ticks,
    recurring,
    cycles,
    offsetHours: serverOpt.offsetHours,
    now,
  });

  // Event Astrite available if switched on for this horizon (for the switch label).
  const eventPool = projectedIncome({
    plan: { ...a, addEvents: true, addRecurring: false, lunite: false },
    target: activeTarget,
    quests,
    questTicks: ticks,
    recurring,
    cycles,
    offsetHours: serverOpt.offsetHours,
    now,
  }).events;

  const isProjected = isFuture && income.total > 0;
  const answer = affordOutcome(a, income.total, isProjected);

  const update = (fn: (cur: AffordPlan) => AffordPlan) => {
    const cur = parseAffordPlan(readAfford());
    writeAfford(fn(cur));
  };

  return (
    <section id="afford" className="bn-sec" aria-labelledby="bn-calc">
      <h2 id="bn-calc">Can you afford it?</h2>
      <p className="bn-sec-sub">Enter what you have. The main result assumes worst-case pity, so “Covered” means guaranteed.</p>

      {targets.length > 1 && (
        <div className="bn-targets" role="group" aria-label="Target date">
          {targets.map((t) => (
            <button
              key={t.id}
              type="button"
              className="bn-target-pill bn-focus"
              aria-pressed={activeTarget.id === t.id}
              onClick={() => update((c) => ({ ...c, targetId: t.id }))}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      <div className="bn-fields">
        {FIELDS.map((f) => (
          <label key={f.key} className="bn-field">
            <span className="bn-field-label">{f.label}</span>
            <input
              id={`bn-field-${f.key}`}
              name={f.key}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="0"
              value={a.input[f.key] ? String(a.input[f.key]) : ""}
              onChange={(e) => {
                const digits = e.target.value.replace(/[^0-9]/g, "");
                update((c) => ({
                  ...c,
                  input: { ...c.input, [f.key]: digits === "" ? 0 : Math.min(f.max, parseInt(digits, 10)) },
                }));
              }}
            />
            <span className="bn-field-hint">{f.hint}</span>
          </label>
        ))}
      </div>

      <div className="bn-seg" role="group" aria-label="Copies you want">
        {[1, 2, 3].map((n) => (
          <button
            key={n}
            type="button"
            className="bn-focus"
            aria-pressed={a.input.copies === n}
            onClick={() => update((c) => ({ ...c, input: { ...c.input, copies: n } }))}
          >
            {n === 1 ? "1 copy" : `${n} copies`}
          </button>
        ))}
      </div>

      <div className="bn-switches">
        <Switch
          on={a.input.guaranteed}
          label="My next 5★ is guaranteed (I lost my last 50/50)"
          onToggle={() => update((c) => ({ ...c, input: { ...c.input, guaranteed: !c.input.guaranteed } }))}
        />
        <Switch
          on={a.input.weaponCopies > 0}
          label="Plus the signature weapon"
          onToggle={() =>
            update((c) => ({ ...c, input: { ...c.input, weaponCopies: c.input.weaponCopies > 0 ? 0 : 1 } }))
          }
        />
        {eventPool > 0 && (
          <Switch
            on={a.addEvents}
            label={`Add the ${eventPool.toLocaleString("en-US")} Astrite still to claim from events`}
            onToggle={() => update((c) => ({ ...c, addEvents: !c.addEvents }))}
          />
        )}
        {isFuture && (
          <>
            <Switch
              on={a.addRecurring}
              label="Add daily Guidebook (60/day), Weekly Activity (160/week) and endgame resets"
              onToggle={() => update((c) => ({ ...c, addRecurring: !c.addRecurring }))}
            />
            <Switch
              on={a.lunite}
              label="Lunite Subscription (+90/day, excludes 300 upfront)"
              onToggle={() => update((c) => ({ ...c, lunite: !c.lunite }))}
            />
          </>
        )}
      </div>

      {isFuture && income.total > 0 && (
        <p className="bn-proj-note">
          +{income.total.toLocaleString("en-US")} estimated Astrite before {activeTarget.shortDate}: {income.parts.join(", ")}.
        </p>
      )}

      <div className="bn-answer" aria-live="polite">
        <b>{answer.title}</b>
        {answer.sub && <span className="bn-answer-sub">{answer.sub}</span>}
        <span className="bn-answer-note">{answer.note}</span>
        <div className="bn-answer-extra">
          {answer.luckyLine && <span>{answer.luckyLine}</span>}
          <span>{answer.averageLine}</span>
        </div>
      </div>
    </section>
  );
}
