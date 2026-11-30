"use client";

import { ViewTransition, type CSSProperties } from "react";
import { markMorphArrival } from "../CharMorph";
import type { FullRender } from "@/lib/renders";

/**
 * The cover's figure. Pairs with the character page's hero render: following
 * a link to the lead's page glides the art into place (only the pair moves).
 * The image is never faded in: it is the page's LCP.
 */
export default function CoverFig({ slug, render, alt, sizes }: { slug: string | null; render: FullRender; alt: string; sizes: string }) {
  return (
    <ViewTransition name={`fig-${slug ?? "none"}`} share={slug ? "vt-fig" : "none"} default="none" onShare={() => markMorphArrival("fig")}>
      {/* eslint-disable-next-line @next/next/no-img-element -- LCP figure with its own srcset (static export, unoptimized). */}
      <img
        className="hc-fig"
        src={render.src}
        srcSet={render.srcSet}
        sizes={sizes}
        width={render.w}
        height={render.h}
        alt={alt}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        style={{ "--fx": render.fx.toFixed(3) } as CSSProperties}
      />
    </ViewTransition>
  );
}
