import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/exploration",
  title: "Sierra Buffalo exploration: four area guides",
  description: "Sierra Buffalo exploration hub for Wuthering Waves 4.0: how 100 percent works, what blocks you, and guides for Saltcoral, Lawless, Dust Plains, Sunken Deep.",
});

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Exploration", path: "/exploration" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
