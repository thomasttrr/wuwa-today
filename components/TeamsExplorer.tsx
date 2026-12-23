"use client";

/* Teams: the guide header with four modes (Best, Tower, Wastes, Budget) and a
   With anyone / Teams I can field switch, the selected mode's sections, then
   the Character index, outside the tabs. A link's hash picks the mode
   (lib/teams-page.ts). From 1024px the header and an index of the mode hold
   the left half. Styles: app/teams/teams-select.css over app/guide-select.css. */

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import SplitIndex from "@/components/shell/SplitIndex";
import useScrollSpy from "@/components/shell/useScrollSpy";
import useNow from "./useNow";
import useRoster from "./useRoster";
import { formatServerWeekday, relSpan } from "@/lib/dates";
import { faceSrcSet } from "@/lib/characters-page";
import { elementColor } from "@/lib/elements";
import { hashId } from "@/lib/hash";
import type { IndexRow } from "@/lib/split-index";
import type { Team, TeamMember, TeamsModel, Tower } from "@/lib/teams";
import { modeForHash, modeTabs, teamsAnchor, type TeamsMode } from "@/lib/teams-page";
import { unpackTeams, type PackedTeamsModel } from "@/lib/teams-wire";

const ELEMENT_ORDER = ["Fusion", "Glacio", "Aero", "Electro", "Havoc", "Spectro"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-10-12" + "2026-11-09" gives "Oct 12 to Nov 9, 2026" (no Date, no time zone drift). */
function dateRange(start: string, end: string): string {
  const [, sm, sd] = start.split("-").map(Number);
  const [ey, em, ed] = end.split("-").map(Number);
  return `${MONTHS[sm - 1]} ${sd} to ${MONTHS[em - 1]} ${ed}, ${ey}`;
}

const towerName = (tw: Tower) => (tw.floors ? `${tw.name}, ${tw.floors}` : tw.name);

interface Filter {
  focus: string | null;
  fieldable: boolean;
  owned: Set<string>;
}

function visible(team: Team, f: Filter): boolean {
  if (f.focus && !team.members.some((m) => m.slug === f.focus)) return false;
  if (f.fieldable && !team.members.every((m) => f.owned.has(m.slug))) return false;
  return true;
}

function Tick() {
  return (
    <span className="tm-tick" aria-hidden="true">
      <svg viewBox="0 0 16 16">
        <path d="M3.5 8.5l3 3 6-6.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function ElTag({ el, children }: { el: string; children?: ReactNode }) {
  return (
    <span className="gd-tag el" style={{ "--tc": elementColor(el) } as CSSProperties}>
      {children ?? el}
    </span>
  );
}

/** Smooth, unless the reader asked for reduced motion. */
const glide = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";

function Sec({ id, title, intro, children }: { id: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section className="gd-sec" aria-labelledby={id}>
      <h2 id={id} tabIndex={-1}>
        {title}
      </h2>
      {intro && <p className="gd-intro">{intro}</p>}
      {children}
    </section>
  );
}

/** Once a reset date baked into teams.json has passed: the next rotation's
    lineups are never guessed, so say the picks are the last rotation's. */
function RotationEndedNote({ target }: { target: string }) {
  const now = useNow(60_000);
  if (!now || now.getTime() < Date.parse(target)) return null;
  return (
    <p className="gd-note tm-ended" role="status">
      This rotation has reset. The teams below are from the last one; the new rotation&apos;s picks are not in yet.
    </p>
  );
}

function ResetRow({ target, zone, start, end }: { target: string; zone: string; start: string; end: string }) {
  const now = useNow(30_000);
  const ms = now ? Date.parse(target) - now.getTime() : null;
  const lead = ms === null ? `Resets ${formatServerWeekday(target)}` : ms > 0 ? `Resets in ${relSpan(ms)}` : "Has reset";
  return (
    <div className="gd-row">
      <span className="gd-lead">
        <b>{lead}</b>
      </span>
      <p>
        {zone}, America server: {formatServerWeekday(target)}. This rotation runs {dateRange(start, end)}.
      </p>
    </div>
  );
}

function MemberFace({ m, owned }: { m: TeamMember; owned: boolean }) {
  const style = { "--fc": elementColor(m.element) } as CSSProperties;
  const label = `${m.name}, ${m.role}${owned ? ", in your roster" : ""}`;
  const inner = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize */}
      <img src={`/images/chars/${m.slug}.webp`} srcSet={faceSrcSet(`/images/chars/${m.slug}.webp`)} sizes="(min-width: 640px) 220px, 55vw" alt="" width={500} height={500} loading="lazy" decoding="async" draggable={false} />
      <span className="gd-face-name" aria-hidden="true">
        {m.name}
      </span>
      {owned && <Tick />}
    </>
  );
  return m.hasPage ? (
    <Link href={`/characters/${m.slug}`} prefetch={false} className="gd-face nf-focus" aria-label={label} style={style}>
      {inner}
    </Link>
  ) : (
    <span className="gd-face" role="img" aria-label={label} style={style}>
      {inner}
    </span>
  );
}

function TeamList({ teams, owned, rosterOn, filtering }: { teams: Team[]; owned: Set<string>; rosterOn: boolean; filtering: boolean }) {
  if (teams.length === 0) return <p className="gd-intro tm-none">{filtering ? "None here match your filter." : "No teams listed."}</p>;
  return (
    <ul className="gd-teams" role="list">
      {teams.map((t) => (
        <li key={t.id} id={`team-${t.id}`} className="gd-team tm-team">
          <div className="gd-team-top">
            <h3>
              {t.name}
              {t.variant && <span className="tm-variant">{t.variant}</span>}
            </h3>
            {(t.tag || t.tier || t.badge) && (
              <span className="tm-tags">
                {t.tag && <span className="gd-tag">{t.tag}</span>}
                {t.tier && <span className="gd-tag">{t.tier}</span>}
                {t.badge && <span className="gd-tag">{t.badge.text}</span>}
              </span>
            )}
          </div>
          <p className="gd-why">{t.how}</p>
          {t.alsoIn && t.alsoIn.length > 0 && (
            <p className="gd-why">
              Also listed under {t.alsoIn.join(" and ")}. A full clear fields each Resonator once, so send it up only one tower.
            </p>
          )}
          <div className="gd-faces">
            {t.members.map((m) => (
              <MemberFace key={m.slug} m={m} owned={rosterOn && owned.has(m.slug)} />
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function TeamsExplorer({ data, sub, foot }: { data: PackedTeamsModel; sub: string; foot: ReactNode }) {
  /* The page sends each Resonator once (lib/teams-wire.ts); rebuild the full model here. */
  const model: TeamsModel = useMemo(() => unpackTeams(data), [data]);
  const tabs = useMemo(() => modeTabs(model), [model]);
  const [mode, setMode] = useState<TeamsMode>("best");
  const [focus, setFocus] = useState<string | null>(null);
  const [owned, toggleOwned] = useRoster();
  const [fieldable, setFieldable] = useState(false);
  const [editRoster, setEditRoster] = useState(false);

  // The hash picks the mode after hydration and on every hashchange, then
  // the page lands on the anchor (it may not exist until the mode renders).
  const [landing, setLanding] = useState<{ id: string; n: number } | null>(null);
  useEffect(() => {
    const land = () => {
      const id = teamsAnchor(hashId());
      if (!id) return;
      const m = modeForHash(id, model);
      if (m) setMode(m);
      // A link to a team must show it: drop the filters that could hide it.
      if (m && id.startsWith("team-")) {
        setFocus(null);
        setFieldable(false);
      }
      setLanding((l) => ({ id, n: (l?.n ?? 0) + 1 }));
    };
    land();
    window.addEventListener("hashchange", land);
    return () => window.removeEventListener("hashchange", land);
  }, [model]);
  useEffect(() => {
    if (landing) document.getElementById(landing.id)?.scrollIntoView({ behavior: "instant" });
  }, [landing]);

  // One tab stop; arrows, Home and End move between the modes and take focus.
  const focusTab = useRef<number | null>(null);
  const selected = Math.max(0, tabs.findIndex((t) => t.id === mode));
  const pick = (i: number) => {
    const t = tabs[i];
    if (!t) return;
    setMode(t.id);
    window.history.replaceState(null, "", `#${t.id}`);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = tabs.length - 1;
    const k =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? selected + 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? selected - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : null;
    if (k === null) return;
    e.preventDefault();
    focusTab.current = Math.max(0, Math.min(last, k));
    pick(focusTab.current);
  };
  useEffect(() => {
    if (focusTab.current === null) return;
    document.getElementById(`tm-tab-${focusTab.current}`)?.focus();
    focusTab.current = null;
  }, [mode]);

  const filter: Filter = { focus, fieldable, owned };
  const filtering = focus !== null || fieldable;
  const show = (teams: Team[]) => teams.filter((t) => visible(t, filter));
  const n = (teams: Team[]) => show(teams).length;
  const focusChar = focus ? (model.characters.find((c) => c.slug === focus) ?? null) : null;
  // Only roster members this page knows about count.
  const ownedHere = model.characters.filter((c) => owned.has(c.slug)).length;
  const rosterOn = ownedHere > 0;
  const needRoster = fieldable && !rosterOn;

  // Distinct trios the roster covers: the same trio can sit in several modes.
  const fieldableCount = useMemo(() => {
    const all = [
      ...model.general,
      ...model.variants,
      ...model.tower.towers.flatMap((t) => t.teams),
      ...model.wastes.halves.flatMap((h) => h.teams),
      ...model.budget,
    ];
    return new Set(all.filter((t) => t.members.every((m) => owned.has(m.slug))).map((t) => t.members.map((m) => m.slug).sort().join("/"))).size;
  }, [model, owned]);

  const modeIndex: IndexRow[] = needRoster
    ? []
    : mode === "best"
      ? [
          { id: "best", label: "Best teams", count: n(model.general) },
          { id: "variants", label: "Variants", count: n(model.variants) },
        ]
      : mode === "tower"
        ? [
            { id: "tower", label: "Last reset" },
            ...model.tower.towers.map((tw) => ({ id: `tower-${tw.id}`, label: towerName(tw), count: n(tw.teams) })),
            { id: "keep-out", label: "Keep out" },
          ]
        : mode === "wastes"
          ? [
              { id: "wastes", label: "This reset" },
              { id: "buffs", label: "Big buffs" },
              ...model.wastes.halves.map((h, i) => ({ id: `half-${i + 1}`, label: h.name, count: n(h.teams) })),
            ]
          : [{ id: "budget", label: "F2P and budget", count: n(model.budget) }];
  const index: IndexRow[] = [...modeIndex, { id: "index", label: "Character index", count: model.characters.length }];
  const { at, go, barRef, rowRef } = useScrollSpy(
    index.map((r) => r.id),
    { deskBar: true },
  );

  const startRoster = (e?: MouseEvent) => {
    e?.preventDefault();
    setEditRoster(true);
    document.getElementById("index")?.scrollIntoView({ behavior: glide() });
  };

  const list = (teams: Team[]) => <TeamList teams={show(teams)} owned={owned} rosterOn={rosterOn} filtering={filtering} />;

  const byElement = ELEMENT_ORDER.map((el) => ({
    el,
    chars: model.characters.filter((c) => c.element === el).sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((g) => g.chars.length > 0);

  const { tower, wastes } = model;
  const panel =
    mode === "best" ? (
      <>
        <Sec id="best" title="Best teams" intro={`The strongest teams in ${model.version} for general play. T0 is the top of the meta; T0.5 sits just under it.`}>
          {list(model.general)}
        </Sec>
        <Sec id="variants" title="Team variants" intro="Swaps for when you're missing a member, or want a different shape for the same core.">
          {list(model.variants)}
        </Sec>
      </>
    ) : mode === "tower" ? (
      <>
        <Sec id="tower" title="Tower of Adversity" intro="Which teams went up which tower last cycle.">
          <RotationEndedNote target={tower.nextReset} />
          <div className="gd-rows">
            <ResetRow target={tower.nextReset} zone="Hazard Zone" start={tower.resetStart} end={tower.resetEnd} />
            <div className="gd-row">
              <span className="gd-lead">
                <b>The rotation</b>
              </span>
              <p>{tower.resetLine}</p>
              {tower.notes.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </div>
          </div>
        </Sec>
        {tower.towers.map((tw) => (
          <Sec key={tw.id} id={`tower-${tw.id}`} title={towerName(tw)} intro={`The ${tw.position.toLowerCase()} tower.`}>
            <div className="gd-rows">
              <div className="gd-row">
                <span className="gd-lead">
                  <b>Tower effects</b>
                </span>
                {tw.effects.map((x) => (
                  <p key={x}>{x}</p>
                ))}
              </div>
              {tw.resist.map((r) => (
                <div key={r.label} className="gd-row">
                  <span className="gd-lead">
                    <b>{r.label}</b>
                    {r.elements.map((el) => (
                      <ElTag key={el} el={el} />
                    ))}
                  </span>
                </div>
              ))}
            </div>
            {list(tw.teams)}
          </Sec>
        ))}
        <Sec id="keep-out" title="Keep out last cycle">
          <div className="gd-rows">
            {tower.keepOut.map((k) => (
              <div key={k.element} className="gd-row">
                <span className="gd-lead">
                  <ElTag el={k.element}>{k.element} teams</ElTag>
                </span>
                <p>{k.text}</p>
              </div>
            ))}
          </div>
        </Sec>
      </>
    ) : mode === "wastes" ? (
      <>
        <Sec id="wastes" title="Whimpering Wastes" intro={wastes.teamsLine}>
          <RotationEndedNote target={wastes.nextReset} />
          <div className="gd-rows">
            <ResetRow target={wastes.nextReset} zone="Respawning Waters" start={wastes.resetStart} end={wastes.resetEnd} />
            <div className="gd-row">
              <span className="gd-lead">
                <b>The rotation</b>
              </span>
              <p>{wastes.resetLine}</p>
            </div>
          </div>
        </Sec>
        <Sec id="buffs" title="This reset's big buffs">
          <div className="gd-rows">
            {wastes.tokens.map((t) => (
              <div key={t.name} className="gd-row">
                <span className="gd-lead">
                  <b>{t.name}</b>
                  <span className="gd-tag">Golden Token</span>
                </span>
                <p>{t.text}</p>
              </div>
            ))}
            <div className="gd-row">
              <span className="gd-lead">
                <b>Infinite Torrents</b>
                <span className="gd-tag">Stage effect</span>
              </span>
              <p>{wastes.stageEffect}</p>
            </div>
            <div className="gd-row">
              <span className="gd-lead">
                <b>Harder this reset</b>
                {wastes.harder.elements.map((el) => (
                  <ElTag key={el} el={el} />
                ))}
              </span>
              <p>{wastes.harder.text}</p>
            </div>
          </div>
        </Sec>
        {wastes.halves.map((h, i) => (
          <Sec key={h.name} id={`half-${i + 1}`} title={h.name}>
            {list(h.teams)}
          </Sec>
        ))}
      </>
    ) : (
      <Sec id="budget" title="F2P and budget" intro="Teams built from free and Standard-banner Resonators: strong enough for most content while you save.">
        {list(model.budget)}
      </Sec>
    );

  return (
    <article className="gd tm split">
      <header className="gd-head tm-head split-head">
        <h1>Teams</h1>
        <p className="gd-sub">{sub}</p>
        <div className="tm-modes" role="tablist" aria-label="Team modes" onKeyDown={onKeyDown}>
          {tabs.map((t, i) => (
            <button
              key={t.id}
              id={`tm-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={i === selected}
              aria-controls="tm-panel"
              tabIndex={i === selected ? 0 : -1}
              className="tm-mode"
              onClick={() => pick(i)}
            >
              <span className="tm-mode-name">{t.name}</span>
              <span className="tm-mode-line">{t.line}</span>
            </button>
          ))}
        </div>
        <div className="tm-switch" role="group" aria-label="Which teams to show">
          <button type="button" aria-pressed={!fieldable} onClick={() => setFieldable(false)}>
            With anyone
          </button>
          <button type="button" aria-pressed={fieldable} onClick={() => setFieldable(true)}>
            Teams I can field{rosterOn && <small>{fieldableCount}</small>}
          </button>
        </div>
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

        <div id="tm-panel" className="tm-panel" role="tabpanel" aria-labelledby={`tm-tab-${selected}`}>
          {focusChar && (
            <div className="tm-wrap">
              <p className="tm-focus" style={{ "--tc": elementColor(focusChar.element) } as CSSProperties}>
                <span>
                  Only teams with <b>{focusChar.name}</b>
                </span>
                <button type="button" onClick={() => setFocus(null)} aria-label={`Show every team, not only ${focusChar.name}'s`}>
                  Clear
                </button>
              </p>
            </div>
          )}
          {needRoster ? (
            <div className="tm-wrap">
              <p className="gd-note">
                Mark your roster first: tap the Resonators you own in the index, and this shows only the teams you can field.{" "}
                <a href="#index" className="gd-link" onClick={startRoster}>
                  Go to the index
                </a>
              </p>
            </div>
          ) : (
            panel
          )}
        </div>

        <section className="gd-sec tm-ix-sec" aria-labelledby="index">
          <h2 id="index" tabIndex={-1}>
            Character index
          </h2>
          <p className="gd-intro">
            {editRoster
              ? "Tap every Resonator you own. Your roster stays on this device."
              : "Tap a Resonator to see only their teams. The number is how many teams on this page use them."}
          </p>
          <button type="button" className="tm-pill" aria-pressed={editRoster} onClick={() => setEditRoster((v) => !v)}>
            {editRoster ? "Done marking" : "Mark my roster"}
          </button>
          {byElement.map((g) => (
            <div key={g.el} className="tm-ix-group">
              <h3 className="gd-team-head">
                <ElTag el={g.el} />
              </h3>
              <ul className="tm-index" role="list" data-edit={editRoster ? "" : undefined}>
                {g.chars.map((c) => {
                  const isOwned = owned.has(c.slug);
                  const pressed = editRoster ? isOwned : focus === c.slug;
                  return (
                    <li key={c.slug}>
                      <button
                        type="button"
                        className="gd-face tm-ix nf-focus"
                        aria-pressed={pressed}
                        style={{ "--fc": elementColor(c.element) } as CSSProperties}
                        aria-label={
                          editRoster
                            ? `${c.name}, ${isOwned ? "in your roster" : "not in your roster"}`
                            : `${c.name}, ${c.teamCount} ${c.teamCount === 1 ? "team" : "teams"}. Show only their teams`
                        }
                        onClick={() => {
                          if (editRoster) {
                            toggleOwned(c.slug);
                            return;
                          }
                          const next = focus === c.slug ? null : c.slug;
                          setFocus(next);
                          if (next) document.getElementById("tm-panel")?.scrollIntoView({ behavior: glide() });
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize */}
                        <img src={`/images/chars/${c.slug}.webp`} srcSet={faceSrcSet(`/images/chars/${c.slug}.webp`)} sizes="170px" alt="" width={500} height={500} loading="lazy" decoding="async" draggable={false} />
                        <span className="gd-face-name" aria-hidden="true">
                          {c.name}
                        </span>
                        <span className="tm-ix-n" aria-hidden="true">
                          {c.teamCount}
                        </span>
                        {isOwned && <Tick />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>

        {foot}
      </div>
    </article>
  );
}
