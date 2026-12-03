import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { description, guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/whimpering-wastes",
  title: "Whimpering Wastes guide: cycle, tokens, teams",
  description,
});

/* The guide template (components/guide/GuidePage.tsx) with the mode's
   content from ./guide.ts, whose cycle comes from data/teams.json. No tick:
   the mode isn't a quest-log event. */
export default function WhimperingWastesPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Whimpering Wastes", path: "/whimpering-wastes" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
