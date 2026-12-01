import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import NewsRow from "@/components/news/NewsRow";
import { bannerMeta, BUILD_NOW, news } from "@/lib/data";

/* Every item as an open-in-place row, the same rows as Home's feed. Plan 2
   builds the full page (filters and the rest). */
export function generateMetadata(): Metadata {
  return {
    title: "Wuthering Waves news — notices, leaks, codes and reveals",
    description:
      "Wuthering Waves news in one list, newest first: official notices, redeem codes, character reveals and evidence-tagged leaks.",
    alternates: { canonical: "/news" },
  };
}

export default function NewsPage() {
  return (
    <>
      <PageHero kicker="Live" title="News">
        Official notices, leaks, codes and reveals, newest first.
      </PageHero>
      <div className="nf-list">
        {news.map((item) => (
          <NewsRow key={item.id} item={item} buildNow={BUILD_NOW} version={bannerMeta.version} />
        ))}
      </div>
    </>
  );
}
