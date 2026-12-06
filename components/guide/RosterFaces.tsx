"use client";

import useRoster from "@/components/useRoster";
import type { Face } from "@/lib/faces";
import { joinNames } from "@/lib/ticker";
import FaceTile from "./FaceTile";

/** Client leaf for Echo Set cards: marks owned Resonators on their face tiles
 *  and summarizes who in your roster uses this set, while keeping the rest of
 *  GuideSections server-rendered. */
export default function RosterFaces({ slugs, faces }: { slugs: string[]; faces: Record<string, Face> }) {
  const [owned] = useRoster();
  const present = slugs.filter((s) => !!faces[s]);
  const matched = present.filter((s) => owned.has(s)).map((s) => faces[s].name);

  return (
    <>
      <div className="gd-set-for-row">
        <p className="gd-set-for">For</p>
        {matched.length > 0 && <span className="gd-tag">In your roster: {joinNames(matched)}</span>}
      </div>
      <div className="gd-faces">
        {present.map((slug) => (
          <FaceTile key={slug} face={faces[slug]} owned={owned.has(slug)} />
        ))}
      </div>
    </>
  );
}
