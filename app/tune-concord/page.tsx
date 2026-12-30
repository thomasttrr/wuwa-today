import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/tune-concord",
  title: "Tune Concord guide: Anna modes, sets, pick rule",
  description: "Tune Concord explained: Shifting, Interfered, DEF-ignoring damage, Anna's Concord and Rupture modes, which set each wears, and the pick rule.",
});

export default function TuneConcordPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Tune Concord", path: "/tune-concord" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
