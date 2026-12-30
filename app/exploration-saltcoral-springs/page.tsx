import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/exploration-saltcoral-springs",
  title: "Saltcoral Springs 100% exploration: WuWa 4.0",
  description: "Saltcoral Springs to 100 percent in Wuthering Waves 4.0: 4 beacons, 5 Treasure Spots, 4 Exile Bases, the Old Vault, and the one poster scrap that closes it.",
});

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Saltcoral Springs exploration", path: "/exploration-saltcoral-springs" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
