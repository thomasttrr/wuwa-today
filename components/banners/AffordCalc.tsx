"use client";

import { useSyncExternalStore } from "react";
import { AFFORD_KEY, affordText, eventAstrite, parseAfford, serializeAfford, type Afford } from "@/lib/banners-page";
import { parseTicks, questKey, type QuestEvent } from "@/lib/quests";

/* The calculator's numbers live in localStorage. Read as an external store
   (the static HTML shows an empty calculator); if storage is off, they
   still hold for this page load. */
const listeners = new Set<() => void>();
let memory: string | null | undefined;

function readAfford(): string | null {
  if (memory === undefined) {
    try {
      memory = window.localStorage.getItem(AFFORD_KEY);
    } catch {
      memory = null;
    }
  }
  return memory;
}

function writeAfford(a: Afford): void {
  memory = serializeAfford(a);
  try {
    window.localStorage.setItem(AFFORD_KEY, memory);
  } catch {
    // storage unavailable: the numbers last until the page reloads
  }
  listeners.forEach((l) => l());
}

function subscribeAfford(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== AFFORD_KEY) return;
    memory = e.newValue;
    onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const subscribeStorage = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};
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

/** Can you afford it: the worst case under the published rules, so
 *  "covered" means certain. */
export default function AffordCalc({ quests, version, now }: { quests: QuestEvent[]; version: string; now: number }) {
  const a = parseAfford(useSyncExternalStore(subscribeAfford, readAfford, none));
  const ticksRaw = useSyncExternalStore(
    subscribeStorage,
    () => {
      try {
        return window.localStorage.getItem(questKey(version));
      } catch {
        return null;
      }
    },
    none,
  );
  const events = eventAstrite(quests, parseTicks(ticksRaw), now);
  const answer = affordText(a, events);
  // Each change starts from the latest saved value, not this render's, so
  // two taps before a re-render both land.
  const set = (change: (cur: Afford["input"]) => Partial<Afford["input"]>, flipEvents = false) => {
    const cur = parseAfford(readAfford());
    writeAfford({ input: { ...cur.input, ...change(cur.input) }, addEvents: flipEvents ? !cur.addEvents : cur.addEvents });
  };

  return (
    <section id="afford" className="bn-sec" aria-labelledby="bn-calc">
      <h2 id="bn-calc">Can you afford it?</h2>
      <p className="bn-sec-sub">Enter what you have. The answer is the worst case, so covered means certain.</p>
      <div className="bn-fields">
        {FIELDS.map((f) => (
          <label key={f.key} className="bn-field">
            <span className="bn-field-label">{f.label}</span>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="0"
              value={a.input[f.key] ? String(a.input[f.key]) : ""}
              onChange={(e) => {
                const digits = e.target.value.replace(/[^0-9]/g, "");
                set(() => ({ [f.key]: digits === "" ? 0 : Math.min(f.max, parseInt(digits, 10)) }));
              }}
            />
            <span className="bn-field-hint">{f.hint}</span>
          </label>
        ))}
      </div>
      <div className="bn-seg" role="group" aria-label="Copies you want">
        {[1, 2, 3].map((n) => (
          <button key={n} type="button" className="bn-focus" aria-pressed={a.input.copies === n} onClick={() => set(() => ({ copies: n }))}>
            {n === 1 ? "1 copy" : `${n} copies`}
          </button>
        ))}
      </div>
      <div className="bn-switches">
        <Switch on={a.input.guaranteed} label="My next 5★ is guaranteed, I lost my last 50/50" onToggle={() => set((c) => ({ guaranteed: !c.guaranteed }))} />
        <Switch on={a.input.weaponCopies > 0} label="Plus the signature weapon" onToggle={() => set((c) => ({ weaponCopies: c.weaponCopies > 0 ? 0 : 1 }))} />
        {events > 0 && (
          <Switch
            on={a.addEvents}
            label={`Add the ${events.toLocaleString("en-US")} Astrite still to claim from events`}
            onToggle={() => set(() => ({}), true)}
          />
        )}
      </div>
      <div className="bn-answer" aria-live="polite">
        <b>{answer.title}</b>
        {answer.sub && <span className="bn-answer-sub">{answer.sub}</span>}
        <span className="bn-answer-note">{answer.note}</span>
      </div>
    </section>
  );
}
