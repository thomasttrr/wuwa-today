import type { Metadata } from "next";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = {
  title: "Graphics settings: 120 FPS, ray tracing, DLSS, FSR and XeSS hardware rules",
  description:
    "Wuthering Waves graphics options and hardware rules: 120 FPS, ray tracing, DLSS frame generation, FSR, XeSS, mobile frame generation and console modes, with what to pick for your hardware.",
  alternates: { canonical: "/graphics-settings" },
};

/* The guide template (components/guide/GuidePage.tsx) with the content from
   ./guide.ts; "What to pick" is a switch section. */
export default function GraphicsSettingsPage() {
  return <GuidePage {...guideProps(guide)} />;
}
