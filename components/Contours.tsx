import type { CSSProperties } from "react";
import { contours, type ContourOptions } from "@/lib/contours";

/**
 * Contours — a Resonator's isobaths (lib/contours.ts), stroked in their
 * element colour (--c on an ancestor). Built at build time; the lines draw
 * in once on load, inside out (app/tide.css, off under reduced motion).
 * Purely decorative: aria-hidden.
 */
export default function Contours({ seed, className, ...opts }: { seed: string; className?: string } & ContourOptions) {
  const lines = contours(seed, opts);
  return (
    <svg className={className ? `ct ${className}` : "ct"} viewBox={`0 0 ${opts.size ?? 1000} ${opts.size ?? 1000}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {lines.map((l, i) => (
        <path key={i} d={l.d} pathLength={1} className={l.index ? "ct-i" : undefined} style={{ "--i": i } as CSSProperties} />
      ))}
    </svg>
  );
}
