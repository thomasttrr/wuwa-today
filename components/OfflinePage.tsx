"use client";

import { useEffect, useState } from "react";
import { PAGES_CACHE, savedPageList } from "@/lib/offline";

/**
 * What a page you never opened shows with no signal (public/sw.js serves
 * /offline in its place): Try again, then the pages saved on this phone.
 * The 404's look (app/lost.css). Plain links: a client-side page change
 * would ask the network first.
 */
export default function OfflinePage({ version }: { version: string }) {
  const [saved, setSaved] = useState<{ href: string; label: string }[] | null>(null);
  useEffect(() => {
    (async () => {
      try {
        const keys = await (await caches.open(PAGES_CACHE)).keys();
        setSaved(savedPageList(keys.map((k) => k.url), version));
      } catch {
        setSaved([]);
      }
    })();
  }, [version]);

  return (
    <article className="lost">
      <header className="lost-head">
        <h1>You’re offline</h1>
        <p className="lost-sub">This page isn’t saved on this device yet. Pages you’ve opened before still work.</p>
      </header>
      <div className="lost-body">
        <div className="lost-rows">
          <button type="button" className="lost-row nf-focus" onClick={() => window.location.reload()}>
            <b>Try again</b>
            <span className="lost-hint">Load this page again</span>
          </button>
          {saved?.map((p) => (
            <a key={p.href} href={p.href} className="lost-row nf-focus">
              <b>{p.label}</b>
              <span className="lost-hint">Saved on this device</span>
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}
