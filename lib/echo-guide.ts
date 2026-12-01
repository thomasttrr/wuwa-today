import { ECHO_SETS } from "@/lib/echo-sets";

/**
 * Echo sets covered by the /echo-sets guide, by in-game name → anchor id.
 * Derived from lib/echo-sets.ts, the list the guide renders, so a set added
 * there is linked from character pages without a second edit.
 */
export const ECHO_GUIDE_ANCHORS: Record<string, string> = Object.fromEntries(ECHO_SETS.map((s) => [s.name, s.id]));

export function echoGuideHref(setName: string): string | null {
  const id = ECHO_GUIDE_ANCHORS[setName];
  return id ? `/echo-sets#set-${id}` : null;
}
