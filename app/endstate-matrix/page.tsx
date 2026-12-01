import type { Metadata } from "next";
import GuidePage from "@/components/guide/GuidePage";
import { eventById, formatServerDate } from "@/lib/data";
import { formatServerDay } from "@/lib/dates";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

const PHASE = eventById("endstate-matrix-adversity-vanguard");

export const metadata: Metadata = {
  title: "Endstate Matrix guide — Adversity Vanguard phases, rewards, buffs and teams",
  description: `Endstate Matrix boss rush in Wuthering Waves: Adversity Vanguard phase (${formatServerDay(PHASE.startsAt)} – ${formatServerDate(PHASE.endsAt)}), 400-Astrite rewards, Power Circuit buffs and proven teams.`,
  alternates: { canonical: "/endstate-matrix" },
};

/* The guide template (components/guide/GuidePage.tsx) with the Matrix's
   content from ./guide.ts. */
export default function EndstateMatrixPage() {
  return <GuidePage {...guideProps(guide)} />;
}
