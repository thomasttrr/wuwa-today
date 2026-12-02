import Link from "next/link";
import type { CSSProperties } from "react";
import type { Face } from "@/lib/faces";

/** A character's face: the icon cropped to the face, the name on a black
 *  pill and an element stripe along the bottom. Opens their page; `current`
 *  marks the page's own Resonator. */
export default function FaceTile({ face, current }: { face: Face; current?: boolean }) {
  return (
    <Link
      href={face.href}
      prefetch={false}
      className="gd-face nf-focus"
      aria-label={face.name}
      aria-current={current ? "page" : undefined}
      style={{ "--fc": face.color } as CSSProperties}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize */}
      <img src={face.src} alt="" width={500} height={500} loading="lazy" decoding="async" draggable={false} />
      <span className="gd-face-name" aria-hidden="true">
        {face.name}
      </span>
    </Link>
  );
}
