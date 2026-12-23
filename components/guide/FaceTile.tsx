import Link from "next/link";
import type { CSSProperties } from "react";
import { faceSrcSet } from "@/lib/characters-page";
import type { Face } from "@/lib/faces";

/** A character's face: the icon cropped to the face, the name on a black
 *  pill and an element stripe along the bottom. Opens their page; `current`
 *  marks the page's own Resonator; `owned` shows the roster tick. */
export default function FaceTile({ face, current, owned }: { face: Face; current?: boolean; owned?: boolean }) {
  return (
    <Link
      href={face.href}
      prefetch={false}
      className="gd-face nf-focus"
      aria-label={owned ? `${face.name}, in your roster` : face.name}
      aria-current={current ? "page" : undefined}
      style={{ "--fc": face.color } as CSSProperties}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize */}
      <img src={face.src} srcSet={faceSrcSet(face.src)} sizes="(min-width: 640px) 220px, 55vw" alt="" width={500} height={500} loading="lazy" decoding="async" draggable={false} />
      {owned && (
        <span className="gd-face-tick" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="14" height="14">
            <path d="M5 12.5l4.5 4.5L19.5 7" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      )}
      <span className="gd-face-name" aria-hidden="true">
        {face.name}
      </span>
    </Link>
  );
}
