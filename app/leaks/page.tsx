import type { Metadata } from "next";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = {
  title: "4.0 and later leaks and rumors: Anna, Lucielle, the New Federation and the wider 4.x cast",
  description:
    "Everything leaked or rumored about Wuthering Waves 4.0 and beyond: Anna, Lucielle, the New Federation and the wider 4.x roster, every claim tagged by how solid its evidence is.",
  alternates: { canonical: "/leaks" },
};

/* The guide template (components/guide/GuidePage.tsx) with the content from
   ./guide.ts: the timeline, the claims with their evidence tags, the cast's
   cards and the sources. */
export default function LeaksGuide() {
  return <GuidePage {...guideProps(guide)} />;
}
