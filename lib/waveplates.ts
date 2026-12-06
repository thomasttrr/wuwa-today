export const WAVEPLATES_KEY = "wuwa-today:waveplates";
export const MAX_WAVEPLATES = 240;
/** 1 Waveplate every 6 minutes (0 to 240 takes 24 hours). */
export const REGEN_MS = 6 * 60_000;

export interface WaveplateSave {
  base: number;
  savedAt: number;
}

export interface WaveplateSnapshot {
  current: number;
  pct: number;
  msToCap: number;
  capAtMs: number;
  capped: boolean;
}

export function clampWaveplates(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(MAX_WAVEPLATES, Math.floor(n)));
}

export function parseWaveplates(raw: string | null): WaveplateSave | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    if (!v || typeof v !== "object") return null;
    if (typeof v.base !== "number" || !Number.isFinite(v.base)) return null;
    if (typeof v.savedAt !== "number" || !Number.isFinite(v.savedAt)) return null;
    return { base: clampWaveplates(v.base), savedAt: Math.floor(v.savedAt) };
  } catch {
    return null;
  }
}

export function serializeWaveplates(save: WaveplateSave): string {
  return JSON.stringify({ base: clampWaveplates(save.base), savedAt: Math.floor(save.savedAt) });
}

export function waveplateState(saved: WaveplateSave, nowMs: number): WaveplateSnapshot {
  const elapsed = Math.max(0, nowMs - saved.savedAt);
  const gained = Math.floor(elapsed / REGEN_MS);
  const current = Math.min(MAX_WAVEPLATES, saved.base + gained);
  const capped = current >= MAX_WAVEPLATES;
  const msToCap = capped ? 0 : Math.max(0, (MAX_WAVEPLATES - saved.base) * REGEN_MS - elapsed);
  const capAtMs = nowMs + msToCap;
  const pct = Math.min(100, Math.round((100 * current) / MAX_WAVEPLATES));
  return { current, pct, msToCap, capAtMs, capped };
}

/**
 * Subtract spent Waveplates from the live value at `nowMs`.
 * Preserves fractional 6-minute regen progress when the player wasn't capped.
 */
export function spendWaveplates(saved: WaveplateSave, amount: number, nowMs: number): WaveplateSave {
  const snap = waveplateState(saved, nowMs);
  const nextBase = Math.max(0, snap.current - Math.max(0, Math.floor(amount)));
  if (snap.capped) return { base: nextBase, savedAt: Math.floor(nowMs) };
  const remainder = Math.max(0, nowMs - saved.savedAt) % REGEN_MS;
  return { base: nextBase, savedAt: Math.floor(nowMs - remainder) };
}
