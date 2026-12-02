import type { Metadata } from "next";
import CharactersPage from "@/components/characters/CharactersPage";
import { rosterProps } from "@/lib/characters-props";
import { versionNow } from "@/lib/data";
import "./roster-select.css";

export const metadata: Metadata = {
  title: "Characters and tier list",
  description: `Every Wuthering Waves Resonator by tier for ${versionNow().version}, with builds, teams, sequences, farming and pull advice on each page.`,
  alternates: { canonical: "/characters" },
};

/** Characters: faces by tier with element chips. The Tier list lives here now. */
export default function CharactersRoute() {
  return <CharactersPage {...rosterProps()} />;
}
