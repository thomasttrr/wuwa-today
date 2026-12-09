import rigsData from "@/data/rigs.json";
import type { LiveFigure, LiveRig } from "./live-art";

/**
 * Animated art manifest (data/rigs.json, written by `npm run rigs`). Server-only lookup, like
 * renders.json: pages pass the small LiveRig DTO to the client, so the manifest stays out of
 * the bundle (ARCHITECTURE.md invariant 6).
 */
type Figure = { anim?: string; json?: string; atlas?: string; pages?: string[]; place?: number[] };
type Entry = { status: "live" | "still"; reason?: string; bleed?: number[]; figures?: Figure[] };

const rigs = (rigsData as unknown as { rigs: Record<string, Entry> }).rigs;

const four = (v: number[] | undefined): v is [number, number, number, number] => Array.isArray(v) && v.length === 4;

function figure(f: Figure): LiveFigure | null {
  if (!f.json || !f.atlas || !f.pages?.length || !f.anim || !four(f.place)) return null;
  return { json: f.json, atlas: f.atlas, pages: f.pages, anim: f.anim, place: f.place };
}

/** The animated art for a character, or null when it keeps its still picture. */
export function liveFor(slug: string | null | undefined): LiveRig | null {
  const r = slug ? rigs[slug] : undefined;
  if (!r || r.status !== "live" || !r.figures?.length || !four(r.bleed)) return null;
  const figures = r.figures.map(figure);
  if (figures.some((f) => !f)) return null;
  return { figures: figures as LiveFigure[], bleed: r.bleed };
}
