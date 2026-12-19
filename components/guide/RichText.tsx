import Link from "next/link";
import { Fragment } from "react";
import { splitLinks } from "@/lib/guide";

/** Guide copy with its [label](href) links: site links through next/link,
 *  outside ones in a new tab. */
export default function RichText({ text }: { text: string }) {
  return (
    <>
      {splitLinks(text).map((part, i) =>
        !("href" in part) ? (
          <Fragment key={i}>{part.text}</Fragment>
        ) : part.external ? (
          <a key={i} href={part.href} target="_blank" rel="noopener noreferrer" className="gd-link nf-focus">
            {part.text}
          </a>
        ) : (
          <Link key={i} href={part.href} className="gd-link nf-focus">
            {part.text}
          </Link>
        ),
      )}
    </>
  );
}
