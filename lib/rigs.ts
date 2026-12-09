import rigsData from "@/data/rigs.json";
import type { LiveRig } from "./live-art";

/**
 * Animated art manifest (data/rigs.json, written by `npm run rigs`). Server-only lookup, like
 * renders.json: pages pass the small LiveRig DTO to the client, so the manifest stays out of
 * the bundle (ARCHITECTURE.md invariant 6).
 */
type Entry = {
  status: "live" | "still";
  reason?: string;
  anim?: string;
  json?: string;
  atlas?: string;
  pages?: string[];
  place?: number[];
  bleed?: number[];
};

const rigs = (rigsData as { rigs: Record<string, Entry> }).rigs;

const four = (v: number[] | undefined): v is [number, number, number, number] => Array.isArray(v) && v.length === 4;

/** The animated art for a character, or null when it keeps its still picture. */
export function liveFor(slug: string | null | undefined): LiveRig | null {
  const r = slug ? rigs[slug] : undefined;
  if (!r || r.status !== "live" || !r.json || !r.atlas || !r.pages?.length || !r.anim) return null;
  if (!four(r.place) || !four(r.bleed)) return null;
  return { json: r.json, atlas: r.atlas, pages: r.pages, anim: r.anim, place: r.place, bleed: r.bleed };
}
