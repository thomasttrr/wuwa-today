import rigsData from "@/data/rigs.json";
import softData from "@/data/soft-motion.json";
import type { SoftSpec } from "@/components/art/soft-motion";
import type { LiveFigure, LiveRig } from "./live-art";

/**
 * Animated art manifest (data/rigs.json, written by `npm run rigs`). Server-only lookup, like
 * renders.json: pages pass the small LiveRig DTO to the client, so the manifest stays out of
 * the bundle (ARCHITECTURE.md invariant 6).
 */
type Figure = { anim?: string; json?: string; atlas?: string; pages?: string[]; place?: number[] };
type Entry = { status: "live" | "still"; reason?: string; bleed?: number[]; figures?: Figure[] };

const rigs = (rigsData as unknown as { rigs: Record<string, Entry> }).rigs;

/**
 * The chest area's soft secondary motion, by rig file (data/soft-motion.json, written by
 * scripts/rigs/soft-motion.mjs). Keyed by the figure's content-named JSON, so a changed rig has no
 * entry until the script places it again, and plays as it did.
 */
const soft = (softData as unknown as { figures: Record<string, SoftSpec & { slug: string }> }).figures;

const four = (v: number[] | undefined): v is [number, number, number, number] => Array.isArray(v) && v.length === 4;

function figure(f: Figure): LiveFigure | null {
  if (!f.json || !f.atlas || !f.pages?.length || !f.anim || !four(f.place)) return null;
  const s = soft[f.json];
  const out: LiveFigure = { json: f.json, atlas: f.atlas, pages: f.pages, anim: f.anim, place: f.place };
  if (s) out.soft = { anchor: s.anchor, bones: s.bones, centers: s.centers, radius: s.radius, ...(s.hold ? { hold: s.hold } : {}) };
  return out;
}

/** The animated art for a character, or null when it keeps its still picture. */
export function liveFor(slug: string | null | undefined): LiveRig | null {
  const r = slug ? rigs[slug] : undefined;
  if (!r || r.status !== "live" || !r.figures?.length || !four(r.bleed)) return null;
  const figures = r.figures.map(figure);
  if (figures.some((f) => !f)) return null;
  return { figures: figures as LiveFigure[], bleed: r.bleed };
}
