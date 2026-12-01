import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { BUILD_NOW, news } from "@/lib/data";
import { agoLabel } from "@/lib/news";

/* Plain list for now: Home's feed links here. Plan 2 builds the full page
   (filters, sources, spoiler covers). */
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
      <ul className="news-plain">
        {news.map((item) => (
          <li key={item.id}>
            <strong>{item.headline}</strong> <span>{item.tag}</span>{" "}
            <time dateTime={item.publishedAt}>{agoLabel(item, BUILD_NOW)}</time>
          </li>
        ))}
      </ul>
    </>
  );
}
