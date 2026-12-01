"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import useNow from "@/components/useNow";
import { agoLabel, newsLinkLabel, type NewsItem } from "@/lib/news";
import EvidenceTag from "./EvidenceTag";

function EyeOff({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
      <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
      <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
      <path d="m2 2 20 20" />
    </svg>
  );
}

/**
 * One news item: the headline, its evidence tag and age. Tapping opens it
 * in place (body, sources, link); a story spoiler's body stays under a
 * cover until it's tapped. Lives inside a `.nf-list` box.
 */
export default function NewsRow({ item, buildNow, version = "" }: { item: NewsItem; buildNow: number; version?: string }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const panel = useId();
  const clock = useNow(60_000);
  const covered = item.spoiler && !shown;
  const text = useRef<HTMLParagraphElement>(null);
  // The cover button goes away on reveal: focus moves to the text it hid
  // instead of dropping to the top of the page.
  const reveal = () => {
    flushSync(() => setShown(true));
    text.current?.focus();
  };

  return (
    <div className="nf-item">
      <button type="button" className="nf-row nf-focus" aria-expanded={open} aria-controls={panel} onClick={() => setOpen((o) => !o)}>
        <b className="nf-head">{item.headline}</b>
        <span className="nf-chev" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24">
            <path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="nf-meta">
          <EvidenceTag tag={item.tag} />
          {item.spoiler && (
            <span className="nf-spoiler">
              <EyeOff size={15} />
              Spoiler
            </span>
          )}
          <time className="nf-ago" dateTime={item.publishedAt}>
            {agoLabel(item, clock?.getTime() ?? buildNow)}
          </time>
        </span>
      </button>
      <div id={panel} className="nf-wrap" data-open={open}>
        <div className="nf-in">
          <div className="nf-body">
            <div className={item.spoiler ? "nf-text nf-text-spoiler" : "nf-text"}>
              <p ref={text} tabIndex={item.spoiler ? -1 : undefined} className={item.spoiler ? "nf-focus" : undefined} aria-hidden={covered || undefined}>
                {item.body}
              </p>
              {covered && (
                <button type="button" className="nf-cover nf-focus" aria-label="Reveal the story spoiler" onClick={reveal}>
                  <EyeOff size={22} />
                  <b>Story spoiler</b>
                  <span>Tap to reveal</span>
                </button>
              )}
            </div>
            {item.correction && <p className="nf-fix">{item.correction}</p>}
            <span className="nf-foot">
              {item.sources.length > 0 && (
                <span>
                  {item.sources.length > 1 ? "Sources: " : "Source: "}
                  {item.sources.map((s, i) => (
                    <span key={s.url}>
                      {i > 0 && ", "}
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="nf-focus">
                        {s.name}
                      </a>
                    </span>
                  ))}
                </span>
              )}
              {item.link && (
                <Link href={item.link} className="nf-more nf-focus">
                  {newsLinkLabel(item.link, version)}
                </Link>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
