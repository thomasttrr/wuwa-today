import type { Metadata } from "next";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { description, guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = {
  title: "Whimpering Wastes guide — current cycle, Golden Tokens, rewards and best teams",
  description,
  alternates: { canonical: "/whimpering-wastes" },
};

/* The guide template (components/guide/GuidePage.tsx) with the mode's
   content from ./guide.ts, whose cycle comes from data/teams.json. No tick:
   the mode isn't a quest-log event. */
export default function WhimperingWastesPage() {
  return <GuidePage {...guideProps(guide)} />;
}
