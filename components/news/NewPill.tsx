"use client";

import { useEffect, useState } from "react";
import { countNew, NEWS_SEEN_KEY, parseSeen, type NewsItem } from "@/lib/news";

/** "3 new" beside Home's News heading: items you haven't seen on the News
    page. Nothing in the static HTML, before a first visit, or at zero. */
export default function NewPill({ items }: { items: Pick<NewsItem, "id" | "publishedAt">[] }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const load = () => {
      try {
        setN(countNew(items, parseSeen(window.localStorage.getItem(NEWS_SEEN_KEY))));
      } catch {
        // storage unavailable: no pill
      }
    };
    load();
  }, [items]);
  return n > 0 ? <span className="hf-new">{n} new</span> : null;
}
