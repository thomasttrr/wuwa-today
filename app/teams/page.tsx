import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import Link from "next/link";
import TeamsExplorer from "@/components/TeamsExplorer";
import { buildTeamsModel } from "@/lib/teams";
import { packTeams } from "@/lib/teams-wire";
import "../guide-select.css";
import "./teams-select.css";

export const metadata: Metadata = pageMeta({
  path: "/teams",
  title: "Best Wuthering Waves teams and comps",
  description: "Wuthering Waves team comps: the best teams overall, this reset's Tower and Whimpering Wastes picks, and F2P and budget teams, with how each trio works.",
});

export default function TeamsPage() {
  const model = buildTeamsModel();

  const foot = (
    <>
      <section className="gd-sec" aria-labelledby="guides">
        <h2 id="guides">Endgame guides</h2>
        <div className="gd-rows">
          <Link href="/endstate-matrix" prefetch={false} className="gd-row tm-row-link">
            <span className="gd-lead">
              <b>Endstate Matrix</b>
            </span>
            <p>The boss-rush endgame: phases, the 400-Astrite reward table, Power Circuit buffs and proven teams.</p>
          </Link>
          <Link href="/tower-of-adversity" prefetch={false} className="gd-row tm-row-link">
            <span className="gd-lead">
              <b>Tower of Adversity</b>
            </span>
            <p>The original endgame: the current Hazard Zone cycle, the effects on each tower, the 800-Astrite reward and the best teams.</p>
          </Link>
          <Link href="/whimpering-wastes" prefetch={false} className="gd-row tm-row-link">
            <span className="gd-lead">
              <b>Whimpering Wastes</b>
            </span>
            <p>The score-attack endgame: the current cycle, its Golden Tokens, the 800-Astrite reward table and the best Torrents teams.</p>
          </Link>
        </div>
      </section>
      <div className="gd-foot">
        <p>
          Teams for version {model.version} ({model.versionNote.toLowerCase()}). Each team lists its Main DPS, then Sub-DPS, then Support.
          For builds, weapons and echoes, open a Resonator from their face, or see the{" "}
          <Link href="/characters#tiers" prefetch={false} className="gd-link">
            tier list
          </Link>{" "}
          for who&apos;s worth building.
        </p>
      </div>
    </>
  );

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Teams", path: "/teams" }])} />
      <TeamsExplorer data={packTeams(model)} sub={`Who to field together in ${model.version}, and why each trio works.`} foot={foot} />
    </>
  );
}
