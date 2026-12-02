import type { Metadata } from "next";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = {
  title: "Wuthering Waves glossary: build words in plain words",
  description:
    "Every Wuthering Waves build word explained in plain words: DPS, Crit, Echo sets, Forte, Resonance Chain, BiS and more, in short everyday sentences with no jargon.",
  alternates: { canonical: "/glossary" },
};

/* The guide template (components/guide/GuidePage.tsx) with the content from
   ./guide.ts, which builds it from lib/glossary.ts. */
export default function GlossaryPage() {
  return <GuidePage {...guideProps(guide)} />;
}
