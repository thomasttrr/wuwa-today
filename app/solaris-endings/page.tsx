import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/solaris-endings",
  title: "Second Coming of Solaris: all 12 endings",
  description: "Every ending in Second Coming of Solaris: Unwritten Dreams: all 12 requirements, the two-playthrough plan, the Joint Route, and the Great Rover ending.",
});

/* The guide template (components/guide/GuidePage.tsx) with the event's
   content from ./guide.ts. */
export default function SolarisEndingsPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Solaris endings", path: "/solaris-endings" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
