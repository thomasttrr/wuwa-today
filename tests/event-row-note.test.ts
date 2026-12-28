import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import EventRow from "@/components/events/EventRow";
import type { QuestEvent } from "@/lib/quests";
import { find, rules } from "./css-rules";

/* Events rows show exact times; the data's note on where those times come
   from (often "verify in-game") shows when the row opens, under its dates. */

const e: QuestEvent = {
  id: "x",
  name: "Some event",
  startsAt: "2026-12-03T10:00:00+08:00",
  endsAt: "2026-12-21T03:59:00+08:00",
  astrite: 160,
  reward: "160 Astrite",
  more: "",
  todo: "Do it.",
  rewards: "160 Astrite",
  timeNote: "Times verify in-game.",
};
const row = (ev: QuestEvent) =>
  renderToStaticMarkup(createElement(EventRow, { e: ev, mode: "live", ticked: false, open: true, extra: null, onOpen: () => {}, onTick: () => {} }));

describe("an opened event row", () => {
  it("prints the time note under the dates line", () => {
    expect(row(e)).toMatch(/<span class="ev-dates"><span>Runs [^<]*<\/span><\/span><p class="ev-src">Times verify in-game\.<\/p>/);
  });

  it("draws the key-art thumb, lazy, at a fixed size", () => {
    const html = row({ ...e, thumb: "/images/events/thumbs/x.webp" });
    expect(html).toContain('class="ev-art"');
    expect(html).toContain('src="/images/events/thumbs/x.webp"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('width="96"');
    expect(row(e)).not.toContain("ev-art");
  });

  it("prints nothing extra without a note", () => {
    expect(row({ ...e, timeNote: undefined })).not.toContain("ev-src");
  });

  it("sets the note small and grey, like the dates line", () => {
    const b = find(rules("app/events/events-select.css"), ".ev-body .ev-src")[0]?.body ?? "";
    expect(b).toMatch(/font-size:\s*13px/);
    expect(b).toMatch(/color:\s*var\(--grey-64\)/);
  });
});
