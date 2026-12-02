import type { Metadata } from "next";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = {
  title: "Echo sets guide: Sworn Vigil, Electric Reflection, Tinged Yearning (3.8)",
  description:
    "Wuthering Waves Sonata Effects in 3.8: Sworn Vigil, Electric Reflection, Tinged Yearning, Feathered Trace and Quiet Snowfall. Set bonuses, member echoes, farming spots and who suits each set.",
  alternates: { canonical: "/echo-sets" },
};

/* The guide template (components/guide/GuidePage.tsx) with the content from
   ./guide.ts. The sets themselves live in lib/echo-sets.ts. */
export default function EchoSetsGuide() {
  return <GuidePage {...guideProps(guide)} />;
}
