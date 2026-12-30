import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/exploration-lawless-zone",
  title: "Lawless Zone 100% exploration: WuWa 4.0",
  description: "The Lawless Zone to 100 percent in Wuthering Waves 4.0: 4 Treasure Spots, 3 Exile Bases, 2 Old Vaults, and the four poster scraps that close the last 3 percent.",
});

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Lawless Zone exploration", path: "/exploration-lawless-zone" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
