/* What a guide page hands GuidePage: plain props built on the server, so the
   client never loads the event or character data. */

import { bannerMeta, BUILD_NOW, eventById } from "@/lib/data";
import { facesFor, type Face } from "@/lib/faces";
import { guideFaceSlugs, type Guide, type GuideQuest } from "@/lib/guide";

export interface GuidePageProps {
  guide: Guide;
  /** The quest-log event's tick and countdown, with its dates. */
  quest: (GuideQuest & { startsAt: string; endsAt: string }) | null;
  faces: Record<string, Face>;
  /** The quest store's version ("3.8"), shared with Home and Events. */
  version: string;
  buildNow: number;
}

export function guideProps(guide: Guide): GuidePageProps {
  const event = guide.quest ? eventById(guide.quest.id) : null;
  return {
    guide,
    quest: guide.quest && event?.endsAt ? { ...guide.quest, startsAt: event.startsAt, endsAt: event.endsAt } : null,
    faces: facesFor(guideFaceSlugs(guide)),
    version: bannerMeta.version,
    buildNow: BUILD_NOW,
  };
}
