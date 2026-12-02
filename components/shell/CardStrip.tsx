"use client";

/* Official cards in a row: swipe on phones, wrapped from 1024px. A tap
   opens the card's lines in a Sheet. Styles: .cards in app/select.css. */

import { useState, type CSSProperties } from "react";
import { cardFace, type StripCard } from "@/lib/cards";
import { elementColor } from "@/lib/elements";
import Sheet from "./Sheet";

export default function CardStrip({ cards, label }: { cards: readonly StripCard[]; label: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const card = open === null ? null : cards[open];

  return (
    <>
      <ul className="cards" aria-label={label}>
        {cards.map((c, i) => {
          const face = cardFace(c);
          return (
            <li key={c.name}>
              <button
                type="button"
                className="card"
                aria-haspopup="dialog"
                onClick={() => setOpen(i)}
                style={{ "--cc": elementColor(c.element ?? "") } as CSSProperties}
              >
                {face.kind === "art" ? (
                  // eslint-disable-next-line @next/next/no-img-element -- a static export: next/image can't resize
                  <img src={face.src} alt={face.alt} width={264} height={470} loading="lazy" decoding="async" draggable={false} />
                ) : (
                  <span className="card-plain" style={{ background: face.color }} aria-hidden="true" />
                )}
                <span className="card-name">{c.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <Sheet open={card !== null} onClose={() => setOpen(null)} label={card?.name ?? ""}>
        {card && (
          <div className="sheet-rows">
            {card.lines.map((l) => (
              <div key={l.label} className="sheet-row">
                <b>{l.label}</b>
                <p>{l.text}</p>
              </div>
            ))}
          </div>
        )}
      </Sheet>
    </>
  );
}
