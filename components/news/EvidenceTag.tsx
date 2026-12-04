import { NEWS_TAGS, type NewsTag } from "@/lib/news";

/** A tag's signal bars: its strength out of 5. */
export function EvidenceBars({ tag }: { tag: NewsTag }) {
  const { bars } = NEWS_TAGS[tag];
  return (
    <span className="ev-bars" role="img" aria-label={`Evidence strength ${bars} of 5`}>
      {[0, 1, 2, 3, 4].map((k) => (
        <i key={k} className={k < bars ? "on" : undefined} />
      ))}
    </span>
  );
}

/** The slanted evidence chip and its signal bars (strength out of 5). The
 *  chip's look follows the tag: filled, outlined, grey or dashed. */
export default function EvidenceTag({ tag }: { tag: NewsTag }) {
  const { look } = NEWS_TAGS[tag];
  return (
    <>
      <span className={`ev-tag ev-${look}`}>
        <span>{tag}</span>
      </span>
      <EvidenceBars tag={tag} />
    </>
  );
}
