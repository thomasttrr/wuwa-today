"use client";

import { useCallback, useSyncExternalStore } from "react";
import { createRevealStore } from "@/lib/reveal-store";

const store = createRevealStore();

/** Whether this item's spoiler is revealed, shared by every row that shows
    it (Home and /news), and the function that reveals it. */
export default function useRevealed(id: string): [boolean, () => void] {
  const shown = useSyncExternalStore(
    store.subscribe,
    () => store.has(id),
    () => false,
  );
  const reveal = useCallback(() => store.add(id), [id]);
  return [shown, reveal];
}
