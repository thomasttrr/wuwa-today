import type { ReactNode } from "react";

/**
 * Was a staggered scroll reveal. The Tide chart keeps one orchestrated
 * motion moment (the contour draw-in, DESIGN.md), so sections now arrive
 * with the page and nothing fades in on scroll. This stays as a plain
 * wrapper so its className and the call sites keep working.
 */
export default function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  /** Ignored: kept so existing call sites type-check. */
  delay?: number;
  className?: string;
}) {
  return <div className={`reveal${className ? ` ${className}` : ""}`}>{children}</div>;
}
