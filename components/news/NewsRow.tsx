"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import useNow from "@/components/useNow";
import { agoLabel, clockLabel, newsLinkLabel, type NewsItem } from "@/lib/news";
import { isHttpsUrl, isSafeSitePath } from "@/lib/url";
import EvidenceTag from "./EvidenceTag";
import useRevealed from "./useRevealed";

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
 * One news item: the headline, its evidence tag and age (Home) or clock
 * time (/news). Tapping opens it in place (body, sources, links); a story
 * spoiler's body stays under a cover until it's tapped, and a reveal holds
 * everywhere the item shows. Home's rows keep their own open state; the
 * News page passes `open` and `onToggle`.
 */
export default function NewsRow({
  item,
  buildNow,
  version = "",
  open: openProp,
  onToggle,
  when = "ago",
  fresh = false,
}: {
  item: NewsItem;
  buildNow: number;
  version?: string;
  open?: boolean;
  onToggle?: () => void;
  when?: "ago" | "clock";
  /** You haven't seen it: the News page tags it New. */
  fresh?: boolean;
}) {
  const [openSelf, setOpenSelf] = useState(false);
  const open = openProp ?? openSelf;
  const toggle = onToggle ?? (() => setOpenSelf((o) => !o));
  const [shown, show] = useRevealed(item.id);
  const panel = useId();
  const clock = useNow(60_000);
  const covered = item.spoiler && !shown;
  const text = useRef<HTMLParagraphElement>(null);
  // The cover button goes away on reveal: focus moves to the text it hid
  // instead of dropping to the top of the page.
  const reveal = () => {
    flushSync(show);
    text.current?.focus();
  };
  const time = when === "clock" ? clockLabel(item) : agoLabel(item, clock?.getTime() ?? buildNow);

  const safeSources = item.sources.filter((s) => isHttpsUrl(s.url));
  const safeLink = item.link && isSafeSitePath(item.link) ? item.link : null;

  return (
    <div className="nf-item" id={item.id}>
      <button type="button" className="nf-row nf-focus" aria-expanded={open} aria-controls={panel} onClick={toggle}>
        <b className="nf-head">{item.headline}</b>
        <span className="nf-chev" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24">
            <path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="nf-meta">
          {fresh && <span className="nf-new">New</span>}
          <EvidenceTag tag={item.tag} />
          {item.spoiler && (
            <span className="nf-spoiler">
              <EyeOff size={15} />
              Spoiler
            </span>
          )}
          {item.correction && <span className="nf-updated">Updated</span>}
          {time && (
            <time className="nf-ago" dateTime={item.publishedAt}>
              {time}
            </time>
          )}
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
            {item.correction && (
              <p className="nf-fix">
                <b>Update:</b> {item.correction}
              </p>
            )}
            <span className="nf-foot">
              {safeSources.length > 0 && (
                <span>
                  {safeSources.length > 1 ? "Sources: " : "Source: "}
                  {safeSources.map((s, i) => (
                    <span key={s.url}>
                      {i > 0 && ", "}
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="nf-focus">
                        {s.name}
                      </a>
                    </span>
                  ))}
                </span>
              )}
              {safeLink && (
                <Link href={safeLink} className="nf-more nf-focus">
                  {newsLinkLabel(safeLink, version)}
                </Link>
              )}
              <Link href={`/news#${item.id}`} className="nf-more nf-focus">
                Link to this
              </Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
