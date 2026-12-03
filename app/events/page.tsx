import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import EventsPage from "@/components/events/EventsPage";
import { bannerMeta, banners, BUILD_NOW, events, nextVersion, questEvents } from "@/lib/data";
import { noEndNotes, versionWindow, type TrialCast } from "@/lib/events-page";
import "./events-select.css";

export const metadata: Metadata = pageMeta({
  path: "/events",
  title: "Wuthering Waves events: active and upcoming",
  description: "What to play in Wuthering Waves this version, grouped by the day each event ends, with the Astrite still to claim from every active event.",
});

/* Home's quest log at full size (components/events/EventsPage.tsx): this
   version's events by the day they end, with ticks shared with Home. */
export default function EventsRoute() {
  const phases = banners
    .filter((b) => b.version === bannerMeta.version)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const next = nextVersion && nextVersion.version !== bannerMeta.version ? nextVersion : null;
  const win = versionWindow(bannerMeta.version, phases, next);
  // Ascendant Aces' trials are each phase's banner characters, 5★ first.
  const casts: TrialCast[] = phases.map((p) => ({
    startsAt: p.startsAt,
    endsAt: p.endsAt,
    names: [...p.characters.filter((c) => c.rarity === 5), ...p.characters.filter((c) => c.rarity === 4)].map((c) => c.name),
  }));
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Events", path: "/events" }])} />
      <EventsPage
        quests={questEvents()}
        win={win}
        casts={casts}
        notes={noEndNotes(events, win)}
        version={bannerMeta.version}
        buildNow={BUILD_NOW}
      />
    </>
  );
}
