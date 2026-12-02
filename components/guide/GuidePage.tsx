"use client";

import { useMemo } from "react";
import useNow from "@/components/useNow";
import useQuestTicks from "@/components/useQuestTicks";
import { guideTiming } from "@/lib/guide";
import type { GuidePageProps } from "@/lib/guide-props";
import SplitIndex from "@/components/shell/SplitIndex";
import GuideSections from "./GuideSections";
import RichText from "./RichText";
import useScrollSpy from "@/components/shell/useScrollSpy";

function Tick() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19.5 7" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The ruled row under the title: the event's tick while it's live, its
 *  state otherwise, and when it ends or opens. The tick is the quest log's. */
function QuestRow({ quest, title, now, version }: { quest: NonNullable<GuidePageProps["quest"]>; title: string; now: number; version: string }) {
  const { ticks, toggle } = useQuestTicks(version);
  const t = guideTiming(quest.startsAt, quest.endsAt, now);
  const done = ticks.has(quest.id);
  const label = quest.period === "phase" ? "Done this phase" : "Done";
  return (
    <div className="gd-quest">
      {t.state === "live" ? (
        <button
          type="button"
          role="checkbox"
          aria-checked={done}
          aria-label={`${title}, ${label.toLowerCase()}`}
          className={done ? "gd-tick done gd-focus-k" : "gd-tick gd-focus-k"}
          onClick={() => toggle(quest.id)}
        >
          <span className="gd-box">
            <Tick />
          </span>
          <span aria-hidden="true">{label}</span>
        </button>
      ) : (
        <span className="gd-state">{t.state === "soon" ? "Not open yet" : `This ${quest.period} has ended`}</span>
      )}
      <span className="gd-when">
        <span>{t.when}</span>
        <b>{t.left}</b>
      </span>
    </div>
  );
}

/**
 * Every guide's page: the title on the Home character's colour with the
 * event's tick and four facts, sticky chips that follow the sections, then
 * the sections and the sources. From 1024px the header holds the left half
 * and an index of the sections takes over from the chips.
 */
export default function GuidePage({ guide, quest, faces, version, buildNow }: GuidePageProps) {
  const clock = useNow(60_000);
  const now = clock?.getTime() ?? buildNow;
  const ids = useMemo(() => guide.sections.map((s) => s.id), [guide]);
  const { at, go, barRef, rowRef } = useScrollSpy(ids, { deskBar: true });
  const index = useMemo(() => guide.sections.map((s) => ({ id: s.id, label: s.title })), [guide]);

  return (
    <article className="gd split">
      <header className="gd-head split-head">
        <h1>{guide.title}</h1>
        <p className="gd-sub">{guide.sub}</p>
        {quest && <QuestRow quest={quest} title={guide.title} now={now} version={version} />}
        <dl className="gd-facts">
          {guide.facts.map((f) => (
            <div key={f.value}>
              <dt>{f.value}</dt>
              <dd>{f.text}</dd>
            </div>
          ))}
        </dl>
        <SplitIndex label="On this page" rows={index} current={at} onJump={go} />
      </header>

      <div className="split-body">
        <div className="gd-chips-bar" ref={barRef}>
          <nav ref={rowRef} aria-label="On this page" className="gd-chips">
            {guide.sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                data-gd={s.id}
                data-no-wipe=""
                aria-current={at === s.id ? "location" : undefined}
                className="gd-chip nf-focus"
                onClick={(e) => go(s.id, e)}
              >
                {s.chip}
              </a>
            ))}
          </nav>
        </div>

        <GuideSections sections={guide.sections} faces={faces} />

        <footer className="gd-foot">
          <p>
            <RichText text={guide.sources} />
          </p>
        </footer>
      </div>
    </article>
  );
}
