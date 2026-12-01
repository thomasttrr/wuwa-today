# Option A plan 2 (News page): rulings and deferred minors

Plan: `2026-12-01-option-a-2-news.md`. Built Native on `feat/option-a`, commits `998e877..3d25cfd`, then one whole-branch review (Opus) and one fix pass (`695e6e1`). This file keeps the calls made on Tom's behalf, since the run's ledger is deleted at the end.

## Calls in the plan (open to change)

1. **No pill before a first visit.** Home's "N new" pill needs a saved visit. Someone who has never opened News sees no pill, instead of "12 new".
2. **News ids are link-safe.** `checkNews` now rejects ids that aren't lowercase words joined by hyphens, and the ids `main` and `site-index`, because ids become `/news#<id>` links and element ids.
3. **Narrow phones.** Under 360px the tab text drops to 13px. At 320px all five tabs fit on one line.
4. **The code tile's CSS moved** from `app/home-select.css` to `app/select.css`, so the Codes tab can show it without loading Home's CSS.

## Rulings made while building

1. **The phone bar stays put on News.** It doesn't slide away on scroll there, because the prototype only hides it on Home, and a hidden bar would leave an empty colour strip over the sticky headings. Cost if wrong: 64px of screen kept while scrolling News.
2. **"Link to this".** Each opened row gets a "Link to this" link (`/news#<id>`) after its more link, on Home and on News. The spec says every item gets a link that opens it in place; the prototype draws none. Cost if wrong: one extra link in each opened row.
3. **Spoiler reveals last for the page load.** A reveal holds across Home and News until a reload, and nothing is saved. Cost if wrong: a reader re-taps a spoiler after reloading.
4. **The static page reads as a first visit.** The build can't know your last visit, so the title and the line swap in just after load. Cost if wrong: a one-line shift on load for returning readers.
5. **Reloading News counts as leaving it.** The visit is saved on `pagehide`, so a reload or closing the tab marks everything seen, as the spec says leaving does. Cost if wrong: reloading the page drops the line.
6. **Day headings sit in one flat list, like the prototype.** A new heading slides over the stuck one rather than pushing it. Cost if wrong: nothing visible.
7. **Desktop header padding.** It is 44px on top instead of the phone's 84px, which leaves room for the floating bar; on desktop the solid bar sits above the header. Cost if wrong: a tighter desktop header than the phone's.
8. **The dock's News tap needed no new code.** Plan 1's scroll-to-top already lands on the tabs. Cost if wrong: none.

## Final review

Verdict: ready with fixes. Nothing Critical; 3 Important, 7 Minor.

**Fixed (`695e6e1`):**

1. **The phone bar after News.** A bar hidden on Home stayed hidden at the top of the next page after News. The bar now shows again whenever a page gains or loses the colour band.
2. **Phones save the visit when you switch away.** Phones often close a tab without `pagehide`, so `visibilitychange` to hidden saves the visit too.
3. **Bad saved visits.** A saved visit with an impossible time crashed /news. They now read as a first visit. This was Minor, moved up because it breaks Review Focus 3.
4. **Day headings for screen readers.** They read as "Sun Nov 292 days ago" and now say "Sun Nov 29, 2 days ago". This was Minor, moved up because a screen reader got the wrong number.

**For Tom: items added after your visit.** "New" means published after the newest item you saw, as the spec says. So an item Muse adds later but dates to that same day or an earlier one never counts as new: no pill, and it sits below the line. Fixing it needs one of two changes:

- Muse stamps an `addedAt` on each item.
- The site saves the ids you've seen.

**Kept as built, with the cost if wrong:**

| Call | Cost if wrong |
|---|---|
| Server-time dates on the line and day headings | A reader far from UTC+8 sees a date one day off near midnight |
| The Codes tab names the standing code whenever any code is live | A limited code labelled as the standing one |
| Two "Today" headings can appear for an item dated in the future | A duplicate heading for a mis-dated item |
| "Link to this" clicked on /news doesn't switch tabs (the row is already open) | None visible |
| The tab press still scales instantly under reduced motion | None |
| In development, the visit saves on mount | None in production |
| The tabs clip at 200% text zoom on a 320px phone | Clipped tab words for large-text readers on the smallest phones |

**Deferred minors:**

1. **The `/news#` jump runs before the line is drawn.** Safari lands about 48px low, with the item still on screen. Fix: reorder the two effects.
2. **`scroll-margin-top` is 1.3px short** of the 55.9px heading.
3. **`app/news/page.tsx` sorts the news again**, though `lib/data` already exports it newest first.
4. **`checkNews`'s doc comment** now sits above the new id constants instead of the function.
5. **Reserved ids cover only `main` and `site-index`.** Enforcing the `YYYY-MM-DD-` prefix would cover all of them.

## Checked in the browser

- 390×844, 320×640 and 1280×800.
- The line and title with a saved visit of Fri Nov 27.
- All four kind tabs, including the Codes tab's empty state with WUTHERINGGIFT.
- `/news#<id>` by hash change and by a fresh load; it lands below the sticky heading.
- `pagehide` saving on reload.
- Garbage in storage gives a first visit and no pill.
- Home's pill, and the pill clearing after a News visit.
- A spoiler reveal holding with focus moved to the text.

The hidden browser pane doesn't run CSS transitions or smooth scrolling, so tab colour fades and the dock's scroll to the top were checked by their end state and by spying the handler.
