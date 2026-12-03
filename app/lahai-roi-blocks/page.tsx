import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/lahai-roi-blocks",
  title: "Lahai-Roi Blocks Turnabout guide (3.8)",
  description: "How Lahai-Roi Blocks: Turnabout works in Wuthering Waves 3.8: score targets, the rotate feature, clearing Hard mode, and the 400 Astrite rewards.",
});

/* The guide template (components/guide/GuidePage.tsx) with the event's
   content from ./guide.ts. */
export default function LahaiRoiBlocksPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Lahai-Roi Blocks", path: "/lahai-roi-blocks" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
