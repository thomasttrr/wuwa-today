import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import GuidePage from "@/components/guide/GuidePage";
import { guideProps } from "@/lib/guide-props";
import { guide } from "./guide";
import "../guide-select.css";

export const metadata: Metadata = pageMeta({
  path: "/beginner",
  title: "Beginner guide: start Wuthering Waves right",
  description: "New to Wuthering Waves? Your free roster and first week, how beginner banners and pity work, F2P starter teams, and the mistakes that cost Astrite.",
});

/* The guide template (components/guide/GuidePage.tsx) with the content from
   ./guide.ts. One guide; the four old subpages redirect to its chips. */
export default function BeginnerPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Beginner guide", path: "/beginner" }])} />
      <GuidePage {...guideProps(guide)} />
    </>
  );
}
