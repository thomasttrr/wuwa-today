import type { Metadata } from "next";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = {
  title: "Second Coming of Solaris — all 12 endings & routes (Unwritten Dreams guide)",
  description:
    "Every ending in Second Coming of Solaris: Unwritten Dreams: all 12 requirements, the two-playthrough plan, the Joint Route, and the Great Rover ending.",
  alternates: { canonical: "/solaris-endings" },
};

/* The guide template (components/guide/GuidePage.tsx) with the event's
   content from ./guide.ts. */
export default function SolarisEndingsPage() {
  return <GuidePage {...guideProps(guide)} />;
}
