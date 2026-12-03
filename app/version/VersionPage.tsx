"use client";

/* The Version page: a header in the selected tab's colour with the version
   rail, sticky chips for the tab's sections, then the tab's panel. The live
   tab's sections and the next version's preview are built on the server and
   passed in; only the selected one is mounted (the static HTML shows the
   live tab). From 1024px the header holds the left half with the lead's art
   and an index of the tab. */

import { useEffect, useMemo, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import SplitIndex from "@/components/shell/SplitIndex";
import TabRail from "@/components/shell/TabRail";
import useScrollSpy from "@/components/shell/useScrollSpy";
import useNow from "@/components/useNow";
import { bannerTabs, featuredChar } from "@/lib/banners-page";
import { HERO_KEY, livePhaseIndex, readPick, type HeroArt, type HeroChar, type HeroPhase } from "@/lib/hero";
import type { IndexRow } from "@/lib/split-index";
import { landingScroll, openingTab, versionTabs, type VersionSpan } from "@/lib/version-page";

export interface Lead {
  color: string;
  art: HeroArt | null;
  face: string | null;
}

/* The saved Home pick, read as an external store (as Banners does). */
const subscribeStorage = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};
const readHeroKey = (): string | null => {
  try {
    return window.localStorage.getItem(HERO_KEY);
  } catch {
    return null;
  }
};
const noHeroKey = (): undefined => undefined;

/** The lead's art, cut at the left half's edge (desktop only): their render, else their face. */
function LeadArt({ lead }: { lead: Lead }) {
  if (lead.art) {
    return (
      <span className="vr-art" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize */}
        <img className="vr-art-img" src={lead.art.src} srcSet={lead.art.srcSet} sizes="480px" alt="" loading="lazy" decoding="async" draggable={false} />
      </span>
    );
  }
  if (lead.face) {
    return (
      <span className="vr-art" aria-hidden="true">
        <span className="vr-sq">
          {/* eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize */}
          <img src={lead.face} alt="" width={500} height={500} loading="lazy" decoding="async" draggable={false} />
        </span>
      </span>
    );
  }
  return null;
}

export default function VersionPage({
  current,
  title,
  next,
  phases,
  cast,
  live,
  preview,
  liveIndex,
  previewIndex,
  previewLead,
  previewTitle,
  buildNow,
}: {
  current: VersionSpan;
  /** The live version's name, e.g. "Lilies in the Ashes". */
  title: string;
  next: { version: string; launchAt?: string } | null;
  /** The live version's phases and their 5-stars: the live tab's lead. */
  phases: HeroPhase[];
  cast: HeroChar[];
  live: ReactNode;
  preview: ReactNode | null;
  liveIndex: IndexRow[];
  previewIndex: IndexRow[];
  previewLead: Lead | null;
  previewTitle: string | null;
  buildNow: number;
}) {
  const clock = useNow(60_000);
  const now = clock?.getTime() ?? buildNow;
  const previews = useMemo(() => (preview && next ? [next.version] : []), [preview, next]);
  const tabs = versionTabs(current, next, previews, now);

  // Until you pick a tab, the hash or the clock picks it (after hydration;
  // the static HTML shows the live tab).
  const [chosen, setChosen] = useState<number | null>(null);
  const [opened, setOpened] = useState(0);
  const [landing, setLanding] = useState<{ hash: string; n: number } | null>(null);
  useEffect(() => {
    const land = () => {
      const hash = window.location.hash.slice(1);
      setLanding((l) => ({ hash, n: (l?.n ?? 0) + 1 }));
      const t = versionTabs(current, next, previews, Date.now());
      const pi = t.findIndex((x) => x.preview);
      // A preview section's own hash opens the preview tab too.
      const i = pi >= 0 && previewIndex.some((r) => r.id === hash) ? pi : openingTab(t, hash, Date.now(), next);
      setOpened(i);
      setChosen(null);
    };
    land();
    window.addEventListener("hashchange", land);
    return () => window.removeEventListener("hashchange", land);
  }, [current, next, previews, previewIndex]);
  const tab = Math.min(chosen ?? opened, tabs.length - 1);
  // Once the tab a hash opened is on screen: a tab's own hash shows the top
  // of the page, a section's hash its heading (it may not have existed until now).
  useEffect(() => {
    if (!landing?.hash) return;
    const el = document.getElementById(landing.hash);
    const ids = tabs.map((t) => t.id);
    if (landingScroll(landing.hash, ids, !!el) === "section") el?.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
    // Only a new landing moves the page; the clock's ticks don't.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [landing]);
  const onPreview = tabs[tab]?.preview ?? false;

  // The live tab's lead: Banners' featured Resonator for the live phase.
  const raw = useSyncExternalStore(subscribeStorage, readHeroKey, noHeroKey);
  const pick = raw ? readPick(raw, cast, phases, now) : null;
  const liveChar = featuredChar(livePhaseIndex(phases, now), bannerTabs(phases, null, now), cast, pick === null ? null : (cast[pick] ?? null));
  const lead: Lead | null = onPreview ? previewLead : liveChar ? { color: liveChar.color, art: liveChar.art, face: liveChar.face } : null;
  const color = lead?.color ?? "var(--el)";

  // The colour band under the phone bar follows the header.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--band", color);
    return () => {
      root.style.removeProperty("--band");
    };
  }, [color]);

  const index = onPreview ? previewIndex : liveIndex;
  const ids = useMemo(() => index.map((r) => r.id), [index]);
  const { at, go, barRef, rowRef } = useScrollSpy(ids, { deskBar: true });

  // A pick puts the tab in the address, so the link opens it again.
  const pickTab = (i: number) => {
    setChosen(i);
    const id = tabs[i]?.id;
    if (id) window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <article className="gd vr split" style={{ "--vr": color } as CSSProperties}>
      <header className="gd-head vr-head split-head">
        {lead && <LeadArt key={`${tab}-${lead.color}`} lead={lead} />}
        <h1>Version</h1>
        <p className="gd-sub">{onPreview ? previewTitle : title}</p>
        <TabRail tabs={tabs} selected={tab} onPick={pickTab} label="Versions" idPrefix="vr-tab" panelId="vr-panel" />
        <SplitIndex label="On this page" rows={index} current={at} onJump={go} />
      </header>

      <div className="split-body">
        <div className="gd-chips-bar" ref={barRef}>
          <nav ref={rowRef} aria-label="On this page" className="gd-chips">
            {index.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                data-gd={s.id}
                data-no-wipe=""
                aria-current={at === s.id ? "location" : undefined}
                className="gd-chip nf-focus"
                onClick={(e) => go(s.id, e)}
              >
                {s.label}
              </a>
            ))}
          </nav>
        </div>

        <div id="vr-panel" className="vr-panel" role="tabpanel" aria-labelledby={`vr-tab-${tab}`}>
          {onPreview ? preview : live}
        </div>
      </div>
    </article>
  );
}
