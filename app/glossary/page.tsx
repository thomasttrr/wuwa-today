import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { GLOSSARY, termSlug } from "@/lib/glossary";

export function generateMetadata(): Metadata {
  return {
    title: "Wuthering Waves glossary — build words in plain words",
    description:
      "Every Wuthering Waves build word explained in plain words: DPS, Crit, Echo sets, Forte, Resonance Chain, BiS and more — short everyday sentences, no jargon.",
    alternates: { canonical: "/glossary" },
  };
}

function Group({ title, terms }: { title: string; terms: [string, string][] }) {
  return (
    <>
      <h3 className="og-sub-h">{title}</h3>
      {terms.map(([term, def]) => (
        <p key={term} id={`term-${termSlug(term)}`} className="og-gloss-term">
          <strong>{term}.</strong> {def}
        </p>
      ))}
    </>
  );
}

export default function GlossaryPage() {
  return (
    <>
      <Link href="/characters" className="og-back" transitionTypes={["nav-back"]}>
        ← Characters
      </Link>

      <PageHero kicker="Glossary" title="Plain words">
        Every build word on this site, explained the way you would explain it
        to someone who has never played.
      </PageHero>

      <section className="og-section" id="glossary" aria-label="Plain-words glossary">
        {GLOSSARY.map((g) => (
          <Group key={g.title} title={g.title} terms={g.terms} />
        ))}
      </section>
    </>
  );
}
