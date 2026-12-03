import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/graphics-settings",
  title: "Wuthering Waves graphics settings guide",
  description: "Wuthering Waves graphics options: 120 FPS, ray tracing, DLSS frame generation, FSR, XeSS, mobile and console modes, and what to pick for your hardware.",
});

/* The guide template (components/guide/GuidePage.tsx) with the content from
   ./guide.ts; "What to pick" is a switch section. */
export default function GraphicsSettingsPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Graphics settings", path: "/graphics-settings" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
