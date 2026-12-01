import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import ObsidianSectionHead from "@/components/ObsidianSectionHead";
import ObsidianToolbar from "@/components/ObsidianToolbar";
import Reveal from "@/components/Reveal";
import UpdatedStamp from "@/components/UpdatedStamp";
import { ECHO_SETS as SETS, type MemberEcho, type EchoSet } from "@/lib/echo-sets";

export const metadata: Metadata = {
  title: "Echo sets guide — Sworn Vigil, Electric Reflection, Tinged Yearning (3.8)",
  description:
    "Wuthering Waves Sonata Effects in 3.8 — Sworn Vigil, Electric Reflection, Tinged Yearning: set bonuses, member echoes, farming spots and who suits each set.",
  alternates: { canonical: "/echo-sets" },
};

interface NewEcho {
  name: string;
  icon: string;
  meta: string;
  skill: string;
}

const NEW_ECHOES: NewEcho[] = [
  {
    name: "Reminiscence: Suhsin the Inevitable",
    icon: "/images/echoes/reminiscence-suhsin-the-inevitable.webp",
    meta: "4-cost · Vigil / Flash",
    skill:
      "Cast to deal Electro DMG. In the main slot it grants the wearer +10% Electro DMG, plus another +10% for 30s after inflicting Electro Flare, gaining Unison, or triggering Unison Response. The main Echo for both new Electro sets — farm it from the Ordinance of the Inevitable weekly boss.",
  },
  {
    name: "Formrender",
    icon: "/images/echoes/formrender.webp",
    meta: "3-cost · Vigil / Flower",
    skill:
      "Summons a Formrender dealing Fusion DMG; the wearer gains +10% Energy Regen while it sits in the main slot. CD 20s. The Energy Regen makes it a quiet support pick, and it is one of the two consensus 3-costs for Sworn Vigil builds.",
  },
  {
    name: "Soulfrayer",
    icon: "/images/echoes/soulfrayer.webp",
    meta: "3-cost · Vigil / Flash",
    skill:
      "Summons a Soulfrayer dealing Electro DMG 3 times. Casting Outro within 15s after summoning grants the incoming Resonator +12% Electro DMG Bonus for 15s. CD 20s. The support main-Echo pick for Electro Flare teams.",
  },
  {
    name: "Skywatch Lancer",
    icon: "/images/echoes/skywatch-lancer.webp",
    meta: "3-cost · Flash / Flower",
    skill:
      "Summons a Skywatch Lancer to attack the target, dealing Aero DMG 6 times. CD 15s. Mostly a set piece for its two Sonatas — and 3.7's new Phantom (shiny) Echo is Skywatch Lancer, for collectors.",
  },
  {
    name: "Jade Nether Serpent",
    icon: "/images/echoes/jade-nether-serpent.webp",
    meta: "1-cost · Vigil",
    skill:
      "Bombards the target with fireballs: five small Fusion DMG hits, then one larger one. CD 8s. A Sworn Vigil 1-cost filler with a fast, cheap skill.",
  },
  {
    name: "Bloomburst Puppet",
    icon: "/images/echoes/bloomburst-puppet.webp",
    meta: "1-cost · Vigil",
    skill:
      "Startles the target with a quick burst of Glacio DMG hits. CD 8s. The other new Sworn Vigil 1-cost; run whichever of the two rolls the better substats.",
  },
];

function MemberChips({ echoes }: { echoes: MemberEcho[] }) {
  return (
    <span
      style={{
        display: "inline-flex",
        flexWrap: "wrap",
        gap: "0.4rem 0.9rem",
        alignItems: "center",
      }}
    >
      {echoes.map((e) => (
        <span
          key={e.name}
          style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
        >
          {e.icon ? (
            <Image
              src={e.icon}
              alt=""
              width={26}
              height={26}
              loading="lazy"
              decoding="async"
              style={{ borderRadius: 6 }}
            />
          ) : null}
          {e.name}
        </span>
      ))}
    </span>
  );
}

function SetCard({ set }: { set: EchoSet }) {
  return (
    <section
      className={set.pillBis ? "og-echo-plate og-echo-plate-bis" : "og-echo-plate"}
      id={`set-${set.id}`}
      aria-label={set.name}
      style={{ scrollMarginTop: "120px" }}
    >
      <div className="og-echo-head" style={{ flexWrap: "wrap" }}>
        <span
          className="og-echo-name"
          style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem" }}
        >
          <Image
            src={set.icon}
            alt=""
            width={34}
            height={34}
            loading="lazy"
            decoding="async"
            style={{ borderRadius: 8 }}
          />
          {set.name}
        </span>
        <span className="og-echo-cost">{set.role}</span>
      </div>
      <p className="og-echo-usage">
        <span
          className={
            set.pillBis ? "og-usage-pill og-usage-bis" : "og-usage-pill og-usage-alt"
          }
        >
          {set.pill}
        </span>
      </p>
      <p>
        <strong>2-pc:</strong> {set.twoPc}
      </p>
      <p>
        <strong>5-pc:</strong> {set.fivePc}
      </p>
      <p>{set.who}</p>
      <p>
        <strong>Member echoes:</strong>
      </p>
      {set.members.map((g) => (
        <p key={g.cost}>
          <strong>{g.cost}:</strong> <MemberChips echoes={g.echoes} />
        </p>
      ))}
      <p>
        <strong>Where to farm:</strong> {set.farm}
      </p>
      <p>
        <strong>Main stats:</strong> {set.stats}
      </p>
    </section>
  );
}

export default function EchoSetsGuide() {
  return (
    <>
      <Link href="/" className="og-back" transitionTypes={["nav-back"]}>
        ← Home
      </Link>

      <PageHero
        kicker="Echo sets · Version 3.8"
        title="The five sets worth farming in 3.8"
        meta={<UpdatedStamp />}
      >
        {"The three newest Sonata Effects — Flower of Tinged Yearning, Heart of Sworn Vigil, and Flash of Electric Reflection — plus the two sets the December 3 reruns run on: Song of Feathered Trace and Wishes of Quiet Snowfall. Every bonus, member echo, and farm route, each fact checked against two or more independent sources. For any other set, each character's build page names the set they want and where it fits."}
      </PageHero>

      <ObsidianToolbar
        label="Jump to a set"
        items={[
          { href: "#set-sworn-vigil", label: "Sworn Vigil" },
          { href: "#set-electric-reflection", label: "Electric Reflection" },
          { href: "#set-tinged-yearning", label: "Tinged Yearning" },
          { href: "#set-feathered-trace", label: "Feathered Trace" },
          { href: "#set-quiet-snowfall", label: "Quiet Snowfall" },
          { href: "#new-echoes", label: "New echoes" },
          { href: "#farming", label: "Farming plan" },
        ]}
      />

      <div className="og-section">
        <Reveal>
          <div className="og-notice" role="note">
            <p>
              <strong>The short version:</strong> farm{" "}
              <strong>Heart of Sworn Vigil</strong> if you run Hsin or Suoming, farm{" "}
              <strong>Flash of Electric Reflection</strong> for the Electro Rover /
              sub-DPS slot in the same teams, and farm{" "}
              <strong>Flower of Tinged Yearning</strong> if you&rsquo;re pulling
              Lily in 3.8 — she&rsquo;s its confirmed Unison healer. All three sets live in the Simulacrum Nexus of
              Mengzhou, unlocked through Main Quest Chapter IV Act IV,
              &ldquo;Simulacrum of the Heart.&rdquo; Pulling on December 3 instead?{" "}
              <strong>Song of Feathered Trace</strong> is the farm for Yangyang:
              Xuanling and Suisui, and <strong>Wishes of Quiet Snowfall</strong>{" "}
              is Hiyuki&rsquo;s — both are covered below.
            </p>
          </div>
        </Reveal>
      </div>

      <div className="og-section">
        <ObsidianSectionHead
          id="sets"
          title="The five sets"
          blurb="Full bonus text, who each set is for, every echo that can roll it, and the stats to keep."
        />
        <div style={{ display: "grid", gap: "0.75rem" }}>
          {SETS.map((s, i) => (
            <Reveal key={s.id} delay={Math.min(i * 60, 180)}>
              <SetCard set={s} />
            </Reveal>
          ))}
        </div>
      </div>

      <div className="og-section" id="new-echoes" style={{ scrollMarginTop: "120px" }}>
        <ObsidianSectionHead
          title="The new echoes, at a glance"
          blurb="3.7 added five new echoes plus a new weekly-boss Reminiscence. Only the main-slot effects matter for builds — the rest are set pieces."
        />
        <div className="og-echo-plates">
          {NEW_ECHOES.map((e, i) => (
            <Reveal key={e.name} delay={Math.min(i * 60, 240)}>
              <div className="og-echo-plate">
                <div className="og-echo-head">
                  <span
                    className="og-echo-name"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.6rem",
                    }}
                  >
                    <Image
                      src={e.icon}
                      alt=""
                      width={34}
                      height={34}
                      loading="lazy"
                      decoding="async"
                      style={{ borderRadius: 8 }}
                    />
                    {e.name}
                  </span>
                </div>
                <p className="og-echo-cost" style={{ marginTop: "0.5rem" }}>
                  {e.meta}
                </p>
                <p>{e.skill}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="og-section" id="farming" style={{ scrollMarginTop: "120px" }}>
        <ObsidianSectionHead
          title="The farming plan"
          blurb="Two regions feed all five sets. Spend Waveplates in this order."
        />
        <Reveal>
          <div className="og-stat-panel">
            <ul className="og-q-list">
              <li>
                <strong>Heart of Flames Tacet Field</strong> (Simulacrum Nexus) —
                drops both Electro sets. This is the default daily farm for anyone
                building Hsin, Suoming, or Electro Rover.
              </li>
              <li>
                <strong>Ordinance of the Inevitable</strong> (weekly boss) — the
                only source of Reminiscence: Suhsin the Inevitable, the 4-cost
                both Electro sets want. Three claims a week; start immediately,
                it is the real bottleneck.
              </li>
              <li>
                <strong>Simulacrum Nexus Tacet Discord Nest</strong> — free daily
                echo hunting (up to 90 a day, no Waveplates) across Mengzhou&rsquo;s
                Sonata Effects. Slower per set, but it costs nothing.
              </li>
              <li>
                <strong>Heart of Stillness Tacet Field</strong> — Flower of Tinged
                Yearning&rsquo;s field. The farm if you&rsquo;re building
                Lily; otherwise your Waveplates are worth more in Heart of Flames.
              </li>
              <li>
                <strong>Eastern Xuan Peaks + Western Fang Peaks Tacet Fields</strong>{" "}
                (Mengzhou) — Song of Feathered Trace. The December 3 pre-farm for
                Xuanling and Suisui; Suisui wants Energy Regen rolls above all.
              </li>
              <li>
                <strong>Mount Gjallar Tacet Field</strong> (Lahai-Roi) — Wishes of
                Quiet Snowfall for Hiyuki and Lucilla. It shares the field with
                Reel of Spliced Memories, so expect split drops.
              </li>
              <li>
                <strong>Chord Cleansing, Dec 14–21</strong> — the recurring event
                doubles Tacet Field echo drops for a week. If you can wait, it
                is the cheapest window to finish both Electro sets and Flower.
              </li>
            </ul>
          </div>
        </Reveal>
        <p className="og-echo-note">
          Echoes roll their Sonata from the set list above when they drop, so a
          member echo found in the overworld can land on either of its two
          Sonatas — Tacet Fields are how you aim at one set specifically.
        </p>
      </div>

      <p className="og-version-note">
        Set bonuses, member lists, and farm routes verified against the official
        Version 3.7 patch notes, Game8&rsquo;s Sonata Effect pages, the Wuthering
        Waves Wiki, EnjoyGM&rsquo;s 3.7 echo sets guide, Mone&rsquo;s 3.7 echoes
        guide, and Prydwen&rsquo;s echo database. Song of Feathered Trace and
        Wishes of Quiet Snowfall were verified against Game8&rsquo;s Sonata
        pages and the Wuthering Waves Wiki on November 13, 2026 — one conflict
        resolved on the way in: Feathered Trace&rsquo;s Heavy Attack bonus is
        +35% (the Wiki and three guides); Game8&rsquo;s 25% figure is the
        outlier — see the{" "}
        <Link href="/characters/hsin">Hsin</Link> and{" "}
        <Link href="/characters/suoming">Suoming</Link> build pages for the
        per-character versions of these recommendations. Flower of Tinged
        Yearning&rsquo;s user is Lily (3.8); her build numbers here were
        checked against her live build at the 3.8 launch.
      </p>
    </>
  );
}
