import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/exploration-dust-plains",
  title: "Dust Plains 100% exploration guide: WuWa 4.0",
  description: "Dust Plains to 100 percent in Wuthering Waves 4.0: 5 beacons, 5 Exile Bases, the Old Vault, and all 7 Dream Pathway Relics. No poster scraps needed.",
});

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Dust Plains exploration", path: "/exploration-dust-plains" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
