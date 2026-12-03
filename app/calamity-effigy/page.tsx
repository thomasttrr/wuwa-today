import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/calamity-effigy",
  title: "Calamity Effigy guide: unlock, rewards, teams",
  description: "The Calamity Effigy hologram fight in Wuthering Waves 3.8: unlock, the Forged Might and Impeccable mechanism, all six difficulties, rewards, and teams.",
});

/* The guide template (components/guide/GuidePage.tsx) with the fight's
   content from ./guide.ts. No tick: the fight is permanent. */
export default function CalamityEffigyPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Calamity Effigy", path: "/calamity-effigy" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
