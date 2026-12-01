"use client";

import { useEffect, useState } from "react";
import { countNew, NEWS_SEEN_KEY, parseSeen } from "@/lib/news";

/** "3 new" beside Home's News heading: items newer than your last visit to
    the News page. Nothing in the static HTML, before a first visit, or at
    zero. */
export default function NewPill({ publishedAt }: { publishedAt: string[] }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const load = () => {
      try {
        setN(countNew(publishedAt, parseSeen(window.localStorage.getItem(NEWS_SEEN_KEY))));
      } catch {
        // storage unavailable: no pill
      }
    };
    load();
  }, [publishedAt]);
  return n > 0 ? <span className="hf-new">{n} new</span> : null;
}
