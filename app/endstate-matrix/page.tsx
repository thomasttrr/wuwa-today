import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { eventById, formatServerDate } from "@/lib/data";
import { formatServerDay } from "@/lib/dates";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

const PHASE = eventById("endstate-matrix-adversity-vanguard");

export const metadata: Metadata = pageMeta({
  path: "/endstate-matrix",
  title: "Endstate Matrix guide: phases, buffs, teams",
  description: `Endstate Matrix boss rush in Wuthering Waves: Adversity Vanguard phase (${formatServerDay(PHASE.startsAt)} to ${formatServerDate(PHASE.endsAt)}), 400-Astrite rewards, Power Circuit buffs and proven teams.`,
});

/* The guide template (components/guide/GuidePage.tsx) with the Matrix's
   content from ./guide.ts. */
export default function EndstateMatrixPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Endstate Matrix", path: "/endstate-matrix" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
