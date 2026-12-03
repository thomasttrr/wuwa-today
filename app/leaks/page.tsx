import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/leaks",
  title: "Wuthering Waves 4.0 leaks and rumors",
  description: "Everything leaked or rumored about Wuthering Waves 4.0 and beyond: Anna, Lucielle, the New Federation and the 4.x cast, each claim tagged by evidence.",
});

/* The guide template (components/guide/GuidePage.tsx) with the content from
   ./guide.ts: the timeline, the claims with their evidence tags, the cast's
   cards and the sources. */
export default function LeaksGuide() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Leaks", path: "/leaks" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
