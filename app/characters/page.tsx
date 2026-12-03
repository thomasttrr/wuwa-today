import type { Metadata } from "next";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import CharactersPage from "@/components/characters/CharactersPage";
import { rosterProps } from "@/lib/characters-props";
import { versionNow } from "@/lib/data";
import "./roster-select.css";

export const metadata: Metadata = pageMeta({
  path: "/characters",
  title: "Wuthering Waves characters and tier list",
  description: `Every Wuthering Waves Resonator by tier for ${versionNow().version}, with builds, teams, sequences, farming and pull advice on each page.`,
});

/** Characters: faces by tier with element chips. The Tier list lives here now. */
export default function CharactersRoute() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Characters", path: "/characters" }])} />
      <CharactersPage {...rosterProps()} />
    </>
  );
}
