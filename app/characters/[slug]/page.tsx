import { ViewTransition, type CSSProperties, type ReactNode } from "react";
import ElementTheme from "@/components/ElementTheme";
import { MorphLanding } from "@/components/CharMorph";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { echoGuideHref } from "@/lib/echo-guide";
import Reveal from "@/components/Reveal";
import CopyButton from "@/components/CopyButton";
import ObsidianSectionHead from "@/components/ObsidianSectionHead";
import ObsidianToolbar from "@/components/ObsidianToolbar";
import ObsidianSequences from "@/components/ObsidianSequences";
import ObsidianTeamCard from "@/components/ObsidianTeamCard";
import PlainWordsBox from "@/components/PlainWordsBox";
import { MaterialRows } from "@/components/MaterialTable";
import type { MaterialEntry } from "@/lib/character-schema";
import {
  characterSlugs,
  getCharacter,
  isPreRelease,
  prevNextCharacter,
  type CharacterRecordLoose,
  type EchoSetLoose,
  type RankedWeapon,
} from "@/lib/characters";
import { elementColor } from "@/lib/elements";
import { banners, statusFromDates } from "@/lib/data";
import { getPrefarmGuide } from "@/lib/prefarm";
import { tierFor } from "@/lib/tiers";
import rendersData from "@/data/renders.json";
import "./detail.css";

export const dynamicParams = false;

interface RenderEntry {
  width: number;
  height: number;
  sizes: { file: string; w: number; h: number }[];
}

export function generateStaticParams() {
  return characterSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const char = getCharacter(slug);
  if (!char) return { title: "Character not found" };
  const p = char.profile;
  // Pre-release pages carry no build yet, so their search title must not
  // promise one — the full build-guide title returns at launch, when the
  // pre-release flags clear.
  if (isPreRelease(char)) {
    return {
      title: `${char.name} — ${p.element} ${p.weapon_type}, unreleased`,
      description:
        `${char.name} is an unreleased ${p.element} ${p.weapon_type} Resonator ` +
        `coming to Wuthering Waves. The confirmed facts so far — the full ` +
        `build guide follows at release.`,
      alternates: { canonical: `/characters/${slug}` },
    };
  }
  return {
    title: `${char.name} build guide — best weapons, echoes & teams`,
    description:
      `${char.name} build guide for Wuthering Waves ${char.game_version}: ` +
      `best weapons, echo sets, teams, and Resonance Chain sequence pull ` +
      `priorities for the ${p.element} ${p.weapon_type}.`,
    alternates: { canonical: `/characters/${slug}` },
  };
}

/** Small honest caveat for uncertain / pre-release sections. */
/**
 * "3.7-phase-2" → "Version 3.7 Phase 2 (ended) · "; internal ids like
 * "no-active-banner" are hidden. The state is read from the banner's dates at
 * build time, so a verdict for a past banner never reads as if it is live.
 */
function bannerLabel(id: string | null | undefined): string {
  const m = id?.match(/^(\d+\.\d+)-phase-(\d+)$/);
  if (!m) return "";
  const b = banners.find((x) => x.id === id);
  const state = b ? statusFromDates(b) : null;
  const tag = state === "ended" ? " (ended)" : state === "active" ? " (live now)" : state === "upcoming" ? " (upcoming)" : "";
  return `Version ${m[1]} Phase ${m[2]}${tag} · `;
}

function Caveat({ children }: { children: ReactNode }) {
  return (
    <p className="og-caveat" role="note">
      {children}
    </p>
  );
}

function MaterialsSection({
  materials,
}: {
  materials: NonNullable<CharacterRecordLoose["materials"]>;
}) {
  const groups: { title: string; entries: MaterialEntry[] }[] = [
    { title: "Ascension 0 → 90", entries: materials.ascension },
    { title: "Forte — full tree", entries: materials.forte },
  ];
  return (
    <div className="og-materials">
      {groups.map((g) => (
        <div key={g.title} className="og-materials-group">
          <h3 className="og-sub-h">{g.title}</h3>
          <ol className="og-materials-list">
            <MaterialRows entries={g.entries} />
          </ol>
        </div>
      ))}
      {materials.note && <Caveat>{materials.note}</Caveat>}
    </div>
  );
}

function WeaponPlate({ weapon, bis }: { weapon: RankedWeapon; bis: boolean }) {
  return (
    <li className={bis ? "og-weapon og-weapon-bis" : "og-weapon"}>
      <span className="og-weapon-rank" aria-label={`Rank ${weapon.rank}`}>
        {String(weapon.rank).padStart(2, "0")}
      </span>
      {weapon.icon ? (
        <Image
          src={weapon.icon}
          alt={`${weapon.name} icon`}
          width={64}
          height={64}
          className="og-weapon-icon"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <span className="og-weapon-icon" aria-hidden="true" />
      )}
      <div className="og-weapon-main">
        <div className="og-weapon-head">
          <span className="og-weapon-name">{weapon.name}</span>
          {bis && <span className="og-bis-pill">Best</span>}
          {weapon.signature && <span className="og-sig">Signature</span>}
          <span className="og-stars" aria-label={`${weapon.rarity} star`}>
            {"★".repeat(weapon.rarity)}
          </span>
        </div>
        <p className="og-weapon-note">{weapon.note}</p>
      </div>
    </li>
  );
}

/** Echo-set icon files, mapped by exact display name (never naive slugifying:
 *  apostrophes are dropped in flamewings-shadow and heart-of-evils-purge).
 *  One file per distinct sonata. Source: echo-set-images-table.md. */
const ECHO_SET_ICONS: Record<string, string> = {
  "Moonlit Clouds": "moonlit-clouds",
  "Lingering Tunes": "lingering-tunes",
  "Rejuvenating Glow": "rejuvenating-glow",
  "Sierra Gale": "sierra-gale",
  "Void Thunder": "void-thunder",
  "Molten Rift": "molten-rift",
  "Celestial Light": "celestial-light",
  "Empyrean Anthem": "empyrean-anthem",
  "Freezing Frost": "freezing-frost",
  "Gusts of Welkin": "gusts-of-welkin",
  "Midnight Veil": "midnight-veil",
  "Crown of Valor": "crown-of-valor",
  "Eternal Radiance": "eternal-radiance",
  "Flash of Electric Reflection": "flash-of-electric-reflection",
  "Flower of Tinged Yearning": "flower-of-tinged-yearning",
  "Havoc Eclipse": "havoc-eclipse",
  "Rite of Gilded Revelation": "rite-of-gilded-revelation",
  "Windward Pilgrimage": "windward-pilgrimage",
  "Flaming Clawprint": "flaming-clawprint",
  "Frosty Resolve": "frosty-resolve",
  "Heart of Sworn Vigil": "heart-of-sworn-vigil",
  "Pact of Neonlight Leap": "pact-of-neonlight-leap",
  "Reel of Spliced Memories": "reel-of-spliced-memories",
  "Shadow of Shattered Dreams": "shadow-of-shattered-dreams",
  "Song of Feathered Trace": "song-of-feathered-trace",
  "Wishes of Quiet Snowfall": "wishes-of-quiet-snowfall",
  "Chromatic Foam": "chromatic-foam",
  "Dream of the Lost": "dream-of-the-lost",
  "Flamewing's Shadow": "flamewings-shadow",
  "Halo of Starry Radiance": "halo-of-starry-radiance",
  "Heart of Evil's Purge": "heart-of-evils-purge",
  "Lamp of Nether Road": "lamp-of-nether-road",
  "Law of Harmony": "law-of-harmony",
  "Sound of True Name": "sound-of-true-name",
  "Thread of Severed Fate": "thread-of-severed-fate",
  "Tidebreaking Courage": "tidebreaking-courage",
  "Trailblazing Star": "trailblazing-star",
};

/**
 * Icons for one echo plate, in name order. Split plates ("A + B", including
 * 3-component plates) yield every component icon, joined by "+". Either-or
 * plates ("A or B") yield every NAMED component icon, joined by "or" — a
 * generic fragment (e.g. "mixed 2-pc Electro + 2-pc ATK", "Energy Regen")
 * has no map entry and is dropped, never invented. Note-level alternative
 * mentions are never parsed: only the plate's own name is. Unmapped sets
 * yield no icons, so the plate renders exactly as today.
 */
function echoSetIcons(name: string): { files: string[]; joiner: string } {
  const separator = name.includes(" or ") ? " or " : " + ";
  const joiner = separator === " or " ? "or" : "+";
  const files = separator
    ? name
        .split(separator)
        .map((part) => part.trim().replace(/\s*\([^)]*\)\s*$/, ""))
        .map((part) => ECHO_SET_ICONS[part])
        .filter((file): file is string => Boolean(file))
    : [];
  const single = ECHO_SET_ICONS[name.trim().replace(/\s*\([^)]*\)\s*$/, "")];
  return { files: files.length > 0 ? files : single ? [single] : [], joiner };
}

function EchoPlate({ set }: { set: EchoSetLoose }) {
  const bis = set.usage === "best-in-slot";
  const { files: iconFiles, joiner } = echoSetIcons(set.name);
  return (
    <div className={bis ? "og-echo-plate og-echo-plate-bis" : "og-echo-plate"}>
      <div className="og-echo-head">
        <span className="og-echo-name">
          {iconFiles.map((file, i) => (
            <span key={file} style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem" }}>
              {i > 0 && <span aria-hidden="true">{joiner}</span>}
              <Image
                src={`/images/echoes/${file}.webp`}
                alt=""
                width={34}
                height={34}
                loading="lazy"
                decoding="async"
                style={{ borderRadius: 8, flex: "none" }}
              />
            </span>
          ))}
          {echoGuideHref(set.name) ? <Link href={echoGuideHref(set.name)!}>{set.name}</Link> : set.name}
        </span>
        <span className="og-echo-cost">{set.pieces}</span>
      </div>
      <p className="og-echo-usage">
        <span className={bis ? "og-usage-pill og-usage-bis" : "og-usage-pill og-usage-alt"}>
          {set.usage}
        </span>
      </p>
      {set.main_echo ? (
        <p>
          <strong>Main Echo:</strong> {set.main_echo}
        </p>
      ) : null}
      <p>{set.note}</p>
    </div>
  );
}

/** Honest ordinal ranks — fixed widths, never fake percentages. */
const BAR_WIDTHS = [100, 82, 64, 46, 28];

/**
 * Plain-text build summary for the "Copy build" button. Composed only of
 * fields already rendered on this page: name, element/weapon, signature
 * weapon, top-3 weapons, echo set, main-stat priorities, recommended team.
 */
function buildSummaryText(char: CharacterRecordLoose): string {
  const p = char.profile;
  const build = char.build;
  const signature = build.ranked_weapons.find((w) => w.signature);
  const topWeapons = build.ranked_weapons.slice(0, 3);
  const bisSet = build.echo_sets.find((s) => s.usage === "best-in-slot");
  // No single best set (the build note splits the pick by team): name both
  // sets instead of crowning whichever happens to be listed first.
  const echoSet =
    bisSet ??
    (build.echo_set_note && build.echo_sets.length > 1
      ? {
          name: build.echo_sets.map((s) => s.name).join(" or "),
          pieces: "5-piece — pick by team",
          usage: "by team",
          note: "",
        }
      : build.echo_sets[0]);
  const team = char.teams[0];

  const lines = [
    `${char.name} — build summary (WuWa Today)`,
    `${p.element} · ${p.weapon_type} · ${p.rarity}★`,
    "",
    `Signature weapon: ${signature ? `${signature.name} (${signature.rarity}★)` : "none listed"}`,
    "Top weapons:",
    ...topWeapons.map((w) => `  ${w.rank}. ${w.name} (${w.rarity}★)`),
    echoSet
      ? `Echo set: ${echoSet.name} (${echoSet.pieces})${echoSet.main_echo ? ` — main Echo: ${echoSet.main_echo}` : ""}`
      : "Echo set: none listed",
    "Stat priorities:",
    ...build.stat_priorities.map((sp) => `  - ${sp.piece}: ${sp.main_stat}`),
    team
      ? `Recommended team: ${team.name} — ${team.members.map((m) => m.name).join(", ")}`
      : "Recommended team: none listed",
  ];
  return lines.join("\n");
}

export default async function CharacterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const char = getCharacter(slug);
  if (!char) {
    return (
      <>
        <Link href="/characters" className="og-back" transitionTypes={["nav-back"]}>
          ← Characters
        </Link>
        <h1 className="og-display">Character not found</h1>
      </>
    );
  }

  const p = char.profile;
  const build = char.build;
  const el = elementColor(p.element);
  const preRelease = isPreRelease(char);
  const tier = char.tier_badge;
  const { prev, next } = prevNextCharacter(slug);
  const tiers = tierFor(slug);
  // An entry with no sizes has nothing to draw: use the portrait hero instead.
  const entry = (rendersData.renders as Record<string, RenderEntry>)[slug];
  const render = entry && entry.sizes.length > 0 ? entry : null;

  const visibleWeapons = build.ranked_weapons.slice(0, 4);
  const extraWeapons = build.ranked_weapons.slice(4);
  /* Echo cost tiles: the digits of the first layout in cost_layout
     ("4-3-3-1-1", "43311 (Glow) / 34311 (Flower)"). Anything that does
     not parse to exactly five slot costs (empty, "not yet known")
     renders no tiles — the code line above the tiles still shows. */
  const costDigits = build.cost_layout.split("/")[0].match(/\d/g) ?? [];

  return (
    <>
      <Link href="/characters" className="og-back" transitionTypes={["nav-back"]}>
        ← Characters
      </Link>

      {/* Hero: portrait plate, name, verdict, a readout strip of the numbers
          people come for, and the two actions they take next. Tiers come
          from the tier list (lib/tiers) so every page agrees. */}
      <ViewTransition name={`char-${slug}`} share="vt-card">
      <header
        className={render ? "cx-hero cx-hero-render" : "cx-hero"}
        style={{ "--el": el } as CSSProperties}
      >
        <ElementTheme color={el} />
        <MorphLanding />
        {render ? (
          <>
            <span className="cx-rings" aria-hidden="true" />
            {/* Pairs with the home hero art: the render glides into place. */}
            <ViewTransition name={`fig-${slug}`} share="vt-fig" default="none">
            <div
              className={render.width > render.height ? "cx-render cx-render-wide" : "cx-render"}
              style={
                {
                  "--cap": `${Math.round(render.height / 2)}px`,
                  "--ar": `${render.width} / ${render.height}`,
                  "--arn": (render.width / render.height).toFixed(3),
                } as CSSProperties
              }
            >
              <>
                {/* eslint-disable-next-line @next/next/no-img-element -- trimmed full-body render; srcset of true downscales, static export is unoptimized. */}
                <img
                  src={render.sizes[render.sizes.length - 1].file}
                  srcSet={render.sizes.map((z) => `${z.file} ${z.w}w`).join(", ")}
                  sizes="(max-width: 860px) 80vw, 560px"
                  width={render.width}
                  height={render.height}
                  alt={`Official full-body art of ${char.name}`}
                  fetchPriority="high"
                  decoding="async"
                />
              </>
            </div>
            </ViewTransition>
            <span className="cx-credit">Art: Kuro Games</span>
          </>
        ) : (
          <div className="cx-art">
            <Image
              src={p.portrait_url}
              alt={`${char.name} portrait`}
              width={500}
              height={500}
              priority
              decoding="async"
            />
            <span className={`cx-rarity cx-r${p.rarity}`} aria-hidden="true" />
          </div>
        )}
        <div className="cx-main">
          <p className="rs-kicker">
            {p.element} · {p.weapon_type} · {p.rarity}★
          </p>
          <h1
            className="cx-name"
            style={{ "--len": Math.max(...char.name.split(" ").map((w) => w.length)) } as CSSProperties}
          >
            {char.name}
          </h1>
          <p className="cx-verdict">{char.pull_verdict.verdict_label}</p>
          {p.role_note && <p className="cx-note">{p.role_note}</p>}
          <dl className="cx-stats">
            <div className="cx-stat-tier">
              <dt>Our tier</dt>
              <dd>{tiers.ours ? tiers.ours.tier : preRelease ? "Pre-release" : "Not ranked"}</dd>
              {tiers.ours && <small>{tiers.ours.label}</small>}
            </div>
            <div>
              <dt>Community · ToA</dt>
              <dd>{tiers.community ? tiers.community.split(" ")[0] : "Not ranked"}</dd>
              {tiers.community && <small>{tiers.community.split(" ").slice(1).join(" ")}</small>}
            </div>
            <div>
              <dt>Role</dt>
              <dd>{p.role}</dd>
            </div>
            <div>
              <dt>Rarity</dt>
              <dd className={`cx-stars cx-r${p.rarity}`}>{"★".repeat(p.rarity)}</dd>
            </div>
          </dl>
          <div className="cx-actions">
            <CopyButton
              text={buildSummaryText(char)}
              buttonLabel="Copy build"
              label={`Copy ${char.name} build summary`}
            />
            {getPrefarmGuide(slug) && char.materials && (
              <a href="#farming" className="rs-btn">
                Pre-farm guide
              </a>
            )}
            <Link href="/characters#tiers" className="rs-btn">
              Tier list
            </Link>
          </div>
          {tier?.uncertain_or_prerelease && !preRelease && (
            <Caveat>Tier sources disagree — treat this placement as approximate.</Caveat>
          )}
        </div>
      </header>
      </ViewTransition>

      <ObsidianToolbar
        label="On this page"
        items={[
          { href: "#plain-words", label: "In plain words" },
          { href: "#build", label: "Build" },
          ...(char.sequences
            ? [{ href: "#resonance-chain", label: "Resonance Chain" }]
            : []),
          ...(char.materials
            ? [{ href: "#farming", label: "Farming" }]
            : []),
          { href: "#teams", label: "Teams" },
          { href: "#pull-verdict", label: "Pull verdict" },
        ]}
      />

      {/* At a glance: the answers people come for, before the long read.
          Every value is the first entry of a section below (same fields
          as the Copy build summary), so the two can never disagree. */}
      {(() => {
        const bestWeapon = build.ranked_weapons[0];
        const bisSet = build.echo_sets.find((s) => s.usage === "best-in-slot");
        // No single best set (the build note splits the pick by team):
        // name both sets instead of crowning the first-listed one.
        const bestSet =
          bisSet ??
          (build.echo_set_note && build.echo_sets.length > 1
            ? {
                name: build.echo_sets.map((s) => s.name).join(" or "),
                pieces: "5-piece — pick by team",
                usage: "by team",
                note: "",
              }
            : build.echo_sets[0]);
        const bestTeam = char.teams[0];
        const setHref = bestSet ? echoGuideHref(bestSet.name) : null;
        return (
          <section className="cx-glance" aria-labelledby="glance-h">
            <h2 id="glance-h" className="cx-glance-h">At a glance</h2>
            <dl>
              {bestWeapon && (
                <div>
                  <dt>Best weapon</dt>
                  <dd>{bestWeapon.name} <span className="cx-glance-sub">{bestWeapon.rarity}★</span></dd>
                </div>
              )}
              {bestSet && (
                <div>
                  <dt>Echo set</dt>
                  <dd>
                    {setHref ? <Link href={setHref}>{bestSet.name}</Link> : bestSet.name}{" "}
                    <span className="cx-glance-sub">{bestSet.pieces}</span>
                  </dd>
                </div>
              )}
              {bestTeam && (
                <div>
                  <dt>Top team</dt>
                  <dd>{bestTeam.members.map((m) => m.name).join(" · ")}</dd>
                </div>
              )}
              {char.pull_verdict?.verdict_label && (
                <div>
                  <dt>Pull verdict</dt>
                  <dd>
                    {char.pull_verdict.verdict_label}{" "}
                    <a href="#pull-verdict" className="cx-glance-more">Full verdict ↓</a>
                  </dd>
                </div>
              )}
            </dl>
          </section>
        );
      })()}

      {preRelease && (
        <Reveal>
          <div className="og-notice" role="note">
            <p>
              <strong>Pre-release data.</strong> {char.name} hasn&apos;t launched
              yet — anything below is based on pre-release information and may
              change at launch.
            </p>
          </div>
        </Reveal>
      )}

      {/* Build in plain words */}
      <section className="og-section" aria-label="Build in plain words">
        <ObsidianSectionHead
          id="plain-words"
          title="Build in plain words"
          blurb="The same build as below, with no jargon."
        />
        <Reveal>
          <PlainWordsBox char={char} />
        </Reveal>
      </section>

      {/* Build */}
      <section className="og-section" aria-label="Build">
        <ObsidianSectionHead id="build" title="Build" blurb={build.fast_path} />
        <div style={{ display: "flex", justifyContent: "flex-end", margin: "0 0 1rem" }}>
          <CopyButton
            text={buildSummaryText(char)}
            buttonLabel="Copy build"
            label={`Copy ${char.name} build summary`}
          />
        </div>
        <div>
          {build.uncertain_or_prerelease && !preRelease && (
            <Caveat>Some build details are uncertain — check the source guides.</Caveat>
          )}

          <Reveal>
            <h3 className="og-sub-h">Weapons</h3>
            <ol className="og-weapons">
              {visibleWeapons.map((w) => (
                <WeaponPlate key={w.rank} weapon={w} bis={w.rank === 1} />
              ))}
            </ol>
            {extraWeapons.length > 0 && (
              <details className="og-showmore">
                <summary>Show all {build.ranked_weapons.length} ranked weapons</summary>
                <ol className="og-weapons">
                  {extraWeapons.map((w) => (
                    <WeaponPlate key={w.rank} weapon={w} bis={false} />
                  ))}
                </ol>
              </details>
            )}
          </Reveal>

          <Reveal>
            <h3 className="og-sub-h">Echo sets</h3>
            <p className="og-mono-line">Cost layout: {build.cost_layout}</p>
            {costDigits.length === 5 && (
              <ul className="cx-cost-tiles" aria-hidden="true">
                {costDigits.map((d, i) => (
                  <li key={i} className="cx-cost-tile">
                    <span className="cx-cost-num">{d}</span>
                    <span className="cx-cost-word">cost</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="og-echo-plates">
              {build.echo_sets.map((s) => (
                <EchoPlate key={s.name} set={s} />
              ))}
            </div>
            {build.echo_set_note ? (
              <p className="og-echo-note">{build.echo_set_note}</p>
            ) : null}
          </Reveal>

          <Reveal>
            <h3 className="og-sub-h">Stat priorities</h3>
            <div className="og-stat-panel">
              <ul className="og-stat-bars">
                {build.stat_priorities.map((sp, i) => (
                  <li key={`${sp.piece}-${i}`}>
                    <div className="og-stat-head">
                      <span className="og-stat-label">
                        <strong>{sp.piece}</strong> · {sp.main_stat}
                      </span>
                      <span className="og-stat-rank">Priority {i + 1}</span>
                    </div>
                    <div className="og-stat-track" aria-hidden="true">
                      <div
                        className="og-stat-fill"
                        style={{ "--w": `${BAR_WIDTHS[i] ?? 28}%` } as CSSProperties}
                      />
                    </div>
                    {(sp.alternates?.length || sp.note) && (
                      <p className="og-stat-note">
                        {sp.alternates?.length ? (
                          <>
                            Also: <span className="og-stat-alt">{sp.alternates.join(" / ")}</span>
                            {sp.note ? " — " : ""}
                          </>
                        ) : null}
                        {sp.note}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal>
            <h3 className="og-sub-h">Substats</h3>
            <ol className="og-substats">
              {build.substat_priority.map((s, i) => (
                <li key={s} className="og-substat">
                  <span className="og-sub-rank">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <p className="og-er">
              Energy Regen target: <strong>{build.energy_regen_target}</strong>
            </p>
          </Reveal>
        </div>
      </section>

      {/* Resonance Chain */}
      {char.sequences && (
        <section className="og-section" aria-label="Resonance Chain">
          <ObsidianSectionHead
            id="resonance-chain"
            title="Resonance chain"
            blurb={char.sequences.verdict}
          />
          <Reveal>
            <ObsidianSequences sequences={char.sequences} />
          </Reveal>
        </section>
      )}

      {/* Pre-farm materials */}
      {char.materials && (
        <section className="og-section" aria-label="Pre-farm materials">
          <ObsidianSectionHead
            id="farming"
            title="Farming"
            blurb="Ascension + forte costs with farm locations."
          />
          <Reveal>
            <MaterialsSection materials={char.materials} />
          </Reveal>
        </section>
      )}

      {/* Teams */}
      <section className="og-section" aria-label="Teams">
        <ObsidianSectionHead id="teams" title="Teams" blurb="Tested comps with rotations." />
        {char.teams.map((team, i) => (
          <Reveal key={team.name}>
            <ObsidianTeamCard team={team} first={i === 0} />
          </Reveal>
        ))}
        <div>
          {char.teams_meta.note && <Caveat>{char.teams_meta.note}</Caveat>}
          {char.teams_meta.uncertain_or_prerelease && !preRelease && !char.teams_meta.note && (
            <Caveat>Team data is provisional — sources differ on the best comps.</Caveat>
          )}
          {preRelease && (
            <Caveat>Team comps are pre-release theorycraft — unconfirmed until launch.</Caveat>
          )}
        </div>
      </section>

      {/* Pull verdict */}
      <section className="og-section" aria-label="Pull verdict">
        <ObsidianSectionHead id="pull-verdict" title="Pull verdict" />
        <Reveal>
          <div className="og-verdict-card">
            <p className="og-verdict-kicker">Pull verdict</p>
            <span className="og-verdict-label">{char.pull_verdict.verdict_label}</span>
            <p className="og-verdict-text">{char.pull_verdict.verdict}</p>
            <p className="og-verdict-meta">
              {bannerLabel(char.pull_verdict.banner_id)}
              Published {char.pull_verdict.published_at}
            </p>
            {char.pull_verdict.uncertain_or_prerelease && !preRelease && (
              <Caveat>This verdict is based on uncertain or incomplete data.</Caveat>
            )}
          </div>
        </Reveal>
      </section>

      <p className="og-version-note">
        Data current as of game version {char.game_version}.
      </p>

      {/* Prev / next */}
      <nav className="og-prevnext" aria-label="More characters">
        {prev ? (
          <Link href={`/characters/${prev.slug}`} transitionTypes={["nav-left"]}>
            <span className="og-pn-dir" aria-hidden="true">‹</span>
            <Image
              src={prev.profile.portrait_url}
              alt={`${prev.name} portrait`}
              width={128}
              height={128}
              loading="lazy"
              decoding="async"
            />
            <span className="og-pn-text">
              <span className="og-pn-label">Previous</span>
              <span className="og-pn-name">{prev.name}</span>
            </span>
          </Link>
        ) : (
          <span className="og-pn-spacer" aria-hidden="true" />
        )}
        {next ? (
          <Link href={`/characters/${next.slug}`} className="og-pn-next" transitionTypes={["nav-right"]}>
            <span className="og-pn-text">
              <span className="og-pn-label">Next</span>
              <span className="og-pn-name">{next.name}</span>
            </span>
            <Image
              src={next.profile.portrait_url}
              alt={`${next.name} portrait`}
              width={128}
              height={128}
              loading="lazy"
              decoding="async"
            />
            <span className="og-pn-dir" aria-hidden="true">›</span>
          </Link>
        ) : (
          <span className="og-pn-spacer" aria-hidden="true" />
        )}
      </nav>
    </>
  );
}
