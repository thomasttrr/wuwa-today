import type { Metadata } from "next";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = {
  title: "Beginner guide: start Wuthering Waves right",
  description:
    "New-player guide for Wuthering Waves: your free roster and first week, how the beginner banners and pity work, F2P starter teams, and the mistakes that cost you Astrite.",
  alternates: { canonical: "/beginner" },
};

/* The guide template (components/guide/GuidePage.tsx) with the content from
   ./guide.ts. One guide; the four old subpages redirect to its chips. */
export default function BeginnerPage() {
  return <GuidePage {...guideProps(guide)} />;
}
