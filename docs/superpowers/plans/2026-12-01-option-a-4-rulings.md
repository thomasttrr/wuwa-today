# Option A plan 4 (Events page): rulings and deferred minors

Plan: `2026-12-01-option-a-4-events.md`. Built Native on `feat/option-a`, commits `4b37257..0c4f709`. Then one whole-branch review on Opus, and one fix pass (`49061bf`, `45f3630`). This file keeps the calls made on Tom's behalf, because the run's ledger is deleted at the end.

## Rulings made while building

### Data and ticks

1. **Every quest event needs its full reward line.** `QuestEvent.rewards` is required, so four test fixtures gained `rewards: ""` to match the data rule.
   - Cost if wrong: none.
2. **Ticks sync inside a tab through the tick store itself.** Home, Banners and Events all read one module (`components/useQuestTicks.ts`), so a tick on one shows on the others without a window event. Other tabs sync through `storage` events.
   - Cost if wrong: none. Code outside React would need its own hook-in later.
3. **One test fixture is written out in full** instead of copied with one field dropped, which kept lint at its old warning count.
   - Cost if wrong: none.

### Header and claim box

4. **"Nothing more unlocks this version."** The claim note says this when unticked Astrite is still live and nothing else is to come. The prototype said "Nothing left to claim this version." there, which contradicts a total above 0. That line now shows only when the total is 0.
   - Cost if wrong: one sentence of copy.
5. **A next version with no launch date counts as no next version.** The week strip then counts down to 3.8's own end, since it can't name a day it doesn't know.
   - Cost if wrong: none.
6. **The server-day maths moved to `lib/dates.ts`.** `serverDaysTo` lives there now, and Banners' phase panel imports it from there.
   - Cost if wrong: none.

### The page

7. **The footnote says ticks save "on this device",** not "on this phone", because the page is used on desktop too.
   - Cost if wrong: none.
8. **The fold button is `.ev-fold-btn`.** `.ev-more` is already styled in `app/resonance-shared.css`.
   - Cost if wrong: none.
9. **A locked row never shows a tick.** A tick saved before an event opens isn't shown or counted.
   - Cost if wrong: none.
10. **No event art and no "Updated" stamp on /events.** The page is a list to act on. The event art and its thumbnail data rule stay in the data for now, but nothing on the site shows the thumbnails any more (see deferred minor 3). The first version of this ruling said Home and the guides use them; the final review found they don't.
    - Cost if wrong: the page reads plainer than the old board.
11. **Two lines of copy the plan didn't name.** A guide link with no label reads "Read the guide". With no live or upcoming events, the list reads "Nothing to play right now."
    - Cost if wrong: two lines of copy.

### Search and the menu

12. **The menu handles links to a spot on the page you're on itself.** `router.push` and `Link` change the hash without a `hashchange` event. So on /events, a search result changed the URL but the row stayed shut. Banners, News, Teams and Outfits listen for that event the same way. The menu now moves the hash with `pushState`, which Next keeps in its history, scrolls to the target and fires the event. Setting `location.hash` was ruled out: Next ignores history entries without its own state, which breaks Back.
    - Cost if wrong: a page that relied on Next's own hash scroll now gets a plain `scrollIntoView`. /echo-sets was checked and lands on its set.

### After the final review

13. **The ended-row fix is checked in the browser, not by a unit test.** Vitest runs in Node with no DOM library, and adding one (jsdom) is a download. Instead, one event was ended in the data for the check, then the data was put back.
    - Cost if wrong: a later change to the effect order isn't caught by the test suite.
14. **Banners' "still to claim" stays at 3,000 while Home and Events show 2,000.** Banners counts locked events too. That is plan 3's ruling 6.
    - Cost if wrong: two different numbers for "still to claim".
15. **Exact times, with no "Est." tag.** The old board marked estimated times with an "Est." tag and the data's time note. The approved design shows exact times, and /version still shows the notes.
    - Cost if wrong: a reader trusts a time the data marks as unverified. Open for Tom.
16. **Left as they are:** Next's router decoding the hash (framework code, and no site link makes a bad hash); the desktop layout (it waits for Tom's look); and News's effect order (News always opens on its All tab, so every item is on the page when a link lands).
    - Cost if wrong: none now.

### Not checked in the browser

- In the hidden preview pane, a jump to a hash on the same page can land a little off, because smooth scrolling stalls there. Fresh loads, menu jumps and arrivals from another page land exactly under the sticky heading.

## Fixed after the final review

1. **Ticks saved in another tab show when you come back.** The tick store read storage once per page load and only heard other tabs while a reader was on screen. So a tick saved in another tab while you were on, say, News showed unticked when you came back, and your next tick wrote over it.
   - Every read now goes to storage. Only a write storage refused is held in memory, until the page reloads.
   - Tests: `tests/quest-ticks.test.ts`. Also checked in the browser: a tick saved while on /news showed after going back to Events.
2. **A link to an ended event lands on its row.** On a fresh load, `/events#<ended-id>` opened the fold and the row but left you at the top of the page.
   - The jump now waits for the render that opens them. Checked in the browser for the new link form and the old `#ev-card-` form.

## Deferred minors

1. "4.0 in 0 days" shows on launch morning if `launchAt` isn't midnight. Today's data uses midnight.
2. /events fails the build when `_meta.version` has no phases in `data/banners.json`, for example midway through a version change if `_meta` moves first.
3. The event thumbnail data rule still requires an image that nothing shows.
4. The "Open Banners" pill underlines on hover on desktop, because `a:hover` in `app/content.css` outranks `.ev-btn`.
5. A quest event with no end date would show twice: as a row under "No end date" and as a note under "New in 3.8, no end date". No such data exists today.
6. Under 360px wide, the "Unlocks" headings wrap to two lines (78px). So a link to a locked row lands with its top about 20px under the heading. At 360px they fit on one line.
7. The Banners calculator's own store reads storage once per page load, the same bug the tick store had (plan 3's code). A number typed in another tab can show stale and be written over.
8. /version's "All events, live and ending soon →" link still has an arrow in its text.

Plan 3's four deferred minors are still open: see `2026-12-01-option-a-3-rulings.md`.
