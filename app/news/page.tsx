import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import NewsPage from "@/components/news/NewsPage";
import { activeCodes, bannerMeta, BUILD_NOW, news } from "@/lib/data";
import { buildHero } from "@/lib/hero-data";
import { newestFirst } from "@/lib/news";
import "../news-select.css";

export function generateMetadata(): Metadata {
  return pageMeta({
    path: "/news",
    title: "Wuthering Waves news: notices, codes, leaks",
    description:
      "Wuthering Waves news in one list, newest first: official notices, redeem codes, character reveals and evidence-tagged leaks, updated every day.",
  });
}

/* Everything since the current version began, by day, with kind tabs and
   your last visit marked (components/news/NewsPage.tsx). */
export default function NewsRoute() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "News", path: "/news" }])} />
      <NewsPage
        items={newestFirst(news)}
        version={bannerMeta.version}
        buildNow={BUILD_NOW}
        startedAt={buildHero().phases[0]?.startsAt ?? null}
        codes={activeCodes.map(({ code, rewards, expiresAt, addedAt }) => ({ code, rewards, expiresAt, addedAt }))}
      />
    </>
  );
}
