import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/is-denia-worth-pulling",
  title: "Is Denia worth pulling? WuWa 4.0 Phase 2 rerun",
  description: "Denia rerun pull guide for 4.0 Phase 2 (Jan 14 to Feb 1): SS Fusion sub-DPS for Aemeath and Tune Strain teams, S0 and S2 stops, who should skip.",
});

export default function IsDeniaWorthPullingPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Is Denia worth pulling?", path: "/is-denia-worth-pulling" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
