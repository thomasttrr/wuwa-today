# WuWa Today: new direction (design)

Status: approved by Tom, Nov 30, 2026. Build plans start at
`docs/superpowers/plans/2026-11-30-option-a-roadmap.md`.

## Why

Two themes in a row (Aftermath on `main`, Tide chart on `design/tide-chart`) changed colour and type
but kept the same page structure: hero, then stacked sections, then card grids. Tom wants views that
are actually different, built around what players need first: **banners, news and events**.

## Settled so far

- What's happening now leads every visit. Guides (tier list, teams, builds) come second.
- News is new. It lives in `data/news.json`, filled by Tom's Muse agent the same way it fills
  banners, codes and events. The Muse prompt is in `2026-11-30-muse-news-prompt.md`.
- Moving around: a bottom dock (Home, Banners, Events, News, Characters, Menu) and a full-screen
  pause menu with search. Pages change with a colour wipe.
- The News page: items grouped by day, kind tabs, everything since the current version began,
  and a line where your last visit ended.

## Step 1: we do not look like the other WuWa sites

Surveyed Nov 30, 2026: WuWa Tracker (wuwatracker.com/timeline), WuWa Banners (wuwabanners.net),
Prydwen (prydwen.gg/wuthering-waves/banners), Game8 (game8.co banners page), WU.DA.MAGE
(wudamage.com/banners), WuWa Tools (wuwa.uk/event-calendar), and the official site.

What they share, and what we will not do:

| Their pattern | Seen on | Our rule |
|---|---|---|
| Key art behind a dark gradient, with a big title laid over it | Prydwen, WU.DA.MAGE, Game8 | No faded-art hero. If art appears, it is shown whole, cut out, or cropped with intent, never dimmed to sit under text. |
| SEO heading as the page's top line ("Wuthering Waves Banner Tracker for Current and Next Banners") plus a paragraph of keyword prose | WuWa Banners, WuWa Tools, Prydwen | The first thing on screen is the information itself. Page titles are short and plain. |
| Countdown in boxed digit tiles (`02 : 14 : 09`) | WU.DA.MAGE, WuWa Tools | No digit boxes. Time is shown as language and position ("ends Thursday", a place on a line), with exact time on demand. |
| Horizontal colour-bar Gantt calendar of every event | WuWa Tracker | No multi-colour Gantt as the main view of events. |
| Row of stat tiles with small caps labels (CURRENT / ENDS / NEXT / SNAPSHOT) | WuWa Banners | No stat-tile rows and no caps eyebrow labels. |
| Rounded character cards in a grid with element pills (SPECTRO, DEBUT) | WU.DA.MAGE, Prydwen | No card grids of characters with tag pills. |
| Top bar with 8 to 10 tabs in rounded pill buttons, wrapping onto two lines on phones | WuWa Banners, WuWa Tools | Navigation is not a row of pill tabs. |
| Dark navy or near-black UI with one bright accent (teal, amber, purple) and soft glows | All of them | No navy-plus-neon accent palette, no glow. |
| Floating "What's new" popover and ad slots cutting into content | WU.DA.MAGE, Game8, Prydwen | No popovers over content. |

Also not to repeat from our own past themes: the hero, then stacked sections, then card grid page
shape that both `main` and `design/tide-chart` use.

Carried over from Tom's earlier feedback: no glassmorphism, no cursor glow, no whimsical colour,
no stepped pixel corners, no decorative corner brackets, nothing that reads as generated "AI slop".

## Step 2: inspiration from well-designed sites

Looked at Nov 30, 2026. Picked for how they solve our problem (what is on now, what is next),
not for how they look on the surface.

- **NTS Radio** (nts.live): two live channels pinned to the top of every page, a schedule that is
  a plain list of time ranges, square show artwork. "What's on" never needs a hero.
- **032c and fashion magazine covers**: a masthead, one figure standing in front of it on a flat
  colour, cover lines as the headlines, a contents page as the menu. Each issue has a number.
- **MUBI "Now showing"**: one featured thing at a time, typography at poster scale.
- **Transit signage and split-flap departure boards** (railway and airport boards, Highway Gothic):
  time, destination, status. Status words (Boarding, Final call, Delayed) say urgency without
  any countdown digits.
- **teenage engineering**: tiny precise labels next to large objects; restraint everywhere else.
- **The Pudding**: numbered issues as an archive.

## Directions

Mockups (phone, 420 px wide, real Version 3.8 data as of Nov 30):
https://claude.ai/artifact/4XHKC2HmxZRWp1LAt8fbTY

| Direction | Idea | Type | Colour | Art |
|---|---|---|---|---|
| **On Air** | The site is a radio station. Channel 1 (current banner) and channel 2 (what's next) stay pinned on every page. Home is "on air now", then the schedule, then latest news. | Big Shoulders Display + Hanken Grotesk | Pure black, paper white, one red "live" lamp | Square "show artwork" crops on the element's colour |
| **The Issue** | Each banner phase is an issue of a magazine. Home is the cover: masthead, the featured character in front of it, cover lines as news. The menu is the contents page. Next issue teased at the bottom. | Bodoni Moda + Instrument Sans | One flat ground colour per issue (oxblood for 3.8 part one), cream type | Full figure on a flat colour, overlapping the masthead |
| **Departures** | The site is a station board. "Leaving" lists what ends, "Arriving" what starts. Status words carry urgency (Final call, Boarding, Expected, Unconfirmed for leaks). The current banner is a boarding pass. Guides are platform signs. | Overpass + Overpass Mono (for the board) | Board black, flap grey, amber for urgency | Character on the boarding pass stub |

News items in all three are placeholders built from data we already have, until Muse fills
`data/news.json`.

**Round 1 verdict: rejected.** Tom wants inspiration from 2026 gaming websites only, not from
radio, magazines or transit signage. The two options must differ from each other in format,
layout, colour and animation.

## Round 2: 2026 gaming directions

Looked at Nov 30, 2026 (phone width): Arknights: Endfield, Marathon, Zenless Zone Zero, 2XKO,
Neverness to Everness, Honkai: Star Rail. What 2026 game sites share:

- Flat colour blocking with acid accents (Marathon's chartreuse, ZZZ and 2XKO lime).
- Character select carousels: big render plus a strip of thumbnails (ZZZ).
- Tilted panels, heavy outlines, skewed buttons, marquee tickers (ZZZ, 2XKO, NTE).
- Technical, in-world interfaces: grids, scan lines, file counters like "01 / 37" (Endfield).
- Glitch and decode effects on type and art (NTE's "glitched" campaign, Marathon).
- Characters dominate the screen, shown large and whole.

Mockups: page "Round 2: gaming" on https://claude.ai/artifact/4XHKC2HmxZRWp1LAt8fbTY
Both are working phone prototypes (390 x 844) with live countdowns from real dates.

| | **Option A: Character Select** | **Option B: Dossier** |
|---|---|---|
| Idea | The home page is a character select screen for the current banner | The home page is an in-world terminal: six full-screen files you flick through |
| Format | One scrolling page: select screen, then swipeable event cards, then lists; bottom dock nav | Full-screen paged deck with scroll snap; progress segments and a "01 / 06" counter on top |
| Layout | Character large on her element colour, giant name marquee behind, thumbnails to switch | One subject per screen: banner scan, ending soon, arriving (locked portraits), news log, code, guides |
| Colour | Saturated element colours that change with the character (Spectro yellow, Aero mint, Glacio ice, Havoc pink), black ink, white | Black, white and greys, one acid lime signal colour |
| Type | Dela Gothic One + Zen Kaku Gothic New | Tomorrow + Geist Mono |
| Motion | Circle wipe on load, springy character entrance and idle float, name slam, marquee and ticker, cards that squash when pressed | Decode-scramble titles, slice glitch on art, scan line over the art, wipe reveals, blinking status dots |
| Interaction | Tap a thumbnail: colour, art, name and timer all switch; tap the code to copy | Next file button and swipe; tap a locked portrait to preview it in colour; tap to copy the code |

**Round 2 verdict: Option A.** Tom picked Character Select and answered four questions to refine it.

## Round 3: Option A, refined

Prototype: page "Round 3: Option A, refined" on https://claude.ai/artifact/4XHKC2HmxZRWp1LAt8fbTY
(390 x 844, working: swipe, drag parallax, quest ticks that persist, live countdowns).

| Question | Tom's answer | What changed |
|---|---|---|
| What the rest of the page sits on | Dark page | The character section keeps her element colour. Everything below is black with white outlines. Her colour becomes the page accent: quest rewards, progress, the claim total and the code block all change with her. |
| How much motion | Add swipe and tilt | Swipe the character section to change character (it wraps around). The art and the outlined name behind her shift with drag, mouse position or phone tilt. On touch screens a "Tilt" pill turns tilt on, because iOS needs a tap to allow it. |
| Events format | Quest log | Live events are a checklist. Ticks save on the phone. It shows the done count, a progress bar with one segment per quest, and "Still to claim" Astrite. Upcoming events sit below as locked quests with their unlock date and the Astrite coming. |
| What else the character section shows | Pull verdict, tier rank, best teammates | A tier stamp, a one-line answer to "Pull?", and the faces of her two best teammates, linking to Teams. |

Where each piece of data comes from:

- Tier: `tier_badge.tier` in `data/characters/<slug>.json` (matches `data/tier-list.json`).
- Pull answer: shortened from `pull_verdict.verdict` in the same file. There is no short field
  yet. The build needs `pull_verdict.short` (one line, under 55 characters), written by hand or
  by Muse.
- Best teammates: the two other members of `teams[0]` in the same file. Faces come from
  `public/images/chars/<slug>.webp`, cropped to a circle.
- Quests: `data/events.json`. "Still to claim" adds only fixed Astrite totals (Lahai-Roi Blocks
  400, Solaris 1,200, Endstate Matrix 400 this phase). Per-trial and Tide rewards are listed,
  not added. The build needs a numeric `astrite` field per event instead of parsing reward text.

Found while building:

- `data/banners.json` says 3.8 Phase 2 starts Dec 3 at 04:00 (UTC+8), but Phase 1 ends at 09:59
  that day. The prototype uses 10:00. Check which is right before the build.
- Tilt cannot run inside the design canvas, which blocks motion sensors, so on a phone the pill
  says "Tilt blocked here". Dragging shows the same effect. On the real site iOS asks once.

## Round 3, part 2: news

Same prototype, now with a News section between the character section and the quest log.

| Question | Tom's answer | What changed |
|---|---|---|
| Where news goes | A feed under the character section | The five newest items sit between the ticker band and the quest log, newest first, with "See all news" at the bottom of the list. |
| Leaks in the news | Show them, with tags | Leaks appear with the Leaks page's evidence tags. Story spoilers stay covered until tapped. |
| What each item shows | Headline, tag, time | One bold headline, its evidence tag, and how long ago. Tapping opens the full item in place: two or three sentences, the source, and a link to the page with more. |
| What Muse gathers | All four kinds | Official notices, leaks and rumours, new redeem codes, and character reveals. |

How it looks and behaves:

- Evidence tags use the Leaks page's six tags and its strength numbers (`TAG_STRENGTH` in
  `app/leaks/page.tsx`), drawn in Option A's shapes instead of colours. The tags are slanted
  like the hero's tag, and a set of five signal bars shows the strength:
  - Official, Datamined and In-game lore: white filled tag, 5 bars.
  - Repeated leak: white outlined tag, 4 bars.
  - Single leak: grey outlined tag, 2 bars.
  - Speculation: dashed grey tag, 1 bar.
- Evidence never uses colour, so the character's colour keeps meaning "this character".
- Time reads "Today", "Yesterday" or "3 days ago", counted in server days (UTC+8). When an item's
  exact time is known, items under a day old can show hours ("5h ago").
- A story spoiler's body sits under a striped cover that says "Story spoiler" and "Tap to
  reveal" (the Leaks page's words). Tapping wipes the cover away. The headline never carries the
  spoiler, and the row shows a small "Spoiler" mark.
- Open and close are the only motion: the item slides open and its arrow turns. No entrance
  animations, and reduced motion turns these off too.
- The prototype uses five real items from `/leaks` and `/version-4-0`, dated Nov 20 to Nov 29.
  The site doesn't record their exact post times, so they show day-level times.

Data: `data/news.json`, written by Muse. The prompt, with the full field list and writing rules,
is `2026-11-30-muse-news-prompt.md`. In short, each item has an `id`, `kind` (notice, leak, code
or reveal), `tag`, `publishedAt` (with `+08:00`), `timeKnown`, `headline` (60 characters at
most), `body` (320 at most), `spoiler`, `sources`, and optional `characters`, `link`, code
fields and `correction`.

For the build:

- Add a `checkNews` rule to `scripts/data-rules.mjs` so `npm run check` rejects a bad item:
  required fields, known kinds and tags, dates with an offset, http source URLs, the length
  limits, unique ids, and `Official` for notices, codes and reveals.
- The home page takes the five newest items by `publishedAt`.

My calls, open to change:

- Leaks in the news wait for Tom's approval, the same as the leak watch. Official notices, codes
  and reveals go in on the two-source rule without asking.
- News items carry no images or video. They link to the source.
- A leak that later proves wrong keeps its item and gets a one-line `correction`. Old items are
  never rewritten.

## Round 3, part 3: navigation

Same prototype, now with a dock, a full-screen menu and page changes. Canvas version 18.

| Question | Tom's answer | What changed |
|---|---|---|
| How people move around | A dock plus a game menu | A white pill dock sits at the bottom of every page. Menu opens everything that isn't in the dock. |
| What goes in the dock | Banners, Events, News, Characters | Six slots: Home, those four, and Menu. Each has an icon and a word. The page you're on is a black slot with white text. |
| How the menu looks | Pause menu | Menu fills the screen in the character's colour, with her art fading in on the right. Pages sit in four groups (Live, Characters & builds, Plan, Learn) as big slanted words under a search box. The page you're on sits on a black slab. |
| How a page change looks | Colour wipe | A circle in the character's colour grows from where you tapped, shows the new page's name, then lifts like a curtain to show the page. About 0.7 seconds. |

How it behaves:

- The dock is on every page. Pages outside the dock (Leaks, Tier list, guides) light the Menu
  slot. Character pages light Characters.
- Tapping the tab you're already on scrolls to the top. Tapping the current page in the menu just
  closes the menu.
- Home keeps its place. Go to Banners and back, and Home is scrolled where you left it.
- Menu search finds pages, guides and Resonators. Names that start with the word come first, then
  words inside names, then descriptions, so "astrite" finds Save for 4.0. Enter opens the top
  match. With no match it says: Nothing called "zzz". Try one word, like tier or Lily.
- ⌘K or Ctrl K opens the menu with the search box ready. Esc closes it.
- The menu is a dialog. Focus starts on Close and Tab stays inside it. Closing returns focus to
  Menu. After a page change, focus moves to the new page's heading.
- The close button sits where the Menu slot was. The daily reset countdown sits bottom left.
- With reduced motion on, nothing animates: pages and the menu swap at once.
- Home's other links now go somewhere: the tier stamp to Tier list, "Best with" to Teams, news
  rows to their page, "See all news" to News, guide cards to their pages, the brand pill to Home.
- Every other page in the prototype is a placeholder: its name in the character's colour and a
  "Back to Home" button. They get designed in later rounds.

Desktop (my call, not shown yet): the dock becomes a top bar with the same six items. Menu opens
the same pause menu full screen, with the groups in columns and the character on the right.
⌘K, Ctrl K and Esc work the same.

For the build:

- The dock is fixed to the bottom and clears the home bar with `env(safe-area-inset-bottom)`.
  Slots share the width equally. On wide phones (Tom's is 669px) the dock stops at about 440px
  and centres. Under about 380px, slots you're not on show the icon only, with the word kept for
  screen readers.
- The menu search replaces today's Find palette (`components/CommandPalette.tsx`) and uses the
  same data: `NAV_ITEMS` from `lib/nav.ts` plus `/search-index.json` through `lib/search`,
  grouped by kind.
- `lib/nav.ts` needs a group for each page (Live, Characters & builds, Plan, Learn) and a flag
  for the dock pages. News is a new entry.
- The wipe uses the View Transitions API on route changes, with the circle starting at the tap
  point. Where it isn't supported, or with reduced motion on, the page swaps at once.
- "Version 3.8" comes from data, so it changes with each patch.
- The search box text is 16px, so iOS doesn't zoom in on it.

My calls, open to change:

- "Home" replaces "Today". "Version overview" shows as "Version 3.8", and "Outfits and
  cosmetics" as "Outfits", so the menu words fit.
- The close button takes the Menu slot's place, so the same thumb spot opens and closes it.
- The daily reset countdown lives in the menu.
- Search covers guides and Resonators as well as pages.

## Round 3, part 4: the news page

Same prototype. "See all news" and the News tab now open a real page. Canvas version 21.

| Question | Tom's answer | What changed |
|---|---|---|
| How items are grouped | By day | Newest first under day headings that stick below the top bar while you scroll. The last two days read "Today" and "Yesterday", older ones show the date, and how long ago sits on the right. Rows are the Home feed's rows and open in place. |
| Filters | Kind tabs | A white pill under the title with All, Notices, Leaks, Codes and Reveals, built like the dock. The tab you're on is black. |
| How far back | This version and next | The page lists everything since the current version began, which includes news about the next one. A line at the bottom says so. |
| What's new since your last visit | A last-visit line | A line in the character's colour marks where your last visit ended: "Your last visit, Fri Nov 27". The title says "3 new since your last visit", and Home's News heading shows a "3 new" pill. |

How it behaves:

- The header is in the character's colour, like the menu. The top bar sits on a strip of the same
  colour, so day headings stick cleanly under it instead of sliding behind the logo.
- Opening the News page fixes the line in place for that visit. Leaving the page marks
  everything as seen: the Home pill goes, and the next visit says "Nothing new since your last
  visit."
- The tab goes back to All on every visit, so an old filter never hides new items.
- An empty tab says so. No new codes have come out since 3.8 began, so Codes says "No new codes
  since 3.8 began. Kuro's standing code still works." and shows WUTHERINGGIFT with Copy.
- An item whose story changed shows "Updated" in its row and an "Update:" line when opened. That
  line is Muse's `correction` field. Example: the Nov 19 leak that tagged Anna as a Fusion
  Rectifier, which Kuro's Nov 20 preview confirmed.
- Spoilers stay covered until tapped, the same as Home. Revealing one reveals it in both places.
- The prototype's 12 items are real, taken from the Leaks page, the Version 4.0 page and
  `data/banners.json`, dated Nov 12 to Nov 29: 5 leaks, 4 reveals, 3 notices. The prototype sets
  your last visit to Fri Nov 27 at 21:00 every time the canvas loads, so the line always shows
  on the first look.

For the build:

- Save the last visit on the phone (`localStorage`) when you leave the News page: the
  `publishedAt` of the newest item, plus the date. Home's pill counts items newer than that.
- On the first visit ever there is no line, and the title says "Everything since 3.8 began,
  newest first."
- When an item's exact time is known (`timeKnown`), its row shows it, like "14:20". None of the
  prototype's items have one.
- Muse removes items published before the current version began, in its first run after a
  version launches. The Muse prompt now says so.
- Day headings count days in server time (UTC+8), like the rest of the site.

My calls, open to change:

- "Seen" means you opened the News page. Reading the five items on Home doesn't count.
- The cut-off is by date, so November's 4.0 reveal news leaves when 4.0 launches on Dec 22. The
  Version 4.0 page keeps that story.
- No page per item. Each item gets a link that opens it in place (`/news#<id>`), so one item can
  be shared.
- Day headings stick, but the kind tabs scroll away. Tapping News in the dock jumps back to them.

Still open:

- Inner pages: Banners, Events, Characters and the rest.
- Whether the hero remembers the last character viewed.
- Desktop: the call in part 3 needs Tom's look.

## Round 3, part 5: banners

Same prototype. The Banners tab now opens a real page. Canvas version 23.

| Question | Tom's answer | What changed |
|---|---|---|
| How phases are laid out | Phase rail | Three tabs under the title: Phase 1, Phase 2 and 4.0. Each says when it runs, with a thin bar above it showing how far through it is. Tap a tab, or swipe the panel sideways, to move between them. |
| Where the Pull planner goes | Merge into Banners | Banners gains "Who to pull" (one pick per kind of account) and "Can you afford it?" (the pull calculator). The Pull planner leaves the menu, but searching for it, or the Home tile, opens Banners at the calculator. |
| What past banners show | Rerun tracker | "Waiting for a rerun" lists every limited 5★ by phases since their last banner, longest wait first, each with a bar. |
| What 4.0 shows | Leaks, with tags | The 4.0 tab shows the leaked lineup under the same evidence tags as News: Repeated leak for the order, Datamined for the weapons. A line says Kuro hasn't announced it. |

How it behaves:

- The header takes the colour of the phase you're looking at: the character you had on Home if
  they're in that phase, otherwise the phase's first 5★. 4.0 is Fusion orange, for Anna.
- Banners opens on the phase of the character you had on Home, so tapping Banners while looking
  at Xuanling opens Phase 2. Once Phase 1 ends, it always opens on Phase 2.
- Each 5★ row shows art, New or Rerun, tier, the "Pull?" verdict from Home and, for reruns,
  "Back after N phases". Tapping a row opens that character's page. The 4★ rate-ups and the
  signature weapons follow.
- The pick-one banner (Starpath Reverbs II: Camellya, Roccia, Phoebe and Brant) sits under both
  3.8 phases, with a one-line "if you own" hint for each.
- The 4.0 rows show a letter in the element colour instead of art, since there is no official
  art yet, and open the Leaks page.
- Who to pull: New, F2P, Low spend and Veteran. Each says who that account is, the pick, when
  it's on, why, and one alternative. The text comes from the Pull planner.
- Can you afford it: Astrite, Radiant Tides, Forging Tides and pity; 1, 2 or 3 copies; and three
  switches: my next 5★ is guaranteed, plus the signature weapon, and add the Astrite still to
  claim from events (the quest log's total). The answer is the worst case: up to 80 pulls to
  hard pity, 80 more if the 50/50 isn't guaranteed, 160 per extra copy and 80 for the weapon. It
  reads "Covered, with N pulls to spare" or "Short by N pulls", with the Astrite that costs.
- Waiting for a rerun shows 8 rows and a "Show all 28" button. The four characters in the 4.0
  leak (Aemeath, Mornye, Qingxiao and Denia) carry a Repeated leak tag. Above the list: who is
  on a banner now, and who is back on Dec 3 and after how long.
- Keyboard: the phase tabs are one tab stop, and the arrow keys, Home and End move between
  them. A swipe never also opens the row under your finger.
- Reduced motion turns off the slide between phases and the switch and bar animations.

For the build:

- Phases come from `data/banners.json`. The rerun tracker needs a new list of every limited
  banner phase since 1.0, numbered in order (3.8 Phase 1 is 45), with who was on each. The
  prototype's list comes from WuWa Tracker's banner history, checked against Game8.
- Phases waiting is the current phase number minus the last one they ran in. A pick-one banner
  counts as a run: Jiyan and five others last ran on the 3.5 one.
- "Back after N phases" is the phase they return in, minus their last phase, minus 1.
- The pull rules come from `data/convene-rules.json`.
- Save the calculator's numbers on the phone (`localStorage`), so they're still there next
  time.
- The 4.0 tab reads the same leak data as the Leaks page and News, so a tag changes in one
  place.
- When Kuro announces 4.0, its tab becomes a normal phase and the leak tags go.

My calls, open to change:

- The default account is F2P.
- Save for 4.0 moves out of Guides into Plan, next to the Pull planner, since both are about
  Astrite.
- The collab characters, Lucy and Rebecca, stay out of the rerun tracker because they don't
  rerun on the usual schedule.
- The calculator gives the worst case, not an average, so "Covered" means certain.
- The 4.0 tab counts down in days only, because Kuro hasn't given a time.

Still open:

- Inner pages: Events, Characters and the rest.
- Whether the hero remembers the last character viewed.
- Desktop: the call in part 3 needs Tom's look.

## Round 3, part 6: events

Same prototype. The Events tab, and a new "See all events" button under Home's quest log, open
a real page. Canvas version 25.

| Question | Tom's answer | What changed |
|---|---|---|
| Layout | Quest log and a week strip | Home's quest log at full size, grouped by the day each event ends. A strip of six weeks under the title marks how far into 3.8 we are. No sideways scrolling. |
| Which events | Things to play | Events you play or log in for: the 10 in Home's quest log. The pick-one banners and the bonus Radiant Tides stay on Banners, and the Hiyuki accessory bundle is left out. |
| Tapping an event | Opens in place | Like News rows: what to do, the full rewards, the exact dates, and a link to our guide when there is one. |
| Ticking off | Whole events, shared with Home | One tick per event, the same ticks as Home, so "Still to claim" agrees on both pages. |

How it behaves:

- The header is in the Home character's colour, like News. Under the title: "Week 3 of 6" and
  "4.0 in 22 days", then six week segments (Nov 12, 19, 26, Dec 3, 10 and 17). Past weeks are
  filled, the current one fills as it goes, and its date is bold. The last segment is shorter,
  because 3.8 ends on Tue Dec 22.
- Below the strip, "Still to claim" and the Astrite total, with a note: plus 20 per Ascendant
  Aces trial, and how much more unlocks and from when.
- Groups, in order: "Ends Thu Dec 3", "Ends Mon Dec 21" and so on, then "Unlocks Thu Dec 3" and
  later. Headings stick under the top bar, like News days. Each heading counts down on the right;
  when an end is under three days away the countdown turns into a white pill ("2d 6h left").
- Each row has a tick box, the name, the reward in the character's colour, and the time of day
  it ends (or unlocks). Inside a group, rows keep the quest log's order.
- Locked rows show a lock instead of a tick box, and still open, so you can read ahead.
- Opened rows show what to do, every reward, "Runs Thu Nov 19, 04:00 to Thu Dec 3, 03:59", and
  a guide link for Lahai-Roi Blocks, Second Coming of Solaris and Endstate Matrix. Ascendant Aces
  lists this phase's trial cast and says they change on Dec 3. Endstate Matrix warns that
  Encrypted Data is wiped on Dec 22.
- Once events end, a "Show 2 that ended" button folds them away at the bottom. Opened, each says
  "Ticked off" or "Not ticked off".
- Under the list: Tactical Hologram: Sparring, new in 3.8 with no end date, linking to the
  Calamity Effigy guide; a line pointing to Banners for the pick-one banners; and a note that
  times are server time and ticks save on the phone.
- Every visit opens with all rows shut and the ended list folded.

For the build:

- Events come from `data/events.json`. Each needs a short "what to do" line and a full reward
  line. The prototype's are rewritten from the current entries.
- Add a `guide` field to `events.json` for events with a guide page, instead of matching names.
- Add `astrite` to each event, so the "Still to claim" total doesn't depend on reading the
  rewards text.
- Ticks stay in `localStorage` under the version's key (`wuwa-today-quests-3.8`), shared by
  Home and Events.
- Group by the end day in server time (UTC+8).

My calls, open to change:

- Events lists the same 10 events as Home's quest log, so the two pages always agree. Shop
  bundles, banners and permanent modes stay off the list.
- Tactical Hologram: Sparring gets a short note at the bottom, not a row, since it never ends
  and its rewards aren't confirmed.
- Ascendant Aces keeps one tick across both phases. A later round could clear it on Dec 3, when
  the new trials arrive.
- The countdown pill turns white only for endings. Unlocks stay grey, since nothing is lost by
  waiting.

Still open:

- Inner pages: Characters and the rest, through a guide-page template.
- Whether the hero remembers the last character viewed.
- Desktop: the call in part 3 needs Tom's look.

## Round 3, part 7: guide pages

Same prototype. One template for every guide, shown filled in for the Endstate Matrix guide.
Open it from the Matrix row on Events, or search "Endstate" in the menu. Canvas version 26.

| Question | Tom's answer | What changed |
|---|---|---|
| The top | Short version first | The title on the colour header, then 3 or 4 key facts. A guide for a quest-log event also carries its tick box and countdown, so the guide doubles as the event's page. |
| Sections | Sticky section tabs | Chips under the top bar that stay put while you scroll, light up the section you are in, and jump to a section when tapped. |
| Teams | Team rows with faces | Each team is a name, one line on why, and three face tiles. Tapping a face opens that character. |
| Back | Back pill | A pill on the top bar named for where you came from, like "Events" or "Home". |

How it behaves:

- The header is in the Home character's colour, like News and Events. Under the title and a
  one-line subtitle, a ruled row holds "Done this phase" with a tick box on the left and
  "Ends Tue Dec 22, 03:59" with "21d 6h left" on the right. The tick is the same one as Home and
  Events, so ticking it on any of the three shows on all of them.
- Before the phase opens, the row says "Not open yet" and "Opens Thu Nov 19, 04:00" with no tick
  box. After it closes: "This phase has ended" and "Closed".
- Then the short version: four facts, each a big value with one line beside it. For the Matrix:
  400 (Astrite for the phase), Dec 22 (Encrypted Data is wiped), 24 (Crests to unlock, plus 3,500
  Whimpering Wastes points) and 5,000 (points a team to aim for).
- The chips sit under the top bar: How it works, Rewards, Circuits, Bosses, Teams, Leaks. The
  one you are reading is filled white. Tapping a chip scrolls its heading to just under the chips
  and moves focus there. At the bottom of the page the last chip lights up. The chip row scrolls
  sideways on its own to keep the lit chip in view.
- How it works: four short rules (the unlock, the two zones, health carrying over, Vigor) and a
  note on what's new in 3.8.
- Rewards: three tables (Stability Accords, Singularity Expansion, the Encrypted Data shop). Each
  row is the score on the left and the rewards on the right, with Astrite in the character's
  colour. The table headings show their Astrite totals, and the rows add up to the 400 in the
  short version.
- Power Circuits: four rows of name and effect, with a note that they are last phase's set.
- Bosses: the five bosses in order, each with an element pill and what to know.
- Teams: five teams, one or two per circuit, each with a circuit tag. The three face tiles fill
  the width, about 114px square on a phone, with the name on a black pill and a stripe in the
  character's element colour along the bottom.
- Leaks: the leaked Phase IV board with the News evidence tag ("Single leak", 2 of 5), and why
  it's still a rumor.
- A sources line closes the page.
- The back pill replaces the WuWa Today pill on every page that isn't in the dock: guides,
  Resonators and the rest. It walks back one step at a time. From Events into the guide, then
  into Hsin from a team row: Hsin's pill says "Endstate Matrix", and that guide's pill says
  "Events". Going back lands you where you were on the page, with the same chip lit. Any dock
  tab clears the trail.

For the build:

- One guide layout component that takes the parts as props: title, subtitle, an optional
  event id for the tick and countdown, the facts, and a list of sections. Each section is one of a
  few kinds: rules, reward tables, plain rows, a numbered list, team rows, a leak note. Every
  current guide maps onto these (Lahai-Roi's numbered steps, the Effigy's stages and rewards, the
  Solaris endings list).
- The tick reuses the quest log's `localStorage` key, so it needs the event id from
  `events.json`.
- Teams come from `data/teams.json` or the guide's own data, with character slugs. Faces are
  the `public/images/chars` icons cropped to the face (the prototype crops 36,52 to 336,352 of
  the 500px icon, which clears the game's frame, element badge and name).
- The chips are anchor links (`#rewards`), so they work without JavaScript. A scroll spy adds the
  highlight. Headings need `scroll-margin-top` for the top bar plus the chips.
- The back pill needs a short trail in `sessionStorage` and the last scroll spot per page.
  Arriving from outside the site, the pill says "Home".

My calls, open to change:

- The back pill goes on every page outside the dock, not just guides, so a face tapped on a team
  row can always get back to the guide.
- The short version is facts with big values, not sentences, so it scans like the Events claim
  line.
- Section headings don't stick. The chips already show where you are, and two sticky bars
  would eat the screen.
- The Matrix shows Game8's teams, one or two per circuit, with a line asking you to swap out
  repeats, since Vigor limits each Resonator to one fight (two for healers and supports).
- Face tiles are large, a third of the width each. They are the one strong picture on an
  otherwise text-heavy page.

Still open:

- Characters: the Resonator page the faces open, and the Characters tab.
- Whether the hero remembers the last character viewed.
- Desktop: the call in part 3 needs Tom's look.

## Round 3, part 8: Characters, Resonator pages, hero memory, desktop

Tom's answers:

- **Roster: faces by tier.** The Characters tab is a dense grid of faces under tier headings,
  with element chips to filter. The Tier list merges into it. Its menu entry, the tier stamp on the
  hero and old links all land on Characters.
- **Resonator page: build at a glance.** Under the art and the name come four lines: best weapon,
  Echo set, main stats, and what to level first. Then chips for Build, Teams, Chain, Farming and
  Pull.
- **Hero memory: the last one you picked.** Home opens on whoever you last swiped to, saved on the
  phone. When the banner phase changes, it resets to the new banner.
- **Desktop: split screen.** The character fills the left half and stays put while the page
  scrolls on the right. The dock becomes a top bar. Inner pages keep their colour header on the
  left half.

What the prototype does:

- **Characters.** 63 Resonators in seven groups: SS, S+, S, A, B, C, and "Not ranked yet" for the
  4.0 pair. Within a tier, the order is the ranking. Tier headings stick under the top bar. Each
  face has a 4px bar in its element colour, a Now or Next badge for the banner cast, and a small
  4★ mark. The element chips show counts, and the page opens on All every time you arrive from
  elsewhere.
- **Resonator page.** The colour header takes the element colour, with the art cut off at the
  right edge. Six Resonators have no art yet, so they get the face in a square instead. The four
  glance lines fall back to the Energy Regen target when the guide has no level order. Teams
  show three face tiles each, and a tile for another Resonator opens that page, with the back
  pill tracking the trail. Farming groups ascension and Forte materials. Pull gives the verdict,
  one line about the banner (on now, next, the pick-one banner, or when it last ran), and a
  button to Banners. Anna and Lucielle, still unreleased, show a short note in place of the
  build.
- **Hero memory.** The pick saves as a name plus the phase number, under its own
  `localStorage` key. A saved pick from an older phase is ignored, so Phase 2 opens on Xuanling
  from Thu Dec 3, 10:00.
- **Desktop board.** 1280 by 800. The top bar holds the logo, the five pages and the menu as
  pills, a search pill (Ctrl K opens it too), and the daily reset. Home: the hero on the left
  with arrows and a "1 of 6" counter, the feed on the right. Characters: the header, element chips
  and a tier index on the left (clicking a tier scrolls the faces), six faces per row on the
  right. Resonator page: art, name, tier and the glance lines in a black card on the left; chips
  and sections on the right, with Echo sets and main stats side by side. The other pages show
  their colour header on the left and a note on the right for now. The menu is the same full-screen
  pause menu, with the art on the right.

For the build:

- The roster comes from `data/characters/*.json` and `data/tier-list.json`. The prototype's
  table is generated by a script and keeps only what the pages show: three weapons with notes,
  two Echo sets, main stats, four substats, two teams, the sequence path, materials and the
  pull verdict.
- Faces are the `public/images/chars` icons cropped to the face. Art is the full render where the
  site has one.
- One layout, two arrangements: under 1024px wide it stacks like the phone; from 1024px the left
  half is `position: sticky` and the right half scrolls with the page. The left half keeps the
  hero or the page header.
- Hero memory needs the banner schedule to know the phase number, which the site already has.

My calls, open to change:

- The Tier list stays in the menu search as a way in, but it opens Characters.
- Hover on desktop is a thin outline on top bar pills and a slight zoom on faces. Nothing else
  moves on hover.
- The desktop tier index sits at the bottom of the left half, so the title, chips and index
  read top to bottom like the phone header.

Data gaps found while building:

- Only 6 of 63 guides say what to level first. The rest show the Energy Regen target.
- Anna and Lucielle have no build, teams or sequences. Farming lists are missing for Anna, Electro
  Rover, Lucielle and Qingxiao.
- `public/images/chars/yuanwu.webp` shows the wrong character. The prototype crops his face from
  his render instead.
- Six Resonators have no full render.

Still open:

- Desktop layouts for Banners, Events, News and the guide pages.
- Tom's look at the desktop board on a real screen.
