import type { Metadata } from "next";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = {
  title: "Calamity Effigy guide — Tactical Hologram: Sparring (unlock, mechanism, rewards, teams)",
  description:
    "The Calamity Effigy hologram fight in Wuthering Waves 3.8: unlock, the Forged Might and Impeccable mechanism, all six difficulties, rewards, and teams.",
  alternates: { canonical: "/calamity-effigy" },
};

/* The guide template (components/guide/GuidePage.tsx) with the fight's
   content from ./guide.ts. No tick: the fight is permanent. */
export default function CalamityEffigyPage() {
  return <GuidePage {...guideProps(guide)} />;
}
