"use client";

import Link from "next/link";
import { lostLinks } from "@/lib/nav";
import { openSiteSearch } from "@/components/shell/site-search";

/** The 404 and error pages: a guide header, then a row per way out. */
export default function LostPage({ title, sub, retry }: { title: string; sub: string; retry?: () => void }) {
  return (
    <article className="lost">
      <header className="lost-head">
        <h1>{title}</h1>
        <p className="lost-sub">{sub}</p>
      </header>
      <div className="lost-body">
        <div className="lost-rows">
          {retry && (
            <button type="button" className="lost-row nf-focus" onClick={() => retry()}>
              <b>Try again</b>
              <p>Load this page again</p>
            </button>
          )}
          {lostLinks().map((l) => (
            <Link key={l.href} href={l.href} prefetch={false} className="lost-row nf-focus">
              <b>{l.label}</b>
              <p>{l.hint}</p>
            </Link>
          ))}
          <button type="button" className="lost-row nf-focus" onClick={(e) => openSiteSearch(e.currentTarget)}>
            <b>Search</b>
            <p>Every page and Resonator</p>
          </button>
        </div>
      </div>
    </article>
  );
}
