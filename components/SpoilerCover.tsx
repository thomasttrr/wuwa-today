"use client";

import { useRef, useState } from "react";

/* A spoiler image under a solid cover: grey-15 with a paper pill, never a
   blur. A tap (or Enter or Space on the cover) fades the cover out and
   hands focus to the image's frame. Styles: .gd-spoiler in
   app/guide-select.css. */
export default function SpoilerCover({ label, children }: { label: string; children: React.ReactNode }) {
  const [on, setOn] = useState(false);
  const frame = useRef<HTMLDivElement>(null);

  const reveal = () => {
    setOn(true);
    frame.current?.focus();
  };

  return (
    <div ref={frame} className="gd-spoiler" data-on={on} tabIndex={-1}>
      <div aria-hidden={on ? undefined : true}>{children}</div>
      <button type="button" className="gd-spoiler-cover" onClick={reveal} aria-label={`Reveal spoiler image: ${label}`}>
        <span className="gd-spoiler-pill">Spoiler, tap to show</span>
      </button>
    </div>
  );
}
