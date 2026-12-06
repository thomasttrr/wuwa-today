"use client";

import Link from "next/link";
import { CodeTile } from "@/components/HomeCodes";
import NewPill from "@/components/news/NewPill";
import NewsRow from "@/components/news/NewsRow";
import useNow from "@/components/useNow";
import type { RedeemCode } from "@/lib/data";
import type { NewsItem } from "@/lib/news";
import type { QuestEvent } from "@/lib/quests";
import type { EndgameCycles } from "@/lib/recurring";
import { tickerLines, type TickerInput } from "@/lib/ticker";
import BuildingStrip from "./BuildingStrip";
import QuestLog from "./QuestLog";
import RecurringResets from "./RecurringResets";
import WaveplateBar from "./WaveplateBar";

const GUIDES = (version: string) => [
  { href: "/characters#tiers", title: "Tier list", hint: `Where the ${version} cast landed` },
  { href: "/teams", title: "Teams", hint: "Who plays well together" },
  { href: "/endstate-matrix", title: "Endstate Matrix", hint: "This phase’s rewards and teams" },
  { href: "/banners#afford", title: "Pull calculator", hint: "Can you afford the next 5★?" },
];

/** The white band under the hero: what's coming, on a loop. */
function Ticker({ input, buildNow }: { input: TickerInput; buildNow: number }) {
  const clock = useNow(60_000);
  const lines = tickerLines(input, clock?.getTime() ?? buildNow);
  if (lines.length === 0) return null;
  const run = (hidden: boolean) => (
    <span className="hf-run" aria-hidden={hidden || undefined}>
      {lines.map((l) => (
        <span key={l} className="hf-line">
          <span>{l}</span>
          <span aria-hidden="true">★</span>
        </span>
      ))}
    </span>
  );
  return (
    <div className="hf-ticker">
      <div className="hf-tick">
        {run(false)}
        {run(true)}
      </div>
    </div>
  );
}

/** Everything under Home's hero: ticker, code, news, quest log, guides. */
export default function HomeFeed({
  news,
  newsSeen,
  quests,
  codes,
  cycles,
  version,
  buildNow,
  ticker,
}: {
  news: NewsItem[];
  /** Every item's id and publishedAt, for the "N new" pill. */
  newsSeen: Pick<NewsItem, "id" | "publishedAt">[];
  quests: QuestEvent[];
  codes: (Pick<RedeemCode, "code" | "expiresAt" | "addedAt"> & { rewards?: string })[];
  cycles: EndgameCycles;
  version: string;
  buildNow: number;
  ticker: Pick<TickerInput, "nextVersion" | "phases" | "cast">;
}) {
  return (
    <div className="hf">
      <Ticker input={{ ...ticker, codes, quests }} buildNow={buildNow} />

      <CodeTile codes={codes} builtAt={buildNow} />

      <BuildingStrip />

      {news.length > 0 && (
        <section className="hf-sec hf-news" aria-labelledby="news">
          <div className="hf-news-top">
            <h2 id="news" className="hf-h2">
              News
            </h2>
            <NewPill items={newsSeen} />
          </div>
          <div className="nf-list">
            {news.map((item) => (
              <NewsRow key={item.id} item={item} buildNow={buildNow} version={version} />
            ))}
            <Link href="/news" className="nf-all hf-press nf-focus">
              See all news
            </Link>
          </div>
        </section>
      )}

      <WaveplateBar />

      <RecurringResets cycles={cycles} buildNow={buildNow} />

      <QuestLog
        events={quests}
        version={version}
        buildNow={buildNow}
        next={ticker.nextVersion?.launchAt ? { version: ticker.nextVersion.version, at: Date.parse(ticker.nextVersion.launchAt) } : null}
      />

      <section className="hf-sec hf-guides" aria-labelledby="guides">
        <h2 id="guides" className="hf-h2">
          Guides
        </h2>
        <div className="hf-guide-grid">
          {GUIDES(version).map((g) => (
            <Link key={g.href} href={g.href} className="hf-guide hf-press nf-focus">
              <b>{g.title}</b>
              <span>{g.hint}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
