"use client";

import type { TrailEntry } from "@/lib/trail";
import Icon from "./DockIcons";

/** "← Endstate Matrix": walks back one step and restores where you were.
 *  Before JavaScript runs it's a plain link to the page it names (Home). */
export default function BackPill({ back, onBack }: { back: TrailEntry; onBack(): void }) {
  return (
    <a
      href={back.href}
      className="sh-pill sh-back sh-focus"
      aria-label={`Back to ${back.label}`}
      data-no-wipe=""
      onClick={(e) => {
        e.preventDefault();
        onBack();
      }}
    >
      <span className="sh-disc">
        <Icon name="back" size={14} stroke={3.6} />
      </span>
      <span className="sh-back-label">{back.label}</span>
    </a>
  );
}
