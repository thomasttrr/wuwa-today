import type { Metadata } from "next";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = {
  title: "Lahai-Roi Blocks Turnabout guide — scores, tips & rewards (3.8)",
  description:
    "How Lahai-Roi Blocks: Turnabout works in Wuthering Waves 3.8: score targets, the rotate feature, clearing Hard mode, and the 400 Astrite rewards.",
  alternates: { canonical: "/lahai-roi-blocks" },
};

/* The guide template (components/guide/GuidePage.tsx) with the event's
   content from ./guide.ts. */
export default function LahaiRoiBlocksPage() {
  return <GuidePage {...guideProps(guide)} />;
}
