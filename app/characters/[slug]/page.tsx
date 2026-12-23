import type { Metadata } from "next";
import { notFound } from "next/navigation";
import fs from "node:fs";
import path from "node:path";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import ResonatorPage from "@/components/characters/ResonatorPage";
import { characterSlugs, getCharacter } from "@/lib/characters";
import { banners, BUILD_NOW } from "@/lib/data";
import { resonatorProps } from "@/lib/resonator-props";
import "../../guide-select.css";
import "./resonator-select.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return characterSlugs().map((slug) => ({ slug }));
}

/** The portrait as the share card, when the file ships in public/. */
function shareImage(url: string | undefined): string | undefined {
  return url && fs.existsSync(path.join(process.cwd(), "public", url)) ? url : undefined;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const char = getCharacter(slug);
  if (!char) return { title: "Character not found" };
  const { element, weapon_type: weapon } = char.profile;
  const base = { path: `/characters/${slug}`, image: shareImage(char.profile.portrait_url), imageAlt: `${char.name} icon` };
  // No build yet promises none in the title, but a Resonator whose banner
  // has started is live, not unreleased (Anna at the 4.0 flip).
  if (char.build.ranked_weapons.length === 0) {
    const banner = banners.find((b) => b.id === char.pull_verdict.banner_id);
    if (banner && Date.parse(banner.startsAt) <= BUILD_NOW) {
      return pageMeta({
        ...base,
        title: `${char.name}: ${element} ${weapon}, on the banner now`,
        description: `${char.name} is a live ${element} ${weapon} Resonator in Wuthering Waves ${char.game_version}, on the banner now. The confirmed facts so far, with the full build to follow.`,
      });
    }
    return pageMeta({
      ...base,
      title: `${char.name}: ${element} ${weapon}, unreleased`,
      description: `${char.name} is an unreleased ${element} ${weapon} Resonator coming to Wuthering Waves. The confirmed facts so far, with the full build at release.`,
    });
  }
  return pageMeta({
    ...base,
    title: `${char.name} build: weapons, Echoes, teams`,
    description: `${char.name} build: best weapons, Echo sets, teams and Resonance Chain priorities for the ${element} ${weapon} in Wuthering Waves.`,
  });
}

/** A Resonator's page: the build at a glance, then teams, sequences, farming and the pull verdict. */
export default async function ResonatorRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const props = resonatorProps(slug);
  if (!props) notFound();
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Characters", path: "/characters" }, { name: props.name, path: `/characters/${slug}` }])} />
      <ResonatorPage {...props} />
    </>
  );
}
