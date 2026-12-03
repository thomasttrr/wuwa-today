import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/glossary",
  title: "Wuthering Waves glossary in plain words",
  description: "Every Wuthering Waves build word explained in plain words: DPS, Crit, Echo sets, Forte, Resonance Chain, BiS and more, in short everyday sentences.",
});

/* The guide template (components/guide/GuidePage.tsx) with the content from
   ./guide.ts, which builds it from lib/glossary.ts. */
export default function GlossaryPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Glossary", path: "/glossary" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
