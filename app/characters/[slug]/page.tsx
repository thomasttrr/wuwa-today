import type { Metadata } from "next";
import { notFound } from "next/navigation";
import fs from "node:fs";
import path from "node:path";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import ResonatorPage from "@/components/characters/ResonatorPage";
import { characterSlugs, getCharacter } from "@/lib/characters";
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
  const base = { path: `/characters/${slug}`, image: shareImage(char.profile.portrait_url) };
  // Unreleased Resonators carry no build yet, so their title promises none.
  if (char.build.ranked_weapons.length === 0) {
    return pageMeta({
      ...base,
      title: `${char.name}: ${element} ${weapon}, unreleased`,
      description: `${char.name} is an unreleased ${element} ${weapon} Resonator coming to Wuthering Waves. The confirmed facts so far, with the full build at release.`,
    });
  }
  return pageMeta({
    ...base,
    title: `${char.name} build: weapons, Echoes, teams`,
    description: `${char.name} build for Wuthering Waves ${char.game_version}: best weapons, Echo sets, teams and Resonance Chain priorities for the ${element} ${weapon}.`,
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
