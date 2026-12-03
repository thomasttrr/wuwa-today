import type { ReactNode } from "react";

/** Character-hub styles live in the pages' own sheets (roster-select.css, resonator-select.css). */
export default function CharactersLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
