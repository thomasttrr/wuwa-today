import type { Metadata } from "next";
import { pageMeta, websiteLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { preload } from "react-dom";
import Hero from "../components/home/Hero";
import HomeFeed from "../components/home/HomeFeed";
import { activeCodes, bannerMeta, BUILD_NOW, news, nextVersion, noBannerLine, questEvents } from "../lib/data";
import { defaultPick, heroArtSizes } from "../lib/hero";
import { buildHero } from "../lib/hero-data";
import "./home-select.css";

export const metadata: Metadata = pageMeta({
  path: "/",
  title: "WuWa Today: Wuthering Waves banners, codes, events",
  description: "Today in Wuthering Waves: live banners with countdowns, working redeem codes, active events, and daily and weekly reset timers. Updated daily.", absolute: true,
});

/** Home: the character select, then the feed under it. Build time seeds
 *  every clock so the HTML matches on first paint. */
export default function HomePage() {
  // The character select: the build paints the live phase's first 5-star.
  const hero = buildHero();
  const first = hero.cast[defaultPick(hero.cast, hero.phases, BUILD_NOW)];
  // LCP: start her render download from <head>.
  if (first?.art) preload(first.art.src, { as: "image", imageSrcSet: first.art.srcSet, imageSizes: heroArtSizes(first.art.w), fetchPriority: "high" });

  return (
    <>
      <JsonLd data={websiteLd()} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "WuWa Today",
            alternateName: "Wuthering Waves Today",
            url: "https://wuwa-today.vercel.app/",
            description:
              "Daily Wuthering Waves hub: current banners with countdowns, working redeem codes, active events, reset timers, and character build guides.",
          }),
        }}
      />
      {/* One block on phones; from 1024px a split: sticky hero, feed beside it. */}
      <div className="home">
        {hero.cast.length > 0 ? (
          <Hero phases={hero.phases} cast={hero.cast} buildNow={BUILD_NOW} />
        ) : (
          <section className="hf-empty" aria-labelledby="home-h1">
            <h1 id="home-h1">Wuthering Waves today</h1>
            <p>{noBannerLine(BUILD_NOW)}</p>
          </section>
        )}
        <HomeFeed
          news={news.slice(0, 5)}
          newsAt={news.map((n) => n.publishedAt)}
          quests={questEvents()}
          codes={activeCodes.map(({ code, expiresAt, addedAt }) => ({ code, expiresAt, addedAt }))}
          version={bannerMeta.version}
          buildNow={BUILD_NOW}
          ticker={{
            nextVersion: nextVersion ? { version: nextVersion.version, launchAt: nextVersion.launchAt } : null,
            phases: hero.phases,
            cast: hero.cast.map((c) => ({ name: c.name, phaseId: c.phaseId })),
          }}
        />
      </div>
    </>
  );
}
