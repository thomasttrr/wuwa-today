import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ResonatorPage from "@/components/characters/ResonatorPage";
import { characterSlugs, getCharacter } from "@/lib/characters";
import { resonatorProps } from "@/lib/resonator-props";
import "../../guide-select.css";
import "./resonator-select.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return characterSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const char = getCharacter(slug);
  if (!char) return { title: "Character not found" };
  const { element, weapon_type: weapon } = char.profile;
  const canonical = { canonical: `/characters/${slug}` };
  // Unreleased Resonators carry no build yet, so their title promises none.
  if (char.build.ranked_weapons.length === 0) {
    return {
      title: `${char.name}: ${element} ${weapon}, unreleased`,
      description: `${char.name} is an unreleased ${element} ${weapon} Resonator coming to Wuthering Waves. The confirmed facts so far, with the full build guide at release.`,
      alternates: canonical,
    };
  }
  return {
    title: `${char.name} build: best weapons, Echoes and teams`,
    description: `${char.name} build guide for Wuthering Waves ${char.game_version}: best weapons, Echo sets, teams and Resonance Chain pull priorities for the ${element} ${weapon}.`,
    alternates: canonical,
  };
}

/** A Resonator's page: the build at a glance, then teams, sequences, farming and the pull verdict. */
export default async function ResonatorRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const props = resonatorProps(slug);
  if (!props) notFound();
  return <ResonatorPage {...props} />;
}
