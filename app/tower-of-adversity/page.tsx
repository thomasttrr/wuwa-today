import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { description, guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/tower-of-adversity",
  title: "Tower of Adversity guide: cycle, effects, teams",
  description,
});

/* The guide template (components/guide/GuidePage.tsx) with the mode's
   content from ./guide.ts, whose cycle comes from data/teams.json. No tick:
   the mode isn't a quest-log event. */
export default function TowerOfAdversityPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Tower of Adversity", path: "/tower-of-adversity" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
