import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/exploration-sunken-deep",
  title: "Sunken Deep 100% exploration guide: WuWa 4.0",
  description: "Sunken Deep to 100 percent in Wuthering Waves 4.0: 3 beacons, 4 Treasure Spots including the hidden one, the Old Vault, Trail Erase, race and darts.",
});

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Sunken Deep exploration", path: "/exploration-sunken-deep" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
