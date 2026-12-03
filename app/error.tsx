"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import LostPage from "@/components/LostPage";
import "./lost.css";

/**
 * Backstop for unexpected client errors in any page. It sits inside the root
 * layout, so the nav and footer stay up and only the page body is replaced.
 * Next 16 passes `retry` (re-renders the segment), not the older `reset`.
 */
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      {/* React hoists this into <head>: a failed render is never indexed. */}
      <meta name="robots" content="noindex" />
      <LostPage title="This page hit a snag" sub="Something on it failed to load. Try again, or pick a page below." retry={retry} />
    </>
  );
}
