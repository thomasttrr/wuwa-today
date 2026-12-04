import type { Metadata } from "next";
import OfflinePage from "@/components/OfflinePage";
import { bannerMeta } from "@/lib/data";
import "../lost.css";

/* Served by public/sw.js in place of a page you never opened, when there's
   no signal. Not a page anyone links to: kept out of search engines. */
export const metadata: Metadata = {
  title: "Offline",
  robots: { index: false, follow: false },
};

export default function OfflineRoute() {
  return <OfflinePage version={bannerMeta.version} />;
}
