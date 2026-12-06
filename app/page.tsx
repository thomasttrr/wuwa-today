import type { Metadata } from "next";
import { pageMeta, websiteLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import Hero from "../components/home/Hero";
import HomeFeed from "../components/home/HomeFeed";
import teamsRaw from "@/data/teams.json";
import { activeCodes, bannerMeta, BUILD_NOW, news, nextVersion, nextVersionPending, noBannerLine, questEvents } from "../lib/data";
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
  // Her render's <head> hint comes from the Hero's fetchPriority="high"
  // image: a react-dom preload call here also rode in Home's prefetch data, so every
  // page linking Home downloaded it.
  const hero = buildHero();

  return (
    <>
      <JsonLd data={websiteLd()} />
      {/* One block on phones; from 1024px a split: sticky hero, feed beside it. */}
      <div className="home">
        {hero.cast.length > 0 ? (
          <Hero
            phases={hero.phases}
            cast={hero.cast}
            buildNow={BUILD_NOW}
            nextVersion={nextVersionPending && nextVersion ? { version: nextVersion.version, launchAt: nextVersion.launchAt } : null}
          />
        ) : (
          <section className="hf-empty" aria-labelledby="home-h1">
            <h1 id="home-h1">Wuthering Waves today</h1>
            <p>{noBannerLine(BUILD_NOW)}</p>
          </section>
        )}
        <HomeFeed
          news={news.slice(0, 5)}
          newsSeen={news.map(({ id, publishedAt }) => ({ id, publishedAt }))}
          quests={questEvents()}
          codes={activeCodes.map(({ code, rewards, expiresAt, addedAt }) => ({ code, rewards, expiresAt, addedAt }))}
          cycles={{ towerResetEnd: teamsRaw.tower.resetEnd, wastesResetEnd: teamsRaw.wastes.resetEnd }}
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
