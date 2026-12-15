import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/echo-sets",
  title: "Echo sets guide: Sonata Effects worth farming",
  description: "Wuthering Waves Sonata Effects: Sworn Vigil, Electric Reflection, Tinged Yearning and more, with set bonuses, member echoes, farming spots and users.",
});

/* The guide template (components/guide/GuidePage.tsx) with the content from
   ./guide.ts. The sets themselves live in lib/echo-sets.ts. */
export default function EchoSetsGuide() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Echo sets", path: "/echo-sets" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
